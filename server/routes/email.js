const express = require('express');
const nodemailer = require('nodemailer');
const auth = require('../middleware/auth');

const router = express.Router();

// Create email transporter
const createTransporter = () => {
  return nodemailer.createTransporter({
    service: 'gmail', // You can change this to your preferred email service
    auth: {
      user: process.env.EMAIL_USER || 'your-email@gmail.com',
      pass: process.env.EMAIL_PASS || 'your-app-password'
    }
  });
};

// Send meeting invitation
router.post('/send-invitation', auth, async (req, res) => {
  try {
    const { 
      meetingId, 
      meetingTitle, 
      meetingTime, 
      recipients, 
      message 
    } = req.body;

    const transporter = createTransporter();

    const meetingLink = `${process.env.CLIENT_URL || 'http://localhost:3000'}/meeting/${meetingId}`;

    const mailOptions = {
      from: process.env.EMAIL_USER || 'your-email@gmail.com',
      to: recipients.join(', '),
      subject: `Meeting Invitation: ${meetingTitle}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333;">Meeting Invitation</h2>
          
          <p>Hello,</p>
          
          <p>You have been invited to join a meeting:</p>
          
          <div style="background-color: #f5f5f5; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h3 style="margin-top: 0; color: #2c3e50;">${meetingTitle}</h3>
            <p><strong>Time:</strong> ${new Date(meetingTime).toLocaleString()}</p>
            <p><strong>Meeting ID:</strong> ${meetingId}</p>
          </div>
          
          <p>${message || 'Please join us for this important meeting.'}</p>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="${meetingLink}" 
               style="background-color: #007bff; color: white; padding: 12px 24px; 
                      text-decoration: none; border-radius: 6px; display: inline-block;">
              Join Meeting
            </a>
          </div>
          
          <p style="color: #666; font-size: 14px;">
            If the button doesn't work, you can copy and paste this link into your browser:<br>
            <a href="${meetingLink}">${meetingLink}</a>
          </p>
          
          <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
          <p style="color: #999; font-size: 12px;">
            This invitation was sent from Zoom Clone App.
          </p>
        </div>
      `
    };

    await transporter.sendMail(mailOptions);

    res.json({ message: 'Meeting invitation sent successfully' });
  } catch (error) {
    console.error('Email sending error:', error);
    res.status(500).json({ 
      message: 'Failed to send meeting invitation', 
      error: error.message 
    });
  }
});

// Send meeting reminder
router.post('/send-reminder', auth, async (req, res) => {
  try {
    const { 
      meetingId, 
      meetingTitle, 
      meetingTime, 
      recipients 
    } = req.body;

    const transporter = createTransporter();

    const meetingLink = `${process.env.CLIENT_URL || 'http://localhost:3000'}/meeting/${meetingId}`;

    const mailOptions = {
      from: process.env.EMAIL_USER || 'your-email@gmail.com',
      to: recipients.join(', '),
      subject: `Meeting Reminder: ${meetingTitle}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333;">Meeting Reminder</h2>
          
          <p>Hello,</p>
          
          <p>This is a reminder that you have a meeting starting soon:</p>
          
          <div style="background-color: #fff3cd; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #ffc107;">
            <h3 style="margin-top: 0; color: #856404;">${meetingTitle}</h3>
            <p><strong>Time:</strong> ${new Date(meetingTime).toLocaleString()}</p>
            <p><strong>Meeting ID:</strong> ${meetingId}</p>
          </div>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="${meetingLink}" 
               style="background-color: #28a745; color: white; padding: 12px 24px; 
                      text-decoration: none; border-radius: 6px; display: inline-block;">
              Join Now
            </a>
          </div>
          
          <p style="color: #666; font-size: 14px;">
            Meeting link: <a href="${meetingLink}">${meetingLink}</a>
          </p>
        </div>
      `
    };

    await transporter.sendMail(mailOptions);

    res.json({ message: 'Meeting reminder sent successfully' });
  } catch (error) {
    console.error('Email sending error:', error);
    res.status(500).json({ 
      message: 'Failed to send meeting reminder', 
      error: error.message 
    });
  }
});

// Send meeting summary
router.post('/send-summary', auth, async (req, res) => {
  try {
    const { 
      meetingTitle, 
      meetingDate, 
      summary, 
      actionItems, 
      recipients 
    } = req.body;

    const transporter = createTransporter();

    const mailOptions = {
      from: process.env.EMAIL_USER || 'your-email@gmail.com',
      to: recipients.join(', '),
      subject: `Meeting Summary: ${meetingTitle}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333;">Meeting Summary</h2>
          
          <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h3 style="margin-top: 0; color: #2c3e50;">${meetingTitle}</h3>
            <p><strong>Date:</strong> ${new Date(meetingDate).toLocaleString()}</p>
          </div>
          
          <h3 style="color: #495057;">Summary</h3>
          <div style="background-color: #e9ecef; padding: 15px; border-radius: 6px; margin: 10px 0;">
            ${summary}
          </div>
          
          ${actionItems && actionItems.length > 0 ? `
            <h3 style="color: #495057;">Action Items</h3>
            <ul style="background-color: #e9ecef; padding: 15px; border-radius: 6px;">
              ${actionItems.map(item => `<li>${item}</li>`).join('')}
            </ul>
          ` : ''}
          
          <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
          <p style="color: #999; font-size: 12px;">
            This summary was generated by Zoom Clone App.
          </p>
        </div>
      `
    };

    await transporter.sendMail(mailOptions);

    res.json({ message: 'Meeting summary sent successfully' });
  } catch (error) {
    console.error('Email sending error:', error);
    res.status(500).json({ 
      message: 'Failed to send meeting summary', 
      error: error.message 
    });
  }
});

// Send channel notification
router.post('/channel-notification', auth, async (req, res) => {
  try {
    const { 
      channelName, 
      message, 
      senderName, 
      recipients 
    } = req.body;

    const transporter = createTransporter();

    const mailOptions = {
      from: process.env.EMAIL_USER || 'your-email@gmail.com',
      to: recipients.join(', '),
      subject: `New message in ${channelName}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333;">New Channel Message</h2>
          
          <p>Hello,</p>
          
          <p><strong>${senderName}</strong> sent a message in <strong>${channelName}</strong>:</p>
          
          <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #007bff;">
            <p style="margin: 0; font-style: italic;">"${message}"</p>
          </div>
          
          <p style="color: #666; font-size: 14px;">
            Check the channel for the full conversation.
          </p>
        </div>
      `
    };

    await transporter.sendMail(mailOptions);

    res.json({ message: 'Channel notification sent successfully' });
  } catch (error) {
    console.error('Email sending error:', error);
    res.status(500).json({ 
      message: 'Failed to send channel notification', 
      error: error.message 
    });
  }
});

module.exports = router;
