import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { toast } from 'react-toastify';
import styled from 'styled-components';
import { 
  FaMicrophone, 
  FaMicrophoneSlash, 
  FaVideo, 
  FaVideoSlash,
  FaDesktop,
  FaStop,
  FaComments,
  FaUsers,
  FaPhoneSlash,
  FaCog,
  FaShareAlt,
  FaRobot
} from 'react-icons/fa';
import useWebRTC from '../hooks/useWebRTC';
import axios from 'axios';

const MeetingContainer = styled.div`
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: #1a1a1a;
  color: white;
`;

const MeetingHeader = styled.div`
  background: #2d2d2d;
  padding: 15px 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid #404040;
`;

const MeetingInfo = styled.div`
  h2 {
    margin: 0;
    font-size: 18px;
    color: white;
  }
  
  p {
    margin: 5px 0 0 0;
    font-size: 14px;
    color: #ccc;
  }
`;

const HeaderControls = styled.div`
  display: flex;
  align-items: center;
  gap: 15px;
`;

const ControlButton = styled.button`
  background: ${props => props.active ? '#007bff' : '#404040'};
  color: white;
  border: none;
  padding: 8px 12px;
  border-radius: 6px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  transition: background-color 0.3s ease;
  
  &:hover {
    background: ${props => props.active ? '#0056b3' : '#555'};
  }
  
  &.danger {
    background: #dc3545;
    
    &:hover {
      background: #c82333;
    }
  }
`;

const VideoContainer = styled.div`
  flex: 1;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 10px;
  padding: 20px;
  overflow: hidden;
`;

const VideoWrapper = styled.div`
  position: relative;
  background: #333;
  border-radius: 8px;
  overflow: hidden;
  aspect-ratio: 16/9;
  
  &.local {
    border: 2px solid #007bff;
  }
`;

const Video = styled.video`
  width: 100%;
  height: 100%;
  object-fit: cover;
`;

const VideoLabel = styled.div`
  position: absolute;
  bottom: 10px;
  left: 10px;
  background: rgba(0, 0, 0, 0.7);
  padding: 5px 10px;
  border-radius: 4px;
  font-size: 12px;
  color: white;
`;

const ControlsBar = styled.div`
  background: #2d2d2d;
  padding: 15px 20px;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 15px;
  border-top: 1px solid #404040;
`;

const ControlGroup = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
`;

const Sidebar = styled.div`
  position: fixed;
  right: ${props => props.isOpen ? '0' : '-400px'};
  top: 0;
  width: 400px;
  height: 100vh;
  background: #2d2d2d;
  border-left: 1px solid #404040;
  transition: right 0.3s ease;
  z-index: 1000;
  display: flex;
  flex-direction: column;
`;

const SidebarHeader = styled.div`
  padding: 20px;
  border-bottom: 1px solid #404040;
  display: flex;
  justify-content: space-between;
  align-items: center;
  
  h3 {
    margin: 0;
    font-size: 18px;
  }
`;

const CloseButton = styled.button`
  background: none;
  border: none;
  color: #ccc;
  font-size: 20px;
  cursor: pointer;
  
  &:hover {
    color: white;
  }
`;

const SidebarContent = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 20px;
`;

const ChatContainer = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
`;

const MessagesList = styled.div`
  flex: 1;
  overflow-y: auto;
  margin-bottom: 20px;
  max-height: 400px;
`;

const Message = styled.div`
  margin-bottom: 15px;
  padding: 10px;
  background: ${props => props.isOwn ? '#007bff' : '#404040'};
  border-radius: 8px;
  margin-left: ${props => props.isOwn ? '20px' : '0'};
  margin-right: ${props => props.isOwn ? '0' : '20px'};
`;

const MessageHeader = styled.div`
  font-size: 12px;
  color: #ccc;
  margin-bottom: 5px;
`;

const MessageText = styled.div`
  font-size: 14px;
  line-height: 1.4;
`;

const MessageInput = styled.div`
  display: flex;
  gap: 10px;
`;

const Input = styled.input`
  flex: 1;
  padding: 10px;
  border: 1px solid #555;
  border-radius: 6px;
  background: #404040;
  color: white;
  font-size: 14px;
  
  &:focus {
    outline: none;
    border-color: #007bff;
  }
`;

const SendButton = styled.button`
  background: #007bff;
  color: white;
  border: none;
  padding: 10px 15px;
  border-radius: 6px;
  cursor: pointer;
  
  &:hover {
    background: #0056b3;
  }
`;

const ParticipantsList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 10px;
`;

const Participant = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px;
  background: #404040;
  border-radius: 6px;
`;

const ParticipantAvatar = styled.div`
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: #007bff;
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  font-size: 12px;
`;

const ParticipantInfo = styled.div`
  flex: 1;
  
  .name {
    font-weight: 500;
    margin-bottom: 2px;
  }
  
  .status {
    font-size: 12px;
    color: #ccc;
  }
`;

const StatusIndicator = styled.div`
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: ${props => props.isActive ? '#28a745' : '#6c757d'};
`;

const LoadingOverlay = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.8);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
`;

const LoadingContent = styled.div`
  text-align: center;
  color: white;
  
  h3 {
    margin-bottom: 20px;
  }
`;

const Spinner = styled.div`
  width: 40px;
  height: 40px;
  border: 4px solid #333;
  border-top: 4px solid #007bff;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 20px;
  
  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
`;

const Meeting = () => {
  const { meetingId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { socket, joinMeeting, leaveMeeting, sendMessage } = useSocket();
  const [meeting, setMeeting] = useState(null);
  const [participants, setParticipants] = useState([]);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarTab, setSidebarTab] = useState('chat');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const {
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
  } = useWebRTC(meetingId);

  const messagesEndRef = useRef(null);

  useEffect(() => {
    const scrollToBottom = () => {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    const joinMeetingRoom = async () => {
      try {
        setLoading(true);
        
        // Initialize local stream
        await initializeStream();
        
        // Join meeting room
        joinMeeting(meetingId);
        
        // Fetch meeting details
        const response = await axios.get(`/api/meetings/${meetingId}`);
        setMeeting(response.data.meeting);
        setParticipants(response.data.meeting.participants || []);
        setMessages(response.data.meeting.chatMessages || []);
        
        setLoading(false);
      } catch (error) {
        console.error('Error joining meeting:', error);
        setError(error.response?.data?.message || 'Failed to join meeting');
        setLoading(false);
      }
    };

    joinMeetingRoom();

    return () => {
      leaveMeeting(meetingId);
    };
  }, [meetingId, joinMeeting, leaveMeeting, initializeStream]);

  useEffect(() => {
    if (!socket) return;

    const handleReceiveMessage = (data) => {
      setMessages(prev => [...prev, data]);
    };

    const handleUserJoined = (socketId) => {
      // Handle user joined logic
      console.log('User joined:', socketId);
    };

    const handleUserLeft = (socketId) => {
      // Handle user left logic
      console.log('User left:', socketId);
    };

    socket.on('receive-message', handleReceiveMessage);
    socket.on('user-joined', handleUserJoined);
    socket.on('user-left', handleUserLeft);

    return () => {
      socket.off('receive-message', handleReceiveMessage);
      socket.off('user-joined', handleUserJoined);
      socket.off('user-left', handleUserLeft);
    };
  }, [socket]);

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    const messageData = {
      user: user,
      message: newMessage,
      timestamp: new Date()
    };

    sendMessage(meetingId, messageData);
    setMessages(prev => [...prev, messageData]);
    setNewMessage('');
  };

  const handleLeaveMeeting = async () => {
    try {
      await axios.post(`/api/meetings/leave/${meetingId}`);
      leaveMeeting(meetingId);
      navigate('/dashboard');
    } catch (error) {
      console.error('Error leaving meeting:', error);
      navigate('/dashboard');
    }
  };

  const handleEndMeeting = async () => {
    try {
      await axios.post(`/api/meetings/end/${meetingId}`);
      leaveMeeting(meetingId);
      navigate('/dashboard');
    } catch (error) {
      console.error('Error ending meeting:', error);
      navigate('/dashboard');
    }
  };

  if (loading) {
    return (
      <LoadingOverlay>
        <LoadingContent>
          <Spinner />
          <h3>Joining meeting...</h3>
          <p>Please wait while we connect you to the meeting.</p>
        </LoadingContent>
      </LoadingOverlay>
    );
  }

  if (error) {
    return (
      <LoadingOverlay>
        <LoadingContent>
          <h3>Error joining meeting</h3>
          <p>{error}</p>
          <button onClick={() => navigate('/dashboard')} className="btn btn-primary">
            Return to Dashboard
          </button>
        </LoadingContent>
      </LoadingOverlay>
    );
  }

  return (
    <MeetingContainer>
      <MeetingHeader>
        <MeetingInfo>
          <h2>{meeting?.title || 'Meeting'}</h2>
          <p>Meeting ID: {meetingId}</p>
        </MeetingInfo>
        
        <HeaderControls>
          <ControlButton onClick={() => setSidebarOpen(!sidebarOpen)}>
            <FaComments />
            Chat
          </ControlButton>
          <ControlButton onClick={() => setSidebarOpen(!sidebarOpen)}>
            <FaUsers />
            Participants ({participants.length})
          </ControlButton>
          <ControlButton>
            <FaCog />
            Settings
          </ControlButton>
          <ControlButton onClick={handleLeaveMeeting} className="danger">
            <FaPhoneSlash />
            Leave
          </ControlButton>
        </HeaderControls>
      </MeetingHeader>

      <VideoContainer>
        {/* Local Video */}
        <VideoWrapper className="local">
          <Video ref={localVideoRef} autoPlay muted />
          <VideoLabel>
            {user?.firstName} {user?.lastName} (You)
            {isMuted && ' - Muted'}
            {!isVideoOn && ' - Camera Off'}
          </VideoLabel>
        </VideoWrapper>

        {/* Remote Videos */}
        {remoteStreams.map((remoteStream, index) => (
          <VideoWrapper key={index}>
            <Video 
              srcObject={remoteStream.stream} 
              autoPlay 
              playsInline
            />
            <VideoLabel>
              Participant {index + 1}
            </VideoLabel>
          </VideoWrapper>
        ))}
      </VideoContainer>

      <ControlsBar>
        <ControlGroup>
          <ControlButton 
            onClick={toggleAudio}
            active={!isMuted}
          >
            {isMuted ? <FaMicrophoneSlash /> : <FaMicrophone />}
            {isMuted ? 'Unmute' : 'Mute'}
          </ControlButton>
          
          <ControlButton 
            onClick={toggleVideo}
            active={isVideoOn}
          >
            {isVideoOn ? <FaVideo /> : <FaVideoSlash />}
            {isVideoOn ? 'Turn Off Video' : 'Turn On Video'}
          </ControlButton>
          
          <ControlButton 
            onClick={isScreenSharing ? stopScreenShare : startScreenShare}
            active={isScreenSharing}
          >
            {isScreenSharing ? <FaStop /> : <FaDesktop />}
            {isScreenSharing ? 'Stop Share' : 'Share Screen'}
          </ControlButton>
        </ControlGroup>

        <ControlGroup>
          <ControlButton>
            <FaShareAlt />
            Share
          </ControlButton>
          <ControlButton>
            <FaRobot />
            AI Assistant
          </ControlButton>
        </ControlGroup>

        <ControlGroup>
          {meeting?.host?._id === user?._id && (
            <ControlButton onClick={handleEndMeeting} className="danger">
              End Meeting
            </ControlButton>
          )}
        </ControlGroup>
      </ControlsBar>

      <Sidebar isOpen={sidebarOpen}>
        <SidebarHeader>
          <h3>{sidebarTab === 'chat' ? 'Chat' : 'Participants'}</h3>
          <CloseButton onClick={() => setSidebarOpen(false)}>×</CloseButton>
        </SidebarHeader>
        
        <SidebarContent>
          {sidebarTab === 'chat' ? (
            <ChatContainer>
              <MessagesList>
                {messages.map((message, index) => (
                  <Message key={index} isOwn={message.user?._id === user?._id}>
                    <MessageHeader>
                      {message.user?.firstName} {message.user?.lastName}
                      <span style={{ marginLeft: '10px' }}>
                        {new Date(message.timestamp).toLocaleTimeString()}
                      </span>
                    </MessageHeader>
                    <MessageText>{message.message}</MessageText>
                  </Message>
                ))}
                <div ref={messagesEndRef} />
              </MessagesList>
              
              <MessageInput onSubmit={handleSendMessage}>
                <Input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Type a message..."
                  onKeyPress={(e) => e.key === 'Enter' && handleSendMessage(e)}
                />
                <SendButton onClick={handleSendMessage}>
                  Send
                </SendButton>
              </MessageInput>
            </ChatContainer>
          ) : (
            <ParticipantsList>
              {participants.map((participant, index) => (
                <Participant key={index}>
                  <ParticipantAvatar>
                    {participant.user?.firstName?.charAt(0)}
                    {participant.user?.lastName?.charAt(0)}
                  </ParticipantAvatar>
                  <ParticipantInfo>
                    <div className="name">
                      {participant.user?.firstName} {participant.user?.lastName}
                    </div>
                    <div className="status">
                      {participant.isActive ? 'Active' : 'Inactive'}
                    </div>
                  </ParticipantInfo>
                  <StatusIndicator isActive={participant.isActive} />
                </Participant>
              ))}
            </ParticipantsList>
          )}
        </SidebarContent>
      </Sidebar>
    </MeetingContainer>
  );
};

export default Meeting;
