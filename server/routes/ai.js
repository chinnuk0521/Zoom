const express = require('express');
const OpenAI = require('openai');
const auth = require('../middleware/auth');

const router = express.Router();

// Initialize OpenAI
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || 'your-openai-api-key'
});

// Get AI suggestions for meeting
router.post('/meeting-suggestions', auth, async (req, res) => {
  try {
    const { meetingTitle, participants, duration, context } = req.body;

    const prompt = `Based on the following meeting details, provide helpful suggestions:
    - Meeting Title: ${meetingTitle}
    - Number of Participants: ${participants}
    - Duration: ${duration} minutes
    - Context: ${context || 'General meeting'}
    
    Please provide:
    1. Agenda suggestions
    2. Best practices for this type of meeting
    3. Recommended tools or features to use
    4. Tips for better engagement
    5. Follow-up action items template
    
    Format as a JSON object with these keys: agenda, bestPractices, recommendedTools, engagementTips, followUpTemplate`;

    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        {
          role: "system",
          content: "You are an AI assistant that helps optimize video meetings. Provide practical, actionable suggestions in JSON format."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      max_tokens: 1000,
      temperature: 0.7
    });

    const suggestions = JSON.parse(completion.choices[0].message.content);

    res.json({
      message: 'AI suggestions generated successfully',
      suggestions
    });
  } catch (error) {
    console.error('OpenAI API Error:', error);
    res.status(500).json({ 
      message: 'Failed to generate AI suggestions', 
      error: error.message 
    });
  }
});

// Get AI chat suggestions during meeting
router.post('/chat-suggestions', auth, async (req, res) => {
  try {
    const { message, context, meetingType } = req.body;

    const prompt = `Based on this chat message in a ${meetingType || 'video meeting'} context:
    "${message}"
    
    Context: ${context || 'General discussion'}
    
    Provide helpful suggestions for:
    1. How to respond professionally
    2. Questions to ask to keep the conversation flowing
    3. Action items that might arise
    4. Related topics to discuss
    
    Format as JSON with keys: responseSuggestions, questions, actionItems, relatedTopics`;

    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        {
          role: "system",
          content: "You are an AI assistant that helps improve meeting communication. Provide helpful suggestions for chat messages in JSON format."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      max_tokens: 500,
      temperature: 0.7
    });

    const suggestions = JSON.parse(completion.choices[0].message.content);

    res.json({
      message: 'Chat suggestions generated successfully',
      suggestions
    });
  } catch (error) {
    console.error('OpenAI API Error:', error);
    res.status(500).json({ 
      message: 'Failed to generate chat suggestions', 
      error: error.message 
    });
  }
});

// Get AI meeting summary
router.post('/meeting-summary', auth, async (req, res) => {
  try {
    const { chatMessages, meetingTitle, duration } = req.body;

    const messagesText = chatMessages
      .map(msg => `${msg.user.username}: ${msg.message}`)
      .join('\n');

    const prompt = `Create a comprehensive meeting summary based on this ${duration}-minute meeting titled "${meetingTitle}":
    
    Chat Messages:
    ${messagesText}
    
    Please provide:
    1. Key discussion points
    2. Decisions made
    3. Action items with assignees
    4. Next steps
    5. Important notes
    
    Format as JSON with keys: keyPoints, decisions, actionItems, nextSteps, notes`;

    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        {
          role: "system",
          content: "You are an AI assistant that creates professional meeting summaries. Extract key information and format as JSON."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      max_tokens: 1000,
      temperature: 0.3
    });

    const summary = JSON.parse(completion.choices[0].message.content);

    res.json({
      message: 'Meeting summary generated successfully',
      summary
    });
  } catch (error) {
    console.error('OpenAI API Error:', error);
    res.status(500).json({ 
      message: 'Failed to generate meeting summary', 
      error: error.message 
    });
  }
});

// Get AI transcription enhancement
router.post('/transcription-enhance', auth, async (req, res) => {
  try {
    const { transcription, language = 'en' } = req.body;

    const prompt = `Please enhance and correct this meeting transcription. Make it more readable while preserving the original meaning:
    
    Transcription:
    ${transcription}
    
    Please:
    1. Fix grammar and punctuation
    2. Add proper capitalization
    3. Break into logical paragraphs
    4. Identify speakers when possible
    5. Highlight action items
    
    Return the enhanced transcription as plain text.`;

    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        {
          role: "system",
          content: "You are an AI assistant that enhances meeting transcriptions. Make them more readable and professional."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      max_tokens: 2000,
      temperature: 0.3
    });

    const enhancedTranscription = completion.choices[0].message.content;

    res.json({
      message: 'Transcription enhanced successfully',
      enhancedTranscription
    });
  } catch (error) {
    console.error('OpenAI API Error:', error);
    res.status(500).json({ 
      message: 'Failed to enhance transcription', 
      error: error.message 
    });
  }
});

// Get AI meeting insights
router.post('/meeting-insights', auth, async (req, res) => {
  try {
    const { meetingData, participants } = req.body;

    const prompt = `Analyze this meeting data and provide insights:
    
    Meeting Data: ${JSON.stringify(meetingData)}
    Participants: ${participants}
    
    Provide insights on:
    1. Meeting effectiveness
    2. Participation levels
    3. Communication patterns
    4. Areas for improvement
    5. Recommendations for future meetings
    
    Format as JSON with keys: effectiveness, participation, communication, improvements, recommendations`;

    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        {
          role: "system",
          content: "You are an AI assistant that analyzes meeting data to provide insights and recommendations for better meetings."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      max_tokens: 800,
      temperature: 0.5
    });

    const insights = JSON.parse(completion.choices[0].message.content);

    res.json({
      message: 'Meeting insights generated successfully',
      insights
    });
  } catch (error) {
    console.error('OpenAI API Error:', error);
    res.status(500).json({ 
      message: 'Failed to generate meeting insights', 
      error: error.message 
    });
  }
});

module.exports = router;
