const { DataTypes } = require('sequelize');
const sequelize = require('../../config/database');

const Meeting = sequelize.define('Meeting', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  hostId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  meetingId: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  password: {
    type: DataTypes.STRING,
    defaultValue: ''
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  isRecording: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  startTime: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },
  endTime: {
    type: DataTypes.DATE,
    allowNull: true
  },
  duration: {
    type: DataTypes.INTEGER,
    defaultValue: 0 // in minutes
  },
  settings: {
    type: DataTypes.JSON,
    defaultValue: {
      allowScreenShare: true,
      allowChat: true,
      allowFileShare: true,
      muteOnJoin: false,
      videoOnJoin: true,
      waitingRoom: false
    }
  },
  participants: {
    type: DataTypes.JSON,
    defaultValue: []
  },
  chatMessages: {
    type: DataTypes.JSON,
    defaultValue: []
  },
  recordings: {
    type: DataTypes.JSON,
    defaultValue: []
  }
}, {
  tableName: 'meetings',
  timestamps: true
});

// Static methods
Meeting.generateMeetingId = function() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let result = '';
  for (let i = 0; i < 9; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
};

// Instance methods
Meeting.prototype.addParticipant = function(userId) {
  const participants = this.participants || [];
  const existingIndex = participants.findIndex(p => p.userId === userId);
  
  if (existingIndex >= 0) {
    participants[existingIndex].isActive = true;
    participants[existingIndex].joinedAt = new Date();
    participants[existingIndex].leftAt = null;
  } else {
    participants.push({
      userId: userId,
      joinedAt: new Date(),
      isActive: true
    });
  }
  
  this.participants = participants;
  return this.save();
};

Meeting.prototype.removeParticipant = function(userId) {
  const participants = this.participants || [];
  const participantIndex = participants.findIndex(p => p.userId === userId);
  
  if (participantIndex >= 0) {
    participants[participantIndex].isActive = false;
    participants[participantIndex].leftAt = new Date();
  }
  
  this.participants = participants;
  return this.save();
};

Meeting.prototype.addMessage = function(userId, message, type = 'text', fileData = null) {
  const messages = this.chatMessages || [];
  const messageData = {
    userId: userId,
    message: message,
    type: type,
    timestamp: new Date()
  };
  
  if (fileData) {
    messageData.fileUrl = fileData.url;
    messageData.fileName = fileData.name;
  }
  
  messages.push(messageData);
  this.chatMessages = messages;
  return this.save();
};

module.exports = Meeting;
