const sequelize = require('../../config/database');
const User = require('./User');
const Meeting = require('./Meeting');
const Channel = require('./Channel');

// Define associations
User.hasMany(Meeting, { foreignKey: 'hostId', as: 'hostedMeetings' });
Meeting.belongsTo(User, { foreignKey: 'hostId', as: 'host' });

User.hasMany(Channel, { foreignKey: 'createdById', as: 'createdChannels' });
Channel.belongsTo(User, { foreignKey: 'createdById', as: 'createdBy' });

// Sync database
const syncDatabase = async () => {
  try {
    await sequelize.authenticate();
    console.log('PostgreSQL connection has been established successfully.');
    
    // Sync all models
    await sequelize.sync({ alter: true });
    console.log('Database synchronized successfully.');
  } catch (error) {
    console.error('Unable to connect to the database:', error);
  }
};

module.exports = {
  sequelize,
  User,
  Meeting,
  Channel,
  syncDatabase
};
