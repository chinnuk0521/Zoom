const mongoose = require('mongoose');

const meetingSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  host: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  participants: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    joinedAt: {
      type: Date,
      default: Date.now
    },
    leftAt: Date,
    isActive: {
      type: Boolean,
      default: true
    }
  }],
  meetingId: {
    type: String,
    required: true,
    unique: true
  },
  password: {
    type: String,
    default: ''
  },
  isActive: {
    type: Boolean,
    default: true
  },
  isRecording: {
    type: Boolean,
    default: false
  },
  startTime: {
    type: Date,
    default: Date.now
  },
  endTime: Date,
  duration: {
    type: Number,
    default: 0 // in minutes
  },
  settings: {
    allowScreenShare: { type: Boolean, default: true },
    allowChat: { type: Boolean, default: true },
    allowFileShare: { type: Boolean, default: true },
    muteOnJoin: { type: Boolean, default: false },
    videoOnJoin: { type: Boolean, default: true },
    waitingRoom: { type: Boolean, default: false }
  },
  chatMessages: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    message: String,
    timestamp: {
      type: Date,
      default: Date.now
    },
    type: {
      type: String,
      enum: ['text', 'file', 'system'],
      default: 'text'
    },
    fileUrl: String,
    fileName: String
  }],
  recordings: [{
    url: String,
    duration: Number,
    createdAt: {
      type: Date,
      default: Date.now
    }
  }]
}, {
  timestamps: true
});

// Generate unique meeting ID
meetingSchema.statics.generateMeetingId = function() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let result = '';
  for (let i = 0; i < 9; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
};

// Add participant
meetingSchema.methods.addParticipant = function(userId) {
  const existingParticipant = this.participants.find(p => p.user.toString() === userId.toString());
  
  if (existingParticipant) {
    existingParticipant.isActive = true;
    existingParticipant.joinedAt = new Date();
    existingParticipant.leftAt = undefined;
  } else {
    this.participants.push({
      user: userId,
      joinedAt: new Date(),
      isActive: true
    });
  }
  
  return this.save();
};

// Remove participant
meetingSchema.methods.removeParticipant = function(userId) {
  const participant = this.participants.find(p => p.user.toString() === userId.toString());
  if (participant) {
    participant.isActive = false;
    participant.leftAt = new Date();
  }
  return this.save();
};

// Add chat message
meetingSchema.methods.addMessage = function(userId, message, type = 'text', fileData = null) {
  const messageData = {
    user: userId,
    message,
    type,
    timestamp: new Date()
  };
  
  if (fileData) {
    messageData.fileUrl = fileData.url;
    messageData.fileName = fileData.name;
  }
  
  this.chatMessages.push(messageData);
  return this.save();
};

module.exports = mongoose.model('Meeting', meetingSchema);
