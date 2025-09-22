const axios = require('axios');
const Logger = require('./server/utils/logger');

const BASE_URL = 'http://localhost:5000';

async function setupDummyUser() {
  Logger.logInfo('Setting up dummy user for testing...');
  
  try {
    // Test server connection
    Logger.logInfo('Testing server connection...');
    await axios.get(`${BASE_URL}/api/auth/me`);
  } catch (error) {
    if (error.code === 'ECONNREFUSED') {
      Logger.logError('Server is not running. Please start the server first.');
      return;
    }
  }

  try {
    // Create dummy user
    const dummyUser = {
      username: 'testuser',
      email: 'test@example.com',
      password: 'password123',
      firstName: 'Test',
      lastName: 'User'
    };

    Logger.logInfo('Creating dummy user...', dummyUser);
    
    const registerResponse = await axios.post(`${BASE_URL}/api/auth/register`, dummyUser);
    
    Logger.logSuccess('Dummy user created successfully!');
    Logger.logTable('Dummy User Credentials', {
      'Email': dummyUser.email,
      'Password': dummyUser.password,
      'Username': dummyUser.username,
      'Token': registerResponse.data.token.substring(0, 20) + '...'
    });

    // Test login
    Logger.logInfo('Testing login with dummy user...');
    const loginResponse = await axios.post(`${BASE_URL}/api/auth/login`, {
      email: dummyUser.email,
      password: dummyUser.password
    });

    Logger.logSuccess('Login test successful!');
    Logger.logTable('Login Test Results', {
      'Status': 'Success',
      'User ID': loginResponse.data.user.id,
      'Username': loginResponse.data.user.username,
      'Email': loginResponse.data.user.email
    });

    // Test protected route
    Logger.logInfo('Testing protected route...');
    const profileResponse = await axios.get(`${BASE_URL}/api/auth/me`, {
      headers: { Authorization: `Bearer ${loginResponse.data.token}` }
    });

    Logger.logSuccess('Protected route test successful!');
    Logger.logTable('Profile Data', profileResponse.data.user);

    Logger.logSuccess('🎉 All authentication tests passed!');
    Logger.logTable('Ready for Testing', {
      'Server': 'Running on port 5000',
      'Database': 'SQLite connected',
      'Authentication': 'Working',
      'Dummy User': 'Created and tested',
      'Frontend': 'Ready to connect'
    });

  } catch (error) {
    if (error.response?.status === 400 && error.response?.data?.message?.includes('already exists')) {
      Logger.logWarning('Dummy user already exists. Testing login...');
      
      try {
        const loginResponse = await axios.post(`${BASE_URL}/api/auth/login`, {
          email: 'test@example.com',
          password: 'password123'
        });

        Logger.logSuccess('Login with existing dummy user successful!');
        Logger.logTable('Existing User Login', {
          'Status': 'Success',
          'User ID': loginResponse.data.user.id,
          'Username': loginResponse.data.user.username,
          'Email': loginResponse.data.user.email
        });
      } catch (loginError) {
        Logger.logError('Login failed', loginError.response?.data || loginError.message);
      }
    } else {
      Logger.logError('Setup failed', error.response?.data || error.message);
    }
  }
}

// Run the setup
setupDummyUser();

