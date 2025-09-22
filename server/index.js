const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
require('dotenv').config();

const { syncDatabase } = require('./models/sequelize');
const Logger = require('./utils/logger');

const authRoutes = require('./routes/auth');
const meetingRoutes = require('./routes/meetings');
const channelRoutes = require('./routes/channels');
const aiRoutes = require('./routes/ai');
const emailRoutes = require('./routes/email');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "http://localhost:3000",
    methods: ["GET", "POST"]
  }
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('uploads'));

// Database connection
Logger.logInfo('Initializing database connection...');
syncDatabase().then(() => {
  Logger.logSuccess('Database connection established and synchronized');
}).catch((error) => {
  Logger.logError('Database connection failed', error);
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/meetings', meetingRoutes);
app.use('/api/channels', channelRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/email', emailRoutes);

// Request logging middleware
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    Logger.logRequest(req.method, req.url, res.statusCode, duration);
  });
  next();
});

// Socket.io for real-time features
io.on('connection', (socket) => {
  Logger.logSocket('User connected', socket.id);

  // Join meeting room
  socket.on('join-meeting', (meetingId) => {
    socket.join(meetingId);
    socket.to(meetingId).emit('user-joined', socket.id);
    Logger.logSocket('User joined meeting', socket.id, { meetingId });
  });

  // Leave meeting room
  socket.on('leave-meeting', (meetingId) => {
    socket.leave(meetingId);
    socket.to(meetingId).emit('user-left', socket.id);
    Logger.logSocket('User left meeting', socket.id, { meetingId });
  });

  // Video/audio signaling
  socket.on('offer', (data) => {
    socket.to(data.meetingId).emit('offer', data);
    Logger.logSocket('WebRTC offer sent', socket.id, { meetingId: data.meetingId });
  });

  socket.on('answer', (data) => {
    socket.to(data.meetingId).emit('answer', data);
    Logger.logSocket('WebRTC answer sent', socket.id, { meetingId: data.meetingId });
  });

  socket.on('ice-candidate', (data) => {
    socket.to(data.meetingId).emit('ice-candidate', data);
    Logger.logSocket('ICE candidate sent', socket.id, { meetingId: data.meetingId });
  });

  // Chat messages
  socket.on('send-message', (data) => {
    socket.to(data.meetingId).emit('receive-message', data);
    Logger.logSocket('Chat message sent', socket.id, { 
      meetingId: data.meetingId, 
      message: data.message ? data.message.substring(0, 50) + '...' : 'No message'
    });
  });

  // Screen sharing
  socket.on('start-screen-share', (meetingId) => {
    socket.to(meetingId).emit('screen-share-started', socket.id);
    Logger.logSocket('Screen share started', socket.id, { meetingId });
  });

  socket.on('stop-screen-share', (meetingId) => {
    socket.to(meetingId).emit('screen-share-stopped', socket.id);
    Logger.logSocket('Screen share stopped', socket.id, { meetingId });
  });

  socket.on('disconnect', () => {
    Logger.logSocket('User disconnected', socket.id);
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  Logger.logSuccess(`🚀 Server running on port ${PORT}`);
  Logger.logTable('Server Status', {
    'Port': PORT,
    'Environment': process.env.NODE_ENV || 'development',
    'Database': 'SQLite',
    'Socket.IO': 'Enabled',
    'CORS': 'Enabled for localhost:3000'
  });
});
