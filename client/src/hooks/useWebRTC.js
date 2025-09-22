import { useState, useEffect, useRef, useCallback } from 'react';
import { useSocket } from '../context/SocketContext';

const useWebRTC = (meetingId) => {
  const [stream, setStream] = useState(null);
  const [remoteStreams, setRemoteStreams] = useState([]);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOn, setIsVideoOn] = useState(true);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [peers, setPeers] = useState({});
  const [isConnected, setIsConnected] = useState(false);
  
  const localVideoRef = useRef(null);
  const peersRef = useRef({});
  const socket = useSocket().socket;

  // Initialize local stream
  const initializeStream = useCallback(async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true
      });
      setStream(mediaStream);
      
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = mediaStream;
      }
      
      return mediaStream;
    } catch (error) {
      console.error('Error accessing media devices:', error);
      throw error;
    }
  }, []);

  // Create peer connection
  const createPeerConnection = useCallback((socketId) => {
    const peer = new RTCPeerConnection({
      iceServers: [
        { urls: 'stun:stun.l.google.com:19302' },
        { urls: 'stun:stun1.l.google.com:19302' }
      ]
    });

    // Add local stream to peer connection
    if (stream) {
      stream.getTracks().forEach(track => {
        peer.addTrack(track, stream);
      });
    }

    // Handle remote stream
    peer.ontrack = (event) => {
      const remoteStream = event.streams[0];
      setRemoteStreams(prev => {
        const existing = prev.find(s => s.socketId === socketId);
        if (existing) {
          return prev.map(s => 
            s.socketId === socketId 
              ? { ...s, stream: remoteStream }
              : s
          );
        }
        return [...prev, { socketId, stream: remoteStream }];
      });
    };

    // Handle ICE candidates
    peer.onicecandidate = (event) => {
      if (event.candidate) {
        socket.emit('ice-candidate', {
          meetingId,
          candidate: event.candidate,
          targetSocketId: socketId
        });
      }
    };

    // Handle connection state changes
    peer.onconnectionstatechange = () => {
      console.log('Peer connection state:', peer.connectionState);
      if (peer.connectionState === 'connected') {
        setIsConnected(true);
      }
    };

    return peer;
  }, [stream, socket, meetingId]);

  // Handle incoming offer
  const handleOffer = useCallback(async (data) => {
    const { offer, socketId } = data;
    const peer = createPeerConnection(socketId);
    peersRef.current[socketId] = peer;

    await peer.setRemoteDescription(new RTCSessionDescription(offer));
    const answer = await peer.createAnswer();
    await peer.setLocalDescription(answer);

    socket.emit('answer', {
      meetingId,
      answer,
      targetSocketId: socketId
    });
  }, [createPeerConnection, socket, meetingId]);

  // Handle incoming answer
  const handleAnswer = useCallback(async (data) => {
    const { answer, socketId } = data;
    const peer = peersRef.current[socketId];
    
    if (peer) {
      await peer.setRemoteDescription(new RTCSessionDescription(answer));
    }
  }, []);

  // Handle incoming ICE candidate
  const handleIceCandidate = useCallback(async (data) => {
    const { candidate, socketId } = data;
    const peer = peersRef.current[socketId];
    
    if (peer) {
      await peer.addIceCandidate(new RTCIceCandidate(candidate));
    }
  }, []);

  // Handle user joined
  const handleUserJoined = useCallback(async (socketId) => {
    const peer = createPeerConnection(socketId);
    peersRef.current[socketId] = peer;

    const offer = await peer.createOffer();
    await peer.setLocalDescription(offer);

    socket.emit('offer', {
      meetingId,
      offer,
      targetSocketId: socketId
    });
  }, [createPeerConnection, socket, meetingId]);

  // Handle user left
  const handleUserLeft = useCallback((socketId) => {
    const peer = peersRef.current[socketId];
    if (peer) {
      peer.close();
      delete peersRef.current[socketId];
    }

    setRemoteStreams(prev => prev.filter(s => s.socketId !== socketId));
  }, []);

  // Set up socket listeners
  useEffect(() => {
    if (!socket) return;

    socket.on('user-joined', handleUserJoined);
    socket.on('user-left', handleUserLeft);
    socket.on('offer', handleOffer);
    socket.on('answer', handleAnswer);
    socket.on('ice-candidate', handleIceCandidate);

    return () => {
      socket.off('user-joined', handleUserJoined);
      socket.off('user-left', handleUserLeft);
      socket.off('offer', handleOffer);
      socket.off('answer', handleAnswer);
      socket.off('ice-candidate', handleIceCandidate);
    };
  }, [socket, handleUserJoined, handleUserLeft, handleOffer, handleAnswer, handleIceCandidate]);

  // Toggle audio
  const toggleAudio = useCallback(() => {
    if (stream) {
      const audioTrack = stream.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        setIsMuted(!audioTrack.enabled);
      }
    }
  }, [stream]);

  // Toggle video
  const toggleVideo = useCallback(() => {
    if (stream) {
      const videoTrack = stream.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled;
        setIsVideoOn(videoTrack.enabled);
      }
    }
  }, [stream]);

  // Start screen sharing
  const startScreenShare = useCallback(async () => {
    try {
      const screenStream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
        audio: true
      });

      // Replace video track in all peer connections
      const videoTrack = screenStream.getVideoTracks()[0];
      Object.values(peersRef.current).forEach(peer => {
        const sender = peer.getSenders().find(s => s.track && s.track.kind === 'video');
        if (sender) {
          sender.replaceTrack(videoTrack);
        }
      });

      // Update local stream
      const newStream = new MediaStream([
        ...stream.getAudioTracks(),
        videoTrack
      ]);
      setStream(newStream);
      setIsScreenSharing(true);

      // Handle screen share end
      videoTrack.onended = () => {
        stopScreenShare();
      };

    } catch (error) {
      console.error('Error starting screen share:', error);
    }
  }, [stream]);

  // Stop screen sharing
  const stopScreenShare = useCallback(async () => {
    try {
      // Get camera stream
      const cameraStream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true
      });

      // Replace video track in all peer connections
      const videoTrack = cameraStream.getVideoTracks()[0];
      Object.values(peersRef.current).forEach(peer => {
        const sender = peer.getSenders().find(s => s.track && s.track.kind === 'video');
        if (sender) {
          sender.replaceTrack(videoTrack);
        }
      });

      // Update local stream
      const newStream = new MediaStream([
        ...stream.getAudioTracks(),
        videoTrack
      ]);
      setStream(newStream);
      setIsScreenSharing(false);

    } catch (error) {
      console.error('Error stopping screen share:', error);
    }
  }, [stream]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
      Object.values(peersRef.current).forEach(peer => peer.close());
    };
  }, [stream]);

  return {
    stream,
    remoteStreams,
    isMuted,
    isVideoOn,
    isScreenSharing,
    isConnected,
    localVideoRef,
    initializeStream,
    toggleAudio,
    toggleVideo,
    startScreenShare,
    stopScreenShare
  };
};

export default useWebRTC;
