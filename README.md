# Zoom Clone - Fullstack Video Conferencing App

A modern, full-featured video conferencing application built with React, Node.js, and WebRTC, featuring AI-powered suggestions and real-time collaboration tools.

## 🚀 Features

### Core Video Conferencing
- **Real-time Video/Audio Calls** - Powered by WebRTC for high-quality video conferencing
- **Screen Sharing** - Share your screen with meeting participants
- **Meeting Controls** - Mute/unmute, turn video on/off, and more
- **Meeting Rooms** - Create and join meetings with unique IDs
- **Meeting Recording** - Record meetings for later review

### Communication & Collaboration
- **Real-time Chat** - Text messaging during meetings and in channels
- **Channels** - Create public/private channels for team communication
- **File Sharing** - Share files in meetings and channels
- **Participant Management** - See who's in the meeting and their status

### AI-Powered Features
- **Meeting Suggestions** - AI-generated agenda and best practices
- **Chat Assistance** - AI suggestions for better communication
- **Meeting Summaries** - Automatic meeting summaries with action items
- **Transcription Enhancement** - AI-enhanced meeting transcriptions
- **Meeting Insights** - Analytics and recommendations for better meetings

### User Experience
- **Modern UI/UX** - Beautiful, responsive design with dark/light themes
- **User Authentication** - Secure registration and login system
- **Profile Management** - Customizable user profiles and preferences
- **Email Notifications** - Meeting invitations and reminders
- **Mobile Responsive** - Works seamlessly on all devices

## 🛠️ Tech Stack

### Frontend
- **React 18** - Modern React with hooks and context
- **Styled Components** - CSS-in-JS styling
- **React Router** - Client-side routing
- **Socket.io Client** - Real-time communication
- **Axios** - HTTP client for API calls
- **React Icons** - Beautiful icon library
- **React Toastify** - Toast notifications
- **Simple Peer** - WebRTC peer-to-peer connections

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web framework
- **Socket.io** - Real-time bidirectional communication
- **SQLite** - Lightweight database (with Sequelize ORM)
- **Sequelize** - SQL ORM for database operations
- **JWT** - JSON Web Tokens for authentication
- **Bcryptjs** - Password hashing
- **Nodemailer** - Email sending
- **OpenAI API** - AI-powered features
- **Multer** - File upload handling

### WebRTC
- **Peer-to-Peer Communication** - Direct browser-to-browser connections
- **STUN/TURN Servers** - NAT traversal for connectivity
- **Media Streams** - Audio/video capture and transmission
- **Screen Capture API** - Screen sharing functionality

## 📦 Installation & Setup

### Prerequisites
- **Node.js** (v16 or higher) - [Download here](https://nodejs.org/)
- **npm** (comes with Node.js) or **yarn**
- **Git** - [Download here](https://git-scm.com/)

### Quick Start (Recommended)

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd zoom-clone-app
   ```

2. **Install all dependencies (root + client)**
   ```bash
   npm run install-all
   ```

3. **Set up environment variables**
   ```bash
   cp env.example .env
   ```

4. **Configure environment variables**
   
   Edit the `.env` file with your settings:
   ```env
   # Database (SQLite - no setup required)
   DATABASE_URL=sqlite://./database.sqlite
   
   # JWT Secret (generate a strong secret)
   JWT_SECRET=your-super-secret-jwt-key-here-make-it-long-and-random
   
   # Server Configuration
   PORT=5000
   CLIENT_URL=http://localhost:3000
   
   # OpenAI API (optional - for AI features)
   OPENAI_API_KEY=your-openai-api-key-here
   
   # Email Configuration (optional - for notifications)
   EMAIL_USER=your-email@gmail.com
   EMAIL_PASS=your-app-password
   
   # File Upload Settings
   UPLOAD_PATH=./uploads
   MAX_FILE_SIZE=10485760
   ```

5. **Start the application**
   ```bash
   npm run dev
   ```

   This will start both the backend server (port 5000) and frontend client (port 3000) simultaneously.

### Manual Setup (Alternative)

If you prefer to set up frontend and backend separately:

#### Backend Setup

1. **Install backend dependencies**
   ```bash
   npm install
   ```

2. **Set up environment variables**
   ```bash
   cp env.example .env
   # Edit .env file as shown above
   ```

3. **Start the backend server**
   ```bash
   npm run server
   ```

#### Frontend Setup

1. **Navigate to client directory**
   ```bash
   cd client
   ```

2. **Install frontend dependencies**
   ```bash
   npm install
   ```

3. **Start the frontend development server**
   ```bash
   npm start
   ```

## 🧪 Testing

### Automated Testing

The project includes comprehensive test scripts to verify all functionality:

#### 1. Setup Test User
```bash
# Make sure the server is running first
npm run server

# In a new terminal, run the setup script
node setup-dummy-user.js
```

This creates a test user with credentials:
- **Email**: test@example.com
- **Password**: password123

#### 2. Run Comprehensive Tests
```bash
# Make sure the server is running
npm run server

# In a new terminal, run all functionality tests
node test-all-functionalities.js
```

This will test:
- ✅ User registration and authentication
- ✅ Meeting creation and management
- ✅ Channel creation and messaging
- ✅ Real-time features
- ✅ API endpoints
- ✅ Database operations

#### 3. Manual Testing

1. **Open the application**
   - Navigate to `http://localhost:3000`
   - You should see the login page

2. **Test User Registration**
   - Click "Register" or "Sign Up"
   - Fill in the registration form
   - Submit and verify account creation

3. **Test User Login**
   - Use the test credentials or your registered account
   - Login and verify dashboard access

4. **Test Meeting Creation**
   - Click "New Meeting" on the dashboard
   - Fill in meeting details
   - Create the meeting
   - Copy the meeting ID

5. **Test Meeting Joining**
   - Open a new browser tab/window
   - Login with a different account
   - Click "Join Meeting"
   - Enter the meeting ID
   - Test video/audio functionality

6. **Test Channels**
   - Navigate to "Channels" section
   - Create a new channel
   - Send messages
   - Test real-time messaging

### Testing Checklist

- [ ] Server starts without errors
- [ ] Frontend loads on localhost:3000
- [ ] User registration works
- [ ] User login works
- [ ] Meeting creation works
- [ ] Meeting joining works
- [ ] Video/audio works (requires camera/microphone permission)
- [ ] Screen sharing works
- [ ] Chat functionality works
- [ ] Channel creation works
- [ ] Real-time messaging works
- [ ] Database operations work
- [ ] API endpoints respond correctly

## 🚀 Usage

### Starting a Meeting

1. **Create Account** - Register with email and password
2. **Login** - Sign in to your account
3. **Create Meeting** - Click "New Meeting" on the dashboard
4. **Configure Settings** - Set meeting title, description, and preferences
5. **Start Meeting** - Click "Create Meeting" to start instantly
6. **Share Meeting** - Copy meeting ID or share link with participants

### Joining a Meeting

1. **Get Meeting ID** - Receive meeting ID from host
2. **Join Meeting** - Click "Join Meeting" on dashboard
3. **Enter Details** - Input meeting ID and password (if required)
4. **Join** - Click "Join Meeting" to enter

### Using Channels

1. **Access Channels** - Click "Channels" in navigation
2. **Create Channel** - Click "New" to create a channel
3. **Configure Channel** - Set name, description, and privacy
4. **Start Chatting** - Send messages and collaborate with team

### AI Features (Optional)

1. **Meeting Suggestions** - Get AI recommendations before meetings
2. **Chat Assistance** - Receive AI suggestions during conversations
3. **Meeting Summaries** - Generate automatic summaries after meetings
4. **Transcription** - Get AI-enhanced meeting transcriptions

**Note**: AI features require a valid OpenAI API key in your `.env` file.

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user profile
- `PUT /api/auth/profile` - Update user profile
- `POST /api/auth/logout` - User logout

### Meetings
- `POST /api/meetings/create` - Create new meeting
- `POST /api/meetings/join/:meetingId` - Join meeting
- `POST /api/meetings/leave/:meetingId` - Leave meeting
- `POST /api/meetings/end/:meetingId` - End meeting (host only)
- `GET /api/meetings/:meetingId` - Get meeting details
- `GET /api/meetings/user/meetings` - Get user's meetings
- `POST /api/meetings/:meetingId/chat` - Send chat message
- `GET /api/meetings/:meetingId/chat` - Get chat messages

### Channels
- `POST /api/channels/create` - Create new channel
- `POST /api/channels/join/:channelId` - Join channel
- `POST /api/channels/leave/:channelId` - Leave channel
- `GET /api/channels/my-channels` - Get user's channels
- `GET /api/channels/:channelId` - Get channel details
- `POST /api/channels/:channelId/message` - Send message
- `GET /api/channels/:channelId/messages` - Get messages
- `DELETE /api/channels/:channelId` - Delete channel

### AI Features
- `POST /api/ai/meeting-suggestions` - Get meeting suggestions
- `POST /api/ai/chat-suggestions` - Get chat suggestions
- `POST /api/ai/meeting-summary` - Generate meeting summary
- `POST /api/ai/transcription-enhance` - Enhance transcription
- `POST /api/ai/meeting-insights` - Get meeting insights

### Email
- `POST /api/email/send-invitation` - Send meeting invitation
- `POST /api/email/send-reminder` - Send meeting reminder
- `POST /api/email/send-summary` - Send meeting summary
- `POST /api/email/channel-notification` - Send channel notification

## 🔒 Security Features

- **JWT Authentication** - Secure token-based authentication
- **Password Hashing** - Bcrypt password encryption
- **CORS Protection** - Cross-origin resource sharing security
- **Input Validation** - Server-side input validation
- **SQLite Database** - Lightweight, secure database
- **Environment Variables** - Secure configuration management

## 🐛 Troubleshooting

### Common Issues

#### 1. Server Won't Start
```bash
# Check if port 5000 is already in use
netstat -ano | findstr :5000

# Kill process using port 5000 (Windows)
taskkill /PID <PID_NUMBER> /F

# Or use a different port in .env
PORT=5001
```

#### 2. Frontend Won't Load
```bash
# Check if port 3000 is already in use
netstat -ano | findstr :3000

# Clear npm cache
npm cache clean --force

# Delete node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

#### 3. Database Issues
```bash
# Delete existing database and restart
rm database.sqlite
npm run server
```

#### 4. WebRTC Not Working
- Ensure you're using HTTPS in production
- Check browser permissions for camera/microphone
- Try different browsers (Chrome, Firefox, Edge)
- Check firewall settings

#### 5. Socket.io Connection Issues
- Verify CORS settings in server/index.js
- Check if both frontend and backend are running
- Ensure ports are correct (3000 for frontend, 5000 for backend)

### Debug Mode

Enable debug logging by setting environment variables:

```bash
# In .env file
DEBUG=true
NODE_ENV=development
```

### Logs

Check server logs for detailed error information:
- Server logs appear in the terminal where you ran `npm run server`
- Client logs appear in browser console (F12)

## 🌐 Deployment

### Environment Variables for Production

```env
NODE_ENV=production
DATABASE_URL=your-production-database-url
JWT_SECRET=your-production-jwt-secret
CLIENT_URL=your-production-client-url
OPENAI_API_KEY=your-openai-api-key
EMAIL_USER=your-production-email
EMAIL_PASS=your-production-email-password
```

### Build for Production

```bash
# Build frontend
cd client
npm run build

# The build folder will be created in client/build
```

### Deploy to Cloud

1. **Backend** - Deploy to Heroku, AWS, DigitalOcean, etc.
2. **Frontend** - Deploy to Netlify, Vercel, AWS S3, etc.
3. **Database** - Use PostgreSQL or MySQL for production
4. **WebRTC** - Configure TURN servers for production

### Docker Deployment (Optional)

Create a `Dockerfile` in the root directory:

```dockerfile
FROM node:16-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./
COPY client/package*.json ./client/

# Install dependencies
RUN npm install
RUN cd client && npm install

# Copy source code
COPY . .

# Build frontend
RUN cd client && npm run build

# Expose port
EXPOSE 5000

# Start application
CMD ["npm", "run", "dev"]
```

## 📊 Performance Optimization

### Frontend Optimizations
- Use React.memo for expensive components
- Implement code splitting with React.lazy
- Optimize images and assets
- Use service workers for caching

### Backend Optimizations
- Implement Redis for session storage
- Use connection pooling for database
- Add rate limiting
- Implement caching strategies

### WebRTC Optimizations
- Configure TURN servers for better connectivity
- Implement adaptive bitrate streaming
- Use hardware acceleration when available

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines

- Follow the existing code style
- Write tests for new features
- Update documentation
- Test thoroughly before submitting

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **WebRTC** - For peer-to-peer communication
- **Socket.io** - For real-time features
- **OpenAI** - For AI-powered features
- **React** - For the amazing frontend framework
- **Express.js** - For the robust backend framework
- **SQLite** - For the lightweight database solution

## 📞 Support

If you have any questions or need help:

1. Check the [Issues](https://github.com/your-repo/issues) page
2. Create a new issue with detailed description
3. Contact the development team

## 🔮 Future Features

- [ ] Mobile app (React Native)
- [ ] Breakout rooms
- [ ] Virtual backgrounds
- [ ] Meeting scheduling
- [ ] Calendar integration
- [ ] Advanced analytics
- [ ] Whiteboard collaboration
- [ ] Polls and surveys
- [ ] Meeting templates
- [ ] Advanced AI features
- [ ] Multi-language support
- [ ] Advanced security features

## 📈 Project Status

- ✅ **Core Features**: Complete
- ✅ **Authentication**: Complete
- ✅ **Real-time Communication**: Complete
- ✅ **Database**: Complete
- ✅ **Testing**: Complete
- 🔄 **AI Features**: In Progress
- 🔄 **Mobile App**: Planned
- 🔄 **Advanced Features**: Planned

---

**Happy Video Conferencing! 🎥✨**

*Built with ❤️ using React, Node.js, and WebRTC*
