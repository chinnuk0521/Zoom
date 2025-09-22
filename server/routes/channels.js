const express = require('express');
const { Op } = require('sequelize');
const { Channel, User } = require('../models/sequelize');
const auth = require('../middleware/auth');

const router = express.Router();

// Create a new channel
router.post('/create', auth, async (req, res) => {
  try {
    const { name, description, type = 'public' } = req.body;

    const channel = await Channel.create({
      name,
      description,
      type,
      createdById: req.user.id
    });

    // Add creator as admin
    await channel.addMember(req.user.id, 'admin');

    res.status(201).json({
      message: 'Channel created successfully',
      channel: {
        id: channel.id,
        name: channel.name,
        description: channel.description,
        type: channel.type,
        createdBy: channel.createdById,
        members: channel.members,
        createdAt: channel.createdAt
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Join a channel
router.post('/join/:channelId', auth, async (req, res) => {
  try {
    const { channelId } = req.params;

    const channel = await Channel.findByPk(channelId);
    if (!channel) {
      return res.status(404).json({ message: 'Channel not found' });
    }

    if (channel.type === 'private') {
      return res.status(403).json({ message: 'Cannot join private channel directly' });
    }

    await channel.addMember(req.user.id);

    res.json({ message: 'Joined channel successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Leave a channel
router.post('/leave/:channelId', auth, async (req, res) => {
  try {
    const { channelId } = req.params;

    const channel = await Channel.findByPk(channelId);
    if (!channel) {
      return res.status(404).json({ message: 'Channel not found' });
    }

    // Check if user is the creator
    if (channel.createdById === req.user.id) {
      return res.status(400).json({ 
        message: 'Channel creator cannot leave. Transfer ownership or delete channel.' 
      });
    }

    await channel.removeMember(req.user.id);

    res.json({ message: 'Left channel successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get all channels user can access
router.get('/my-channels', auth, async (req, res) => {
  try {
    const channels = await Channel.findAll({
      where: {
        [Op.or]: [
          { members: { [Op.contains]: [{ userId: req.user.id }] } },
          { type: 'public' }
        ],
        isActive: true
      },
      include: [
        { model: User, as: 'createdBy', attributes: ['username', 'firstName', 'lastName', 'avatar'] }
      ],
      order: [['updatedAt', 'DESC']]
    });

    res.json({ channels });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get channel details
router.get('/:channelId', auth, async (req, res) => {
  try {
    const { channelId } = req.params;

    const channel = await Channel.findByPk(channelId, {
      include: [
        { model: User, as: 'createdBy', attributes: ['username', 'firstName', 'lastName', 'avatar'] }
      ]
    });

    if (!channel) {
      return res.status(404).json({ message: 'Channel not found' });
    }

    // Check if user has access
    if (!channel.isMember(req.user.id) && channel.type !== 'public') {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json({ channel });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Send message to channel
router.post('/:channelId/message', auth, async (req, res) => {
  try {
    const { channelId } = req.params;
    const { content, type = 'text', fileData, meetingId } = req.body;

    const channel = await Channel.findByPk(channelId);
    if (!channel) {
      return res.status(404).json({ message: 'Channel not found' });
    }

    // Check if user is member
    if (!channel.isMember(req.user.id)) {
      return res.status(403).json({ message: 'You are not a member of this channel' });
    }

    await channel.addMessage(req.user.id, content, type, fileData, meetingId);

    res.json({ message: 'Message sent successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get channel messages
router.get('/:channelId/messages', auth, async (req, res) => {
  try {
    const { channelId } = req.params;
    const { page = 1, limit = 50 } = req.query;

    const channel = await Channel.findByPk(channelId);

    if (!channel) {
      return res.status(404).json({ message: 'Channel not found' });
    }

    // Check if user has access
    if (!channel.isMember(req.user.id) && channel.type !== 'public') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const startIndex = (page - 1) * limit;
    const endIndex = page * limit;
    const messages = channel.messages.slice(startIndex, endIndex);

    res.json({ messages });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Add reaction to message
router.post('/:channelId/message/:messageId/reaction', auth, async (req, res) => {
  try {
    const { channelId, messageId } = req.params;
    const { emoji } = req.body;

    const channel = await Channel.findByPk(channelId);
    if (!channel) {
      return res.status(404).json({ message: 'Channel not found' });
    }

    const messages = channel.messages || [];
    const messageIndex = messages.findIndex(m => m.id === messageId);
    if (messageIndex === -1) {
      return res.status(404).json({ message: 'Message not found' });
    }

    const message = messages[messageIndex];
    if (!message.reactions) {
      message.reactions = [];
    }

    // Remove existing reaction from user
    message.reactions = message.reactions.filter(
      r => r.userId !== req.user.id
    );

    // Add new reaction
    message.reactions.push({
      userId: req.user.id,
      emoji,
      timestamp: new Date()
    });

    messages[messageIndex] = message;
    channel.messages = messages;
    await channel.save();

    res.json({ message: 'Reaction added successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Delete channel (admin only)
router.delete('/:channelId', auth, async (req, res) => {
  try {
    const { channelId } = req.params;

    const channel = await Channel.findByPk(channelId);
    if (!channel) {
      return res.status(404).json({ message: 'Channel not found' });
    }

    // Check if user is creator
    if (channel.createdById !== req.user.id) {
      return res.status(403).json({ message: 'Only channel creator can delete channel' });
    }

    channel.isActive = false;
    await channel.save();

    res.json({ message: 'Channel deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
