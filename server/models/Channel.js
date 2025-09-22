const mongoose = require('mongoose');

const channelSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  type: {
    type: String,
    enum: ['public', 'private', 'direct'],
    default: 'public'
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  members: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    role: {
      type: String,
      enum: ['admin', 'moderator', 'member'],
      default: 'member'
    },
    joinedAt: {
      type: Date,
      default: Date.now
    }
  }],
  messages: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    content: String,
    type: {
      type: String,
      enum: ['text', 'file', 'image', 'meeting'],
      default: 'text'
    },
    fileUrl: String,
    fileName: String,
    meetingId: String,
    timestamp: {
      type: Date,
      default: Date.now
    },
    edited: {
      type: Boolean,
      default: false
    },
    editedAt: Date,
    reactions: [{
      user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      },
      emoji: String,
      timestamp: {
        type: Date,
        default: Date.now
      }
    }]
  }],
  settings: {
    allowFileSharing: { type: Boolean, default: true },
    allowReactions: { type: Boolean, default: true },
    allowEditing: { type: Boolean, default: true },
    allowDeleting: { type: Boolean, default: true }
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Add member to channel
channelSchema.methods.addMember = function(userId, role = 'member') {
  const existingMember = this.members.find(m => m.user.toString() === userId.toString());
  
  if (!existingMember) {
    this.members.push({
      user: userId,
      role,
      joinedAt: new Date()
    });
  }
  
  return this.save();
};

// Remove member from channel
channelSchema.methods.removeMember = function(userId) {
  this.members = this.members.filter(m => m.user.toString() !== userId.toString());
  return this.save();
};

// Add message to channel
channelSchema.methods.addMessage = function(userId, content, type = 'text', fileData = null, meetingId = null) {
  const messageData = {
    user: userId,
    content,
    type,
    timestamp: new Date()
  };
  
  if (fileData) {
    messageData.fileUrl = fileData.url;
    messageData.fileName = fileData.name;
  }
  
  if (meetingId) {
    messageData.meetingId = meetingId;
  }
  
  this.messages.push(messageData);
  return this.save();
};

// Check if user is member
channelSchema.methods.isMember = function(userId) {
  return this.members.some(m => m.user.toString() === userId.toString());
};

// Check if user has permission
channelSchema.methods.hasPermission = function(userId, action) {
  const member = this.members.find(m => m.user.toString() === userId.toString());
  if (!member) return false;
  
  const permissions = {
    'admin': ['read', 'write', 'delete', 'manage'],
    'moderator': ['read', 'write', 'delete'],
    'member': ['read', 'write']
  };
  
  return permissions[member.role]?.includes(action) || false;
};

module.exports = mongoose.model('Channel', channelSchema);
