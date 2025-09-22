import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import styled from 'styled-components';
import { 
  FaVideo, 
  FaPlus, 
  FaUsers, 
  FaComments, 
  FaCalendarAlt,
  FaClock,
  FaLock,
  FaCopy,
  FaShareAlt,
  FaRobot
} from 'react-icons/fa';
import axios from 'axios';

const DashboardContainer = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
`;

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
  
  h1 {
    color: #333;
    font-size: 28px;
    margin: 0;
  }
`;

const QuickActions = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 20px;
  margin-bottom: 40px;
`;

const ActionCard = styled.div`
  background: white;
  border-radius: 12px;
  padding: 30px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  text-align: center;
  transition: transform 0.3s ease, box-shadow 0.3s ease;
  cursor: pointer;
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 15px rgba(0, 0, 0, 0.15);
  }
`;

const ActionIcon = styled.div`
  font-size: 48px;
  color: #007bff;
  margin-bottom: 20px;
`;

const ActionTitle = styled.h3`
  color: #333;
  margin-bottom: 10px;
  font-size: 20px;
`;

const ActionDescription = styled.p`
  color: #666;
  margin-bottom: 20px;
  line-height: 1.5;
`;

const ActionButton = styled.button`
  background: #007bff;
  color: white;
  border: none;
  padding: 12px 24px;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.3s ease;
  width: 100%;
  
  &:hover {
    background: #0056b3;
  }
`;

const Modal = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: ${props => props.isOpen ? 'flex' : 'none'};
  align-items: center;
  justify-content: center;
  z-index: 1000;
`;

const ModalContent = styled.div`
  background: white;
  border-radius: 12px;
  padding: 30px;
  width: 90%;
  max-width: 500px;
  max-height: 90vh;
  overflow-y: auto;
`;

const ModalHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  
  h2 {
    margin: 0;
    color: #333;
  }
`;

const CloseButton = styled.button`
  background: none;
  border: none;
  font-size: 24px;
  cursor: pointer;
  color: #666;
  
  &:hover {
    color: #333;
  }
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 20px;
`;

const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const Label = styled.label`
  font-weight: 500;
  color: #333;
`;

const Input = styled.input`
  padding: 12px;
  border: 2px solid #e1e5e9;
  border-radius: 8px;
  font-size: 16px;
  
  &:focus {
    outline: none;
    border-color: #007bff;
  }
`;

const TextArea = styled.textarea`
  padding: 12px;
  border: 2px solid #e1e5e9;
  border-radius: 8px;
  font-size: 16px;
  resize: vertical;
  min-height: 100px;
  
  &:focus {
    outline: none;
    border-color: #007bff;
  }
`;

const CheckboxGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 10px;
`;

const CheckboxLabel = styled.label`
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
`;

const Checkbox = styled.input`
  width: 18px;
  height: 18px;
`;

const ButtonGroup = styled.div`
  display: flex;
  gap: 15px;
  justify-content: flex-end;
`;

const Button = styled.button`
  padding: 12px 24px;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  
  &.primary {
    background: #007bff;
    color: white;
    
    &:hover {
      background: #0056b3;
    }
  }
  
  &.secondary {
    background: #6c757d;
    color: white;
    
    &:hover {
      background: #545b62;
    }
  }
  
  &:disabled {
    background: #6c757d;
    cursor: not-allowed;
  }
`;

const MeetingsSection = styled.div`
  margin-top: 40px;
`;

const SectionTitle = styled.h2`
  color: #333;
  margin-bottom: 20px;
  font-size: 24px;
`;

const MeetingsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 20px;
`;

const MeetingCard = styled.div`
  background: white;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  transition: transform 0.3s ease;
  
  &:hover {
    transform: translateY(-2px);
  }
`;

const MeetingTitle = styled.h3`
  color: #333;
  margin-bottom: 10px;
  font-size: 18px;
`;

const MeetingInfo = styled.div`
  display: flex;
  align-items: center;
  gap: 15px;
  margin-bottom: 15px;
  color: #666;
  font-size: 14px;
`;

const MeetingActions = styled.div`
  display: flex;
  gap: 10px;
`;

const JoinButton = styled.button`
  background: #28a745;
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: 6px;
  font-size: 14px;
  cursor: pointer;
  flex: 1;
  
  &:hover {
    background: #1e7e34;
  }
`;

const CopyButton = styled.button`
  background: #6c757d;
  color: white;
  border: none;
  padding: 8px 12px;
  border-radius: 6px;
  cursor: pointer;
  
  &:hover {
    background: #545b62;
  }
`;

const EmptyState = styled.div`
  text-align: center;
  padding: 40px;
  color: #666;
  
  h3 {
    margin-bottom: 10px;
  }
`;

const Dashboard = () => {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isJoinModalOpen, setIsJoinModalOpen] = useState(false);
  const [meetings, setMeetings] = useState([]);
  const [loading, setLoading] = useState(false);
  
  const [createForm, setCreateForm] = useState({
    title: '',
    description: '',
    password: '',
    settings: {
      allowScreenShare: true,
      allowChat: true,
      allowFileShare: true,
      muteOnJoin: false,
      videoOnJoin: true,
      waitingRoom: false
    }
  });
  
  const [joinForm, setJoinForm] = useState({
    meetingId: '',
    password: ''
  });

  useEffect(() => {
    if (user) {
      fetchMeetings();
    }
  }, [user]);

  const fetchMeetings = async () => {
    try {
      const response = await axios.get('/api/meetings/user/meetings');
      setMeetings(response.data.meetings);
    } catch (error) {
      console.error('Error fetching meetings:', error);
    }
  };

  const handleCreateMeeting = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const response = await axios.post('/api/meetings/create', createForm);
      const { meeting } = response.data;
      
      toast.success('Meeting created successfully!');
      setIsCreateModalOpen(false);
      setCreateForm({
        title: '',
        description: '',
        password: '',
        settings: {
          allowScreenShare: true,
          allowChat: true,
          allowFileShare: true,
          muteOnJoin: false,
          videoOnJoin: true,
          waitingRoom: false
        }
      });
      
      // Navigate to the meeting
      navigate(`/meeting/${meeting.meetingId}`);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create meeting');
    } finally {
      setLoading(false);
    }
  };

  const handleJoinMeeting = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const response = await axios.post(`/api/meetings/join/${joinForm.meetingId}`, {
        password: joinForm.password
      });
      
      toast.success('Joining meeting...');
      setIsJoinModalOpen(false);
      setJoinForm({ meetingId: '', password: '' });
      
      // Navigate to the meeting
      navigate(`/meeting/${joinForm.meetingId}`);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to join meeting');
    } finally {
      setLoading(false);
    }
  };

  const copyMeetingId = (meetingId) => {
    navigator.clipboard.writeText(meetingId);
    toast.success('Meeting ID copied to clipboard!');
  };

  const shareMeeting = (meetingId) => {
    const shareUrl = `${window.location.origin}/meeting/${meetingId}`;
    navigator.clipboard.writeText(shareUrl);
    toast.success('Meeting link copied to clipboard!');
  };

  if (authLoading) {
    return <LoadingSpinner text="Loading dashboard..." />;
  }

  if (!user) {
    return <LoadingSpinner text="Please login to access dashboard" />;
  }

  return (
    <DashboardContainer>
      <Header>
        <h1>Welcome back, {user?.firstName}!</h1>
        <div style={{ display: 'flex', gap: '15px' }}>
          <ActionButton onClick={() => setIsJoinModalOpen(true)}>
            <FaUsers style={{ marginRight: '8px' }} />
            Join Meeting
          </ActionButton>
          <ActionButton onClick={() => setIsCreateModalOpen(true)}>
            <FaPlus style={{ marginRight: '8px' }} />
            New Meeting
          </ActionButton>
        </div>
      </Header>

      <QuickActions>
        <ActionCard onClick={() => setIsCreateModalOpen(true)}>
          <ActionIcon>
            <FaVideo />
          </ActionIcon>
          <ActionTitle>Start Instant Meeting</ActionTitle>
          <ActionDescription>
            Start a video meeting right now with just one click. No registration required for participants.
          </ActionDescription>
          <ActionButton>Start Meeting</ActionButton>
        </ActionCard>

        <ActionCard onClick={() => setIsJoinModalOpen(true)}>
          <ActionIcon>
            <FaUsers />
          </ActionIcon>
          <ActionTitle>Join Meeting</ActionTitle>
          <ActionDescription>
            Join an existing meeting using a meeting ID or link shared by the host.
          </ActionDescription>
          <ActionButton>Join Meeting</ActionButton>
        </ActionCard>

        <ActionCard onClick={() => navigate('/channels')}>
          <ActionIcon>
            <FaComments />
          </ActionIcon>
          <ActionTitle>Channels</ActionTitle>
          <ActionDescription>
            Access your team channels for ongoing conversations and collaboration.
          </ActionDescription>
          <ActionButton>View Channels</ActionButton>
        </ActionCard>

        <ActionCard>
          <ActionIcon>
            <FaRobot />
          </ActionIcon>
          <ActionTitle>AI Assistant</ActionTitle>
          <ActionDescription>
            Get AI-powered suggestions for your meetings, transcripts, and collaboration.
          </ActionDescription>
          <ActionButton>Coming Soon</ActionButton>
        </ActionCard>
      </QuickActions>

      <MeetingsSection>
        <SectionTitle>Recent Meetings</SectionTitle>
        {meetings.length > 0 ? (
          <MeetingsGrid>
            {meetings.map((meeting) => (
              <MeetingCard key={meeting._id}>
                <MeetingTitle>{meeting.title}</MeetingTitle>
                <MeetingInfo>
                  <span><FaCalendarAlt /> {new Date(meeting.createdAt).toLocaleDateString()}</span>
                  <span><FaClock /> {meeting.duration || 0} min</span>
                  {meeting.password && <span><FaLock /> Protected</span>}
                </MeetingInfo>
                <MeetingActions>
                  <JoinButton onClick={() => navigate(`/meeting/${meeting.meetingId}`)}>
                    Join
                  </JoinButton>
                  <CopyButton onClick={() => copyMeetingId(meeting.meetingId)}>
                    <FaCopy />
                  </CopyButton>
                  <CopyButton onClick={() => shareMeeting(meeting.meetingId)}>
                    <FaShareAlt />
                  </CopyButton>
                </MeetingActions>
              </MeetingCard>
            ))}
          </MeetingsGrid>
        ) : (
          <EmptyState>
            <h3>No meetings yet</h3>
            <p>Create your first meeting to get started!</p>
          </EmptyState>
        )}
      </MeetingsSection>

      {/* Create Meeting Modal */}
      <Modal isOpen={isCreateModalOpen}>
        <ModalContent>
          <ModalHeader>
            <h2>Create New Meeting</h2>
            <CloseButton onClick={() => setIsCreateModalOpen(false)}>×</CloseButton>
          </ModalHeader>
          <Form onSubmit={handleCreateMeeting}>
            <FormGroup>
              <Label>Meeting Title *</Label>
              <Input
                type="text"
                value={createForm.title}
                onChange={(e) => setCreateForm({...createForm, title: e.target.value})}
                placeholder="Enter meeting title"
                required
              />
            </FormGroup>
            
            <FormGroup>
              <Label>Description</Label>
              <TextArea
                value={createForm.description}
                onChange={(e) => setCreateForm({...createForm, description: e.target.value})}
                placeholder="Enter meeting description (optional)"
              />
            </FormGroup>
            
            <FormGroup>
              <Label>Meeting Password</Label>
              <Input
                type="text"
                value={createForm.password}
                onChange={(e) => setCreateForm({...createForm, password: e.target.value})}
                placeholder="Optional password for meeting"
              />
            </FormGroup>
            
            <FormGroup>
              <Label>Meeting Settings</Label>
              <CheckboxGroup>
                <CheckboxLabel>
                  <Checkbox
                    type="checkbox"
                    checked={createForm.settings.allowScreenShare}
                    onChange={(e) => setCreateForm({
                      ...createForm,
                      settings: {...createForm.settings, allowScreenShare: e.target.checked}
                    })}
                  />
                  Allow screen sharing
                </CheckboxLabel>
                <CheckboxLabel>
                  <Checkbox
                    type="checkbox"
                    checked={createForm.settings.allowChat}
                    onChange={(e) => setCreateForm({
                      ...createForm,
                      settings: {...createForm.settings, allowChat: e.target.checked}
                    })}
                  />
                  Allow chat messages
                </CheckboxLabel>
                <CheckboxLabel>
                  <Checkbox
                    type="checkbox"
                    checked={createForm.settings.muteOnJoin}
                    onChange={(e) => setCreateForm({
                      ...createForm,
                      settings: {...createForm.settings, muteOnJoin: e.target.checked}
                    })}
                  />
                  Mute participants on join
                </CheckboxLabel>
              </CheckboxGroup>
            </FormGroup>
            
            <ButtonGroup>
              <Button type="button" className="secondary" onClick={() => setIsCreateModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" className="primary" disabled={loading}>
                {loading ? 'Creating...' : 'Create Meeting'}
              </Button>
            </ButtonGroup>
          </Form>
        </ModalContent>
      </Modal>

      {/* Join Meeting Modal */}
      <Modal isOpen={isJoinModalOpen}>
        <ModalContent>
          <ModalHeader>
            <h2>Join Meeting</h2>
            <CloseButton onClick={() => setIsJoinModalOpen(false)}>×</CloseButton>
          </ModalHeader>
          <Form onSubmit={handleJoinMeeting}>
            <FormGroup>
              <Label>Meeting ID *</Label>
              <Input
                type="text"
                value={joinForm.meetingId}
                onChange={(e) => setJoinForm({...joinForm, meetingId: e.target.value})}
                placeholder="Enter meeting ID"
                required
              />
            </FormGroup>
            
            <FormGroup>
              <Label>Meeting Password</Label>
              <Input
                type="password"
                value={joinForm.password}
                onChange={(e) => setJoinForm({...joinForm, password: e.target.value})}
                placeholder="Enter meeting password (if required)"
              />
            </FormGroup>
            
            <ButtonGroup>
              <Button type="button" className="secondary" onClick={() => setIsJoinModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" className="primary" disabled={loading}>
                {loading ? 'Joining...' : 'Join Meeting'}
              </Button>
            </ButtonGroup>
          </Form>
        </ModalContent>
      </Modal>
    </DashboardContainer>
  );
};

export default Dashboard;
