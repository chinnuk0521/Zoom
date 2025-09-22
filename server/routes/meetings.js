const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { Op } = require('sequelize');
const { Meeting, User } = require('../models/sequelize');
const auth = require('../middleware/auth');
const Logger = require('../utils/logger');

const router = express.Router();

// Create a new meeting
router.post('/create', auth, async (req, res) => {
  try {
    const { title, description, password, settings } = req.body;
    
    const meetingId = Meeting.generateMeetingId();
    
    const meeting = await Meeting.create({
      title,
      description,
      hostId: req.user.id,
      meetingId,
      password: password || '',
      settings: settings || {}
    });

    // Add host as first participant
    await meeting.addParticipant(req.user.id);

    res.status(201).json({
      message: 'Meeting created successfully',
      meeting: {
        id: meeting.id,
        meetingId: meeting.meetingId,
        title: meeting.title,
        description: meeting.description,
        host: meeting.hostId,
        isActive: meeting.isActive,
        settings: meeting.settings,
        createdAt: meeting.createdAt
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Join a meeting
router.post('/join/:meetingId', auth, async (req, res) => {
  try {
    const { meetingId } = req.params;
    const { password } = req.body;

    const meeting = await Meeting.findOne({ 
      where: { meetingId, isActive: true },
      include: [
        { model: User, as: 'host', attributes: ['username', 'firstName', 'lastName', 'avatar'] }
      ]
    });

    if (!meeting) {
      return res.status(404).json({ message: 'Meeting not found or has ended' });
    }

    // Check password if required
    if (meeting.password && meeting.password !== password) {
      return res.status(401).json({ message: 'Invalid meeting password' });
    }

    // Add participant if not already in meeting
    await meeting.addParticipant(req.user.id);

    res.json({
      message: 'Joined meeting successfully',
      meeting: {
        id: meeting.id,
        meetingId: meeting.meetingId,
        title: meeting.title,
        description: meeting.description,
        host: meeting.host,
        participants: meeting.participants,
        settings: meeting.settings,
        chatMessages: meeting.chatMessages.slice(-50) // Last 50 messages
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Leave a meeting
router.post('/leave/:meetingId', auth, async (req, res) => {
  try {
    const { meetingId } = req.params;

    const meeting = await Meeting.findOne({ where: { meetingId, isActive: true } });
    if (!meeting) {
      return res.status(404).json({ message: 'Meeting not found' });
    }

    await meeting.removeParticipant(req.user.id);

    res.json({ message: 'Left meeting successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// End a meeting (host only)
router.post('/end/:meetingId', auth, async (req, res) => {
  try {
    const { meetingId } = req.params;

    const meeting = await Meeting.findOne({ 
      where: { 
        meetingId, 
        hostId: req.user.id, 
        isActive: true 
      }
    });

    if (!meeting) {
      return res.status(404).json({ 
        message: 'Meeting not found or you are not the host' 
      });
    }

    meeting.isActive = false;
    meeting.endTime = new Date();
    meeting.duration = Math.floor((meeting.endTime - meeting.startTime) / 60000); // in minutes

    await meeting.save();

    res.json({ message: 'Meeting ended successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get meeting details
router.get('/:meetingId', auth, async (req, res) => {
  try {
    const { meetingId } = req.params;

    const meeting = await Meeting.findOne({ meetingId })
      .populate('host', 'username firstName lastName avatar')
      .populate('participants.user', 'username firstName lastName avatar')
      .populate('chatMessages.user', 'username firstName lastName avatar');

    if (!meeting) {
      return res.status(404).json({ message: 'Meeting not found' });
    }

    res.json({ meeting });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get user's meetings
router.get('/user/meetings', auth, async (req, res) => {
  try {
    Logger.logInfo('Fetching user meetings', { userId: req.user.id });
    
    // Get meetings where user is host
    const hostedMeetings = await Meeting.findAll({
      where: { hostId: req.user.id },
      include: [
        { model: User, as: 'host', attributes: ['username', 'firstName', 'lastName', 'avatar'] }
      ],
      order: [['createdAt', 'DESC']]
    });

    // Get all meetings and filter by participants (since SQLite JSON query is limited)
    const allMeetings = await Meeting.findAll({
      include: [
        { model: User, as: 'host', attributes: ['username', 'firstName', 'lastName', 'avatar'] }
      ],
      order: [['createdAt', 'DESC']]
    });

    // Filter meetings where user is a participant
    const participantMeetings = allMeetings.filter(meeting => {
      if (meeting.hostId === req.user.id) return false; // Already in hosted meetings
      const participants = meeting.participants || [];
      return participants.some(p => p.userId === req.user.id);
    });

    // Combine and deduplicate
    const allUserMeetings = [...hostedMeetings, ...participantMeetings];
    const uniqueMeetings = allUserMeetings.filter((meeting, index, self) => 
      index === self.findIndex(m => m.id === meeting.id)
    );

    // Sort by creation date and limit
    const meetings = uniqueMeetings
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 20);

    Logger.logSuccess('User meetings retrieved', { count: meetings.length });
    res.json({ meetings });
  } catch (error) {
    Logger.logError('Failed to fetch user meetings', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Send chat message
router.post('/:meetingId/chat', auth, async (req, res) => {
  try {
    const { meetingId } = req.params;
    const { message, type = 'text', fileData } = req.body;

    const meeting = await Meeting.findOne({ meetingId, isActive: true });
    if (!meeting) {
      return res.status(404).json({ message: 'Meeting not found' });
    }

    await meeting.addMessage(req.user._id, message, type, fileData);

    res.json({ message: 'Message sent successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get chat messages
router.get('/:meetingId/chat', auth, async (req, res) => {
  try {
    const { meetingId } = req.params;
    const { page = 1, limit = 50 } = req.query;

    const meeting = await Meeting.findOne({ meetingId })
      .populate('chatMessages.user', 'username firstName lastName avatar');

    if (!meeting) {
      return res.status(404).json({ message: 'Meeting not found' });
    }

    const startIndex = (page - 1) * limit;
    const endIndex = page * limit;
    const messages = meeting.chatMessages.slice(startIndex, endIndex);

    res.json({ messages });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
