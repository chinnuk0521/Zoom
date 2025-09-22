const { DataTypes } = require('sequelize');
const sequelize = require('../../config/database');

const Channel = sequelize.define('Channel', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  type: {
    type: DataTypes.ENUM('public', 'private', 'direct'),
    defaultValue: 'public'
  },
  createdById: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  members: {
    type: DataTypes.JSON,
    defaultValue: []
  },
  messages: {
    type: DataTypes.JSON,
    defaultValue: []
  },
  settings: {
    type: DataTypes.JSON,
    defaultValue: {
      allowFileSharing: true,
      allowReactions: true,
      allowEditing: true,
      allowDeleting: true
    }
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  chatMessages: {
    type: DataTypes.JSON,
    defaultValue: []
  }
}, {
  tableName: 'channels',
  timestamps: true
});

// Instance methods
Channel.prototype.addMember = function(userId, role = 'member') {
  const members = this.members || [];
  const existingIndex = members.findIndex(m => m.userId === userId);
  
  if (existingIndex < 0) {
    members.push({
      userId: userId,
      role: role,
      joinedAt: new Date()
    });
    this.members = members;
  }
  
  return this.save();
};

Channel.prototype.removeMember = function(userId) {
  const members = this.members || [];
  this.members = members.filter(m => m.userId !== userId);
  return this.save();
};

Channel.prototype.addMessage = function(userId, content, type = 'text', fileData = null, meetingId = null) {
  const messages = this.messages || [];
  const messageData = {
    userId: userId,
    content: content,
    type: type,
    timestamp: new Date()
  };
  
  if (fileData) {
    messageData.fileUrl = fileData.url;
    messageData.fileName = fileData.name;
  }
  
  if (meetingId) {
    messageData.meetingId = meetingId;
  }
  
  messages.push(messageData);
  this.messages = messages;
  return this.save();
};

Channel.prototype.isMember = function(userId) {
  const members = this.members || [];
  return members.some(m => m.userId === userId);
};

Channel.prototype.hasPermission = function(userId, action) {
  const members = this.members || [];
  const member = members.find(m => m.userId === userId);
  if (!member) return false;
  
  const permissions = {
    'admin': ['read', 'write', 'delete', 'manage'],
    'moderator': ['read', 'write', 'delete'],
    'member': ['read', 'write']
  };
  
  return permissions[member.role]?.includes(action) || false;
};

module.exports = Channel;
