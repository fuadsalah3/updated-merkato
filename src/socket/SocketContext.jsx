import { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';

const SocketContext = createContext(null);

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within SocketProvider');
  }
  return context;
};

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    // Get JWT token from localStorage
    const token = localStorage.getItem('merkato_token');

    // Auto-detect Socket URL based on hostname
    const getSocketUrl = () => {
      const hostname = window.location.hostname;
      
      // If accessing from localhost, use localhost backend
      if (hostname === 'localhost' || hostname === '127.0.0.1') {
        return 'http://localhost:5000';
      }
      
      // If accessing from network IP, use same IP for backend
      return `http://${hostname}:5000`;
    };

    // Initialize socket connection with authentication
    const socketInstance = io(getSocketUrl(), {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 5,
      upgrade: true,
      rememberUpgrade: true,
      auth: {
        token: token || null, // Send token for authentication
      },
    });

    socketInstance.on('connect', () => {
      console.log('✓ Socket.IO connected');
      setConnected(true);
    });

    socketInstance.on('disconnect', () => {
      console.log('✗ Socket.IO disconnected');
      setConnected(false);
    });

    socketInstance.on('connect_error', (error) => {
      console.error('Socket.IO connection error:', error.message);
    });

    setSocket(socketInstance);

    // Cleanup on unmount
    return () => {
      socketInstance.disconnect();
    };
  }, []);

  return (
    <SocketContext.Provider value={{ socket, connected }}>
      {children}
    </SocketContext.Provider>
  );
};
