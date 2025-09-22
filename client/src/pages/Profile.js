import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import styled from 'styled-components';
import { 
  FaUser, 
  FaEnvelope, 
  FaCog, 
  FaSave, 
  FaEdit,
  FaCamera,
  FaBell,
  FaMoon,
  FaSun,
  FaSignOutAlt
} from 'react-icons/fa';

const ProfileContainer = styled.div`
  max-width: 800px;
  margin: 0 auto;
  padding: 20px;
`;

const ProfileHeader = styled.div`
  background: white;
  border-radius: 12px;
  padding: 30px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  margin-bottom: 30px;
  text-align: center;
`;

const Avatar = styled.div`
  width: 120px;
  height: 120px;
  border-radius: 50%;
  background: #007bff;
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 48px;
  font-weight: bold;
  margin: 0 auto 20px;
  position: relative;
  cursor: pointer;
  transition: transform 0.3s ease;
  
  &:hover {
    transform: scale(1.05);
  }
  
  .camera-icon {
    position: absolute;
    bottom: 5px;
    right: 5px;
    background: #28a745;
    width: 32px;
    height: 32px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 14px;
  }
`;

const UserName = styled.h1`
  color: #333;
  margin: 0 0 10px 0;
  font-size: 28px;
`;

const UserEmail = styled.p`
  color: #666;
  margin: 0 0 20px 0;
  font-size: 16px;
`;

const StatusBadge = styled.div`
  display: inline-block;
  background: #28a745;
  color: white;
  padding: 5px 15px;
  border-radius: 20px;
  font-size: 14px;
  font-weight: 500;
`;

const ProfileContent = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 30px;
  
  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

const Section = styled.div`
  background: white;
  border-radius: 12px;
  padding: 30px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
`;

const SectionTitle = styled.h2`
  color: #333;
  margin: 0 0 20px 0;
  font-size: 20px;
  display: flex;
  align-items: center;
  gap: 10px;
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
  font-size: 14px;
`;

const Input = styled.input`
  padding: 12px;
  border: 2px solid #e1e5e9;
  border-radius: 8px;
  font-size: 16px;
  transition: border-color 0.3s ease;
  
  &:focus {
    outline: none;
    border-color: #007bff;
  }
  
  &:disabled {
    background: #f8f9fa;
    color: #6c757d;
  }
`;

const Button = styled.button`
  background: #007bff;
  color: white;
  border: none;
  padding: 12px 24px;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 8px;
  justify-content: center;
  
  &:hover {
    background: #0056b3;
    transform: translateY(-1px);
  }
  
  &:disabled {
    background: #6c757d;
    cursor: not-allowed;
    transform: none;
  }
  
  &.secondary {
    background: #6c757d;
    
    &:hover {
      background: #545b62;
    }
  }
  
  &.danger {
    background: #dc3545;
    
    &:hover {
      background: #c82333;
    }
  }
`;

const PreferencesGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  
  @media (max-width: 480px) {
    grid-template-columns: 1fr;
  }
`;

const PreferenceItem = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 15px;
  background: #f8f9fa;
  border-radius: 8px;
`;

const PreferenceLabel = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  
  .icon {
    color: #007bff;
  }
  
  .text {
    font-weight: 500;
    color: #333;
  }
  
  .description {
    font-size: 12px;
    color: #666;
    margin-top: 2px;
  }
`;

const Toggle = styled.label`
  position: relative;
  display: inline-block;
  width: 50px;
  height: 24px;
  
  input {
    opacity: 0;
    width: 0;
    height: 0;
  }
  
  .slider {
    position: absolute;
    cursor: pointer;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background-color: #ccc;
    transition: 0.4s;
    border-radius: 24px;
  }
  
  .slider:before {
    position: absolute;
    content: "";
    height: 18px;
    width: 18px;
    left: 3px;
    bottom: 3px;
    background-color: white;
    transition: 0.4s;
    border-radius: 50%;
  }
  
  input:checked + .slider {
    background-color: #007bff;
  }
  
  input:checked + .slider:before {
    transform: translateX(26px);
  }
`;

const StatsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 20px;
  margin-top: 20px;
`;

const StatCard = styled.div`
  text-align: center;
  padding: 20px;
  background: #f8f9fa;
  border-radius: 8px;
  
  .number {
    font-size: 24px;
    font-weight: bold;
    color: #007bff;
    margin-bottom: 5px;
  }
  
  .label {
    font-size: 14px;
    color: #666;
  }
`;

const DangerZone = styled.div`
  background: #fff5f5;
  border: 1px solid #fed7d7;
  border-radius: 8px;
  padding: 20px;
  margin-top: 20px;
  
  h3 {
    color: #c53030;
    margin: 0 0 10px 0;
    font-size: 16px;
  }
  
  p {
    color: #744210;
    margin: 0 0 15px 0;
    font-size: 14px;
  }
`;

const Profile = () => {
  const { user, updateProfile, logout } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    username: user?.username || '',
    email: user?.email || ''
  });
  const [preferences, setPreferences] = useState({
    theme: user?.preferences?.theme || 'light',
    notifications: {
      email: user?.preferences?.notifications?.email ?? true,
      push: user?.preferences?.notifications?.push ?? true,
      sound: user?.preferences?.notifications?.sound ?? true
    }
  });

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handlePreferenceChange = (key, value) => {
    if (key === 'theme') {
      setPreferences({
        ...preferences,
        theme: value
      });
    } else {
      setPreferences({
        ...preferences,
        notifications: {
          ...preferences.notifications,
          [key]: value
        }
      });
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const result = await updateProfile(formData);
      if (result.success) {
        toast.success('Profile updated successfully!');
        setIsEditing(false);
      } else {
        toast.error(result.error);
      }
    } catch (error) {
      toast.error('Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handleSavePreferences = async () => {
    setLoading(true);
    
    try {
      const result = await updateProfile({ preferences });
      if (result.success) {
        toast.success('Preferences updated successfully!');
      } else {
        toast.error(result.error);
      }
    } catch (error) {
      toast.error('Failed to update preferences');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await logout();
  };

  return (
    <ProfileContainer>
      <ProfileHeader>
        <Avatar>
          {user?.firstName?.charAt(0)}{user?.lastName?.charAt(0)}
          <div className="camera-icon">
            <FaCamera />
          </div>
        </Avatar>
        <UserName>{user?.firstName} {user?.lastName}</UserName>
        <UserEmail>{user?.email}</UserEmail>
        <StatusBadge>Online</StatusBadge>
      </ProfileHeader>

      <ProfileContent>
        <Section>
          <SectionTitle>
            <FaUser />
            Personal Information
          </SectionTitle>
          
          <Form onSubmit={handleSaveProfile}>
            <FormGroup>
              <Label>First Name</Label>
              <Input
                type="text"
                name="firstName"
                value={formData.firstName}
                onChange={handleInputChange}
                disabled={!isEditing}
              />
            </FormGroup>
            
            <FormGroup>
              <Label>Last Name</Label>
              <Input
                type="text"
                name="lastName"
                value={formData.lastName}
                onChange={handleInputChange}
                disabled={!isEditing}
              />
            </FormGroup>
            
            <FormGroup>
              <Label>Username</Label>
              <Input
                type="text"
                name="username"
                value={formData.username}
                onChange={handleInputChange}
                disabled={!isEditing}
              />
            </FormGroup>
            
            <FormGroup>
              <Label>Email</Label>
              <Input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                disabled={!isEditing}
              />
            </FormGroup>
            
            <div style={{ display: 'flex', gap: '10px' }}>
              {isEditing ? (
                <>
                  <Button type="submit" disabled={loading}>
                    <FaSave />
                    {loading ? 'Saving...' : 'Save Changes'}
                  </Button>
                  <Button 
                    type="button" 
                    className="secondary"
                    onClick={() => {
                      setIsEditing(false);
                      setFormData({
                        firstName: user?.firstName || '',
                        lastName: user?.lastName || '',
                        username: user?.username || '',
                        email: user?.email || ''
                      });
                    }}
                  >
                    Cancel
                  </Button>
                </>
              ) : (
                <Button type="button" onClick={() => setIsEditing(true)}>
                  <FaEdit />
                  Edit Profile
                </Button>
              )}
            </div>
          </Form>
        </Section>

        <Section>
          <SectionTitle>
            <FaCog />
            Preferences
          </SectionTitle>
          
          <PreferencesGrid>
            <PreferenceItem>
              <PreferenceLabel>
                <div className="icon">
                  {preferences.theme === 'dark' ? <FaMoon /> : <FaSun />}
                </div>
                <div>
                  <div className="text">Theme</div>
                  <div className="description">Choose your preferred theme</div>
                </div>
              </PreferenceLabel>
              <select
                value={preferences.theme}
                onChange={(e) => handlePreferenceChange('theme', e.target.value)}
                style={{
                  padding: '5px 10px',
                  border: '1px solid #ddd',
                  borderRadius: '4px',
                  background: 'white'
                }}
              >
                <option value="light">Light</option>
                <option value="dark">Dark</option>
              </select>
            </PreferenceItem>
            
            <PreferenceItem>
              <PreferenceLabel>
                <div className="icon">
                  <FaBell />
                </div>
                <div>
                  <div className="text">Email Notifications</div>
                  <div className="description">Receive email notifications</div>
                </div>
              </PreferenceLabel>
              <Toggle>
                <input
                  type="checkbox"
                  checked={preferences.notifications.email}
                  onChange={(e) => handlePreferenceChange('email', e.target.checked)}
                />
                <span className="slider"></span>
              </Toggle>
            </PreferenceItem>
            
            <PreferenceItem>
              <PreferenceLabel>
                <div className="icon">
                  <FaBell />
                </div>
                <div>
                  <div className="text">Push Notifications</div>
                  <div className="description">Receive push notifications</div>
                </div>
              </PreferenceLabel>
              <Toggle>
                <input
                  type="checkbox"
                  checked={preferences.notifications.push}
                  onChange={(e) => handlePreferenceChange('push', e.target.checked)}
                />
                <span className="slider"></span>
              </Toggle>
            </PreferenceItem>
            
            <PreferenceItem>
              <PreferenceLabel>
                <div className="icon">
                  <FaBell />
                </div>
                <div>
                  <div className="text">Sound Notifications</div>
                  <div className="description">Play sound for notifications</div>
                </div>
              </PreferenceLabel>
              <Toggle>
                <input
                  type="checkbox"
                  checked={preferences.notifications.sound}
                  onChange={(e) => handlePreferenceChange('sound', e.target.checked)}
                />
                <span className="slider"></span>
              </Toggle>
            </PreferenceItem>
          </PreferencesGrid>
          
          <Button onClick={handleSavePreferences} disabled={loading} style={{ marginTop: '20px' }}>
            <FaSave />
            {loading ? 'Saving...' : 'Save Preferences'}
          </Button>
        </Section>
      </ProfileContent>

      <Section>
        <SectionTitle>
          <FaUser />
          Account Statistics
        </SectionTitle>
        
        <StatsGrid>
          <StatCard>
            <div className="number">12</div>
            <div className="label">Meetings Hosted</div>
          </StatCard>
          <StatCard>
            <div className="number">45</div>
            <div className="label">Meetings Joined</div>
          </StatCard>
          <StatCard>
            <div className="number">8</div>
            <div className="label">Channels</div>
          </StatCard>
          <StatCard>
            <div className="number">156</div>
            <div className="label">Messages Sent</div>
          </StatCard>
        </StatsGrid>
      </Section>

      <DangerZone>
        <h3>Danger Zone</h3>
        <p>These actions are irreversible. Please be careful.</p>
        <Button className="danger" onClick={handleLogout}>
          <FaSignOutAlt />
          Logout
        </Button>
      </DangerZone>
    </ProfileContainer>
  );
};

export default Profile;
