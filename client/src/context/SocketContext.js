import React, { createContext, useContext, useEffect, useState } from 'react';
import io from 'socket.io-client';
import { useAuth } from './AuthContext';

const SocketContext = createContext();

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const { isAuthenticated, token } = useAuth();

  useEffect(() => {
    if (isAuthenticated && token) {
      const newSocket = io('http://localhost:5000', {
        auth: {
          token
        }
      });

      newSocket.on('connect', () => {
        console.log('Connected to server');
        setIsConnected(true);
      });

      newSocket.on('disconnect', () => {
        console.log('Disconnected from server');
        setIsConnected(false);
      });

      newSocket.on('connect_error', (error) => {
        console.error('Connection error:', error);
        setIsConnected(false);
      });

      setSocket(newSocket);

      return () => {
        newSocket.close();
      };
    } else {
      if (socket) {
        socket.close();
        setSocket(null);
        setIsConnected(false);
      }
    }
  }, [isAuthenticated, token, socket]);

  const joinMeeting = (meetingId) => {
    if (socket) {
      socket.emit('join-meeting', meetingId);
    }
  };

  const leaveMeeting = (meetingId) => {
    if (socket) {
      socket.emit('leave-meeting', meetingId);
    }
  };

  const sendMessage = (meetingId, message) => {
    if (socket) {
      socket.emit('send-message', { meetingId, message });
    }
  };

  const startScreenShare = (meetingId) => {
    if (socket) {
      socket.emit('start-screen-share', meetingId);
    }
  };

  const stopScreenShare = (meetingId) => {
    if (socket) {
      socket.emit('stop-screen-share', meetingId);
    }
  };

  const value = {
    socket,
    isConnected,
    joinMeeting,
    leaveMeeting,
    sendMessage,
    startScreenShare,
    stopScreenShare
  };

  return (
    <SocketContext.Provider value={value}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};
