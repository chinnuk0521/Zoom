import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import styled from 'styled-components';
import { 
  FaPlus, 
  FaComments, 
  FaUsers, 
  FaLock, 
  FaGlobe,
  FaSearch,
  FaTimes,
  FaPaperPlane,
  FaSmile,
  FaPaperclip
} from 'react-icons/fa';
import axios from 'axios';

const ChannelsContainer = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
  display: flex;
  gap: 20px;
  height: calc(100vh - 100px);
`;

const Sidebar = styled.div`
  width: 300px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  padding: 20px;
  display: flex;
  flex-direction: column;
`;

const SidebarHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  
  h2 {
    margin: 0;
    color: #333;
    font-size: 20px;
  }
`;

const CreateButton = styled.button`
  background: #007bff;
  color: white;
  border: none;
  padding: 8px 12px;
  border-radius: 6px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  
  &:hover {
    background: #0056b3;
  }
`;

const SearchBox = styled.div`
  position: relative;
  margin-bottom: 20px;
  
  input {
    width: 100%;
    padding: 10px 35px 10px 35px;
    border: 1px solid #ddd;
    border-radius: 6px;
    font-size: 14px;
    
    &:focus {
      outline: none;
      border-color: #007bff;
    }
  }
`;

const SearchIcon = styled.div`
  position: absolute;
  left: 12px;
  top: 50%;
  transform: translateY(-50%);
  color: #666;
`;

const ChannelsList = styled.div`
  flex: 1;
  overflow-y: auto;
`;

const ChannelItem = styled.div`
  padding: 12px;
  border-radius: 6px;
  cursor: pointer;
  margin-bottom: 5px;
  display: flex;
  align-items: center;
  gap: 10px;
  transition: background-color 0.3s ease;
  
  &:hover {
    background-color: #f8f9fa;
  }
  
  &.active {
    background-color: #e3f2fd;
    color: #007bff;
  }
`;

const ChannelIcon = styled.div`
  font-size: 16px;
  color: ${props => props.isPrivate ? '#dc3545' : '#28a745'};
`;

const ChannelInfo = styled.div`
  flex: 1;
  
  .name {
    font-weight: 500;
    margin-bottom: 2px;
  }
  
  .description {
    font-size: 12px;
    color: #666;
  }
`;

const ChannelMembers = styled.div`
  font-size: 12px;
  color: #666;
  display: flex;
  align-items: center;
  gap: 5px;
`;

const MainContent = styled.div`
  flex: 1;
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  display: flex;
  flex-direction: column;
`;

const ChannelHeader = styled.div`
  padding: 20px;
  border-bottom: 1px solid #eee;
  display: flex;
  justify-content: space-between;
  align-items: center;
  
  h3 {
    margin: 0;
    color: #333;
    font-size: 18px;
  }
`;

const ChannelType = styled.div`
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 12px;
  color: #666;
`;

const MessagesContainer = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
`;

const MessagesList = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 15px;
`;

const Message = styled.div`
  display: flex;
  gap: 10px;
  max-width: 70%;
  
  &.own {
    align-self: flex-end;
    flex-direction: row-reverse;
  }
`;

const MessageAvatar = styled.div`
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: #007bff;
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  font-size: 12px;
  flex-shrink: 0;
`;

const MessageContent = styled.div`
  background: ${props => props.isOwn ? '#007bff' : '#f8f9fa'};
  color: ${props => props.isOwn ? 'white' : '#333'};
  padding: 10px 15px;
  border-radius: 18px;
  position: relative;
  
  .name {
    font-size: 12px;
    font-weight: 500;
    margin-bottom: 5px;
    opacity: 0.8;
  }
  
  .text {
    font-size: 14px;
    line-height: 1.4;
  }
  
  .time {
    font-size: 11px;
    opacity: 0.7;
    margin-top: 5px;
  }
`;

const MessageInput = styled.div`
  padding: 20px;
  border-top: 1px solid #eee;
  display: flex;
  gap: 10px;
  align-items: flex-end;
`;

const Input = styled.input`
  flex: 1;
  padding: 12px 15px;
  border: 1px solid #ddd;
  border-radius: 25px;
  font-size: 14px;
  resize: none;
  
  &:focus {
    outline: none;
    border-color: #007bff;
  }
`;

const SendButton = styled.button`
  background: #007bff;
  color: white;
  border: none;
  padding: 12px;
  border-radius: 50%;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  
  &:hover {
    background: #0056b3;
  }
  
  &:disabled {
    background: #6c757d;
    cursor: not-allowed;
  }
`;

const AttachmentButton = styled.button`
  background: none;
  border: 1px solid #ddd;
  padding: 12px;
  border-radius: 50%;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  color: #666;
  
  &:hover {
    background: #f8f9fa;
  }
`;

const EmptyState = styled.div`
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  color: #666;
  
  h3 {
    margin-bottom: 10px;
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

const InputField = styled.input`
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

const Select = styled.select`
  padding: 12px;
  border: 2px solid #e1e5e9;
  border-radius: 8px;
  font-size: 16px;
  
  &:focus {
    outline: none;
    border-color: #007bff;
  }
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

const Channels = () => {
  const { user } = useAuth();
  const [channels, setChannels] = useState([]);
  const [selectedChannel, setSelectedChannel] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  
  const [createForm, setCreateForm] = useState({
    name: '',
    description: '',
    type: 'public'
  });

  useEffect(() => {
    fetchChannels();
  }, []);

  useEffect(() => {
    if (selectedChannel) {
      fetchMessages(selectedChannel._id);
    }
  }, [selectedChannel]);

  const fetchChannels = async () => {
    try {
      const response = await axios.get('/api/channels/my-channels');
      setChannels(response.data.channels);
    } catch (error) {
      console.error('Error fetching channels:', error);
      toast.error('Failed to fetch channels');
    }
  };

  const fetchMessages = async (channelId) => {
    try {
      const response = await axios.get(`/api/channels/${channelId}/messages`);
      setMessages(response.data.messages);
    } catch (error) {
      console.error('Error fetching messages:', error);
      toast.error('Failed to fetch messages');
    }
  };

  const handleCreateChannel = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const response = await axios.post('/api/channels/create', createForm);
      const { channel } = response.data;
      
      setChannels(prev => [channel, ...prev]);
      setSelectedChannel(channel);
      setIsCreateModalOpen(false);
      setCreateForm({ name: '', description: '', type: 'public' });
      
      toast.success('Channel created successfully!');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create channel');
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedChannel) return;

    try {
      await axios.post(`/api/channels/${selectedChannel._id}/message`, {
        content: newMessage
      });

      const messageData = {
        user: user,
        content: newMessage,
        timestamp: new Date(),
        type: 'text'
      };

      setMessages(prev => [...prev, messageData]);
      setNewMessage('');
    } catch (error) {
      toast.error('Failed to send message');
    }
  };

  const filteredChannels = channels.filter(channel =>
    channel.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    channel.description?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <ChannelsContainer>
      <Sidebar>
        <SidebarHeader>
          <h2>Channels</h2>
          <CreateButton onClick={() => setIsCreateModalOpen(true)}>
            <FaPlus />
            New
          </CreateButton>
        </SidebarHeader>

        <SearchBox>
          <SearchIcon>
            <FaSearch />
          </SearchIcon>
          <input
            type="text"
            placeholder="Search channels..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </SearchBox>

        <ChannelsList>
          {filteredChannels.map((channel) => (
            <ChannelItem
              key={channel._id}
              className={selectedChannel?._id === channel._id ? 'active' : ''}
              onClick={() => setSelectedChannel(channel)}
            >
              <ChannelIcon isPrivate={channel.type === 'private'}>
                {channel.type === 'private' ? <FaLock /> : <FaGlobe />}
              </ChannelIcon>
              <ChannelInfo>
                <div className="name">{channel.name}</div>
                <div className="description">{channel.description}</div>
              </ChannelInfo>
              <ChannelMembers>
                <FaUsers />
                {channel.members?.length || 0}
              </ChannelMembers>
            </ChannelItem>
          ))}
        </ChannelsList>
      </Sidebar>

      <MainContent>
        {selectedChannel ? (
          <>
            <ChannelHeader>
              <div>
                <h3>{selectedChannel.name}</h3>
                <ChannelType>
                  {selectedChannel.type === 'private' ? <FaLock /> : <FaGlobe />}
                  {selectedChannel.type === 'private' ? 'Private' : 'Public'}
                </ChannelType>
              </div>
            </ChannelHeader>

            <MessagesContainer>
              <MessagesList>
                {messages.map((message, index) => (
                  <Message key={index} className={message.user?._id === user?._id ? 'own' : ''}>
                    <MessageAvatar>
                      {message.user?.firstName?.charAt(0)}
                      {message.user?.lastName?.charAt(0)}
                    </MessageAvatar>
                    <MessageContent isOwn={message.user?._id === user?._id}>
                      <div className="name">
                        {message.user?.firstName} {message.user?.lastName}
                      </div>
                      <div className="text">{message.content}</div>
                      <div className="time">
                        {new Date(message.timestamp).toLocaleTimeString()}
                      </div>
                    </MessageContent>
                  </Message>
                ))}
              </MessagesList>

              <MessageInput onSubmit={handleSendMessage}>
                <AttachmentButton type="button">
                  <FaPaperclip />
                </AttachmentButton>
                <Input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Type a message..."
                  onKeyPress={(e) => e.key === 'Enter' && handleSendMessage(e)}
                />
                <SendButton type="submit" disabled={!newMessage.trim()}>
                  <FaPaperPlane />
                </SendButton>
              </MessageInput>
            </MessagesContainer>
          </>
        ) : (
          <EmptyState>
            <div>
              <h3>Select a channel</h3>
              <p>Choose a channel from the sidebar to start chatting</p>
            </div>
          </EmptyState>
        )}
      </MainContent>

      {/* Create Channel Modal */}
      <Modal isOpen={isCreateModalOpen}>
        <ModalContent>
          <ModalHeader>
            <h2>Create New Channel</h2>
            <CloseButton onClick={() => setIsCreateModalOpen(false)}>×</CloseButton>
          </ModalHeader>
          <Form onSubmit={handleCreateChannel}>
            <FormGroup>
              <Label>Channel Name *</Label>
              <InputField
                type="text"
                value={createForm.name}
                onChange={(e) => setCreateForm({...createForm, name: e.target.value})}
                placeholder="Enter channel name"
                required
              />
            </FormGroup>
            
            <FormGroup>
              <Label>Description</Label>
              <TextArea
                value={createForm.description}
                onChange={(e) => setCreateForm({...createForm, description: e.target.value})}
                placeholder="Enter channel description (optional)"
              />
            </FormGroup>
            
            <FormGroup>
              <Label>Channel Type</Label>
              <Select
                value={createForm.type}
                onChange={(e) => setCreateForm({...createForm, type: e.target.value})}
              >
                <option value="public">Public</option>
                <option value="private">Private</option>
              </Select>
            </FormGroup>
            
            <ButtonGroup>
              <Button type="button" className="secondary" onClick={() => setIsCreateModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" className="primary" disabled={loading}>
                {loading ? 'Creating...' : 'Create Channel'}
              </Button>
            </ButtonGroup>
          </Form>
        </ModalContent>
      </Modal>
    </ChannelsContainer>
  );
};

export default Channels;
