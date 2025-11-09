import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Box,
  Paper,
  Avatar,
  IconButton,
  Typography,
  TextField,
  Badge,
  Tooltip,
  Chip,
} from '@mui/material';
import {
  Send,
  EmojiEmotions,
  MoreVert,
  ArrowBack,
  SportsEsports,
  Stars,
} from '@mui/icons-material';
import {
  collection,
  query,
  orderBy,
  onSnapshot,
  addDoc,
  serverTimestamp,
  doc,
  getDoc,
  setDoc,
} from 'firebase/firestore';
import { db } from '../../firebase';
import { useAuth } from '../../contexts/AuthContext';
import EmojiPicker from 'emoji-picker-react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import WordPuzzle from '../Games/WordPuzzle';
import ParticleEffect from '../Effects/ParticleEffect';
import { getSentimentBackground, getParticleColor } from '../../theme/nebulaTheme';

const NebulaChatWindow = ({ chat, onBack }) => {
  const { currentUser, userProfile } = useAuth();
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [sentimentTheme, setSentimentTheme] = useState('neutral');
  const [sentimentIntensity, setSentimentIntensity] = useState(0.3);
  const [nebulaPoints, setNebulaPoints] = useState(0);
  const [showGame, setShowGame] = useState(false);
  const messagesEndRef = useRef(null);
  const [messageSentiments, setMessageSentiments] = useState({});

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(scrollToBottom, [messages]);

  // Load user's Nebula Points
  useEffect(() => {
    if (!currentUser) return;

    const loadPoints = async () => {
      const userDoc = await getDoc(doc(db, 'users', currentUser.uid));
      if (userDoc.exists()) {
        setNebulaPoints(userDoc.data().nebulaPoints || 0);
      }
    };

    loadPoints();
    const interval = setInterval(loadPoints, 5000); // Refresh every 5s
    return () => clearInterval(interval);
  }, [currentUser]);

  // Listen to messages
  useEffect(() => {
    if (!chat) return;

    const messagesRef = collection(
      db,
      chat.type === 'group' ? 'groups' : 'chats',
      chat.id,
      'messages'
    );

    const q = query(messagesRef, orderBy('timestamp', 'asc'));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const loadedMessages = [];
      snapshot.forEach((doc) => {
        loadedMessages.push({
          id: doc.id,
          ...doc.data(),
        });
      });
      setMessages(loadedMessages);

      // Analyze sentiment of recent messages
      if (loadedMessages.length > 0) {
        const recentMessages = loadedMessages.slice(-5);
        const combinedText = recentMessages.map(m => m.text).join(' ');
        analyzeSentiment(combinedText);
      }
    });

    return () => unsubscribe();
  }, [chat]);

  // Analyze sentiment for overall chat mood
  const analyzeSentiment = useCallback(async (text) => {
    try {
      const response = await axios.post('http://localhost:9000/analyze-sentiment', { text });
      setSentimentTheme(response.data.theme);
      setSentimentIntensity(response.data.intensity);
    } catch (error) {
      console.error('Sentiment analysis failed:', error);
    }
  }, []);

  // Analyze sentiment for individual message
  const analyzeMessageSentiment = useCallback(async (messageId, text) => {
    try {
      const response = await axios.post('http://localhost:9000/analyze-sentiment', { text });
      setMessageSentiments(prev => ({
        ...prev,
        [messageId]: response.data.theme
      }));
    } catch (error) {
      console.error('Message sentiment analysis failed:', error);
    }
  }, []);

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!inputMessage.trim() || !chat) return;

    try {
      const messagesRef = collection(
        db,
        chat.type === 'group' ? 'groups' : 'chats',
        chat.id,
        'messages'
      );

      const newMessage = {
        text: inputMessage,
        senderId: currentUser.uid,
        senderName: userProfile?.displayName || 'Anonymous',
        senderPhoto: userProfile?.photoURL || '',
        timestamp: serverTimestamp(),
        createdAt: new Date().toISOString(),
      };

      const docRef = await addDoc(messagesRef, newMessage);
      
      // Analyze sentiment of this message
      analyzeMessageSentiment(docRef.id, inputMessage);

      // Update last message in chat/group document
      const chatRef = doc(
        db,
        chat.type === 'group' ? 'groups' : 'chats',
        chat.id
      );

      await setDoc(
        chatRef,
        {
          lastMessage: inputMessage,
          lastMessageTime: serverTimestamp(),
          lastMessageSender: currentUser.uid,
        },
        { merge: true }
      );

      setInputMessage('');
      setShowEmojiPicker(false);
    } catch (error) {
      console.error('Failed to send message:', error);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage(e);
    }
  };

  const handleEmojiClick = (emojiObject) => {
    setInputMessage(inputMessage + emojiObject.emoji);
  };

  const getOtherUserInfo = () => {
    if (chat.type === 'group') {
      return {
        name: chat.name || 'Group Chat',
        photo: chat.photoURL || '',
      };
    }

    const otherUserId = chat.participants?.find((id) => id !== currentUser?.uid);
    return chat.participantDetails?.[otherUserId] || {};
  };

  const otherUser = getOtherUserInfo();

  // Get message bubble gradient based on sentiment
  const getMessageGradient = (messageId, isOwn) => {
    const sentiment = messageSentiments[messageId];
    if (!sentiment) return isOwn ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' : 'linear-gradient(135deg, #30cfd0 0%, #330867 100%)';
    
    const gradients = {
      positive: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      negative: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
      lightPositive: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
      lightNegative: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
      neutral: 'linear-gradient(135deg, #30cfd0 0%, #330867 100%)',
    };
    return gradients[sentiment] || gradients.neutral;
  };

  return (
    <Box
      sx={{
        height: ['100vh', '100dvh'],
        display: 'flex',
        flexDirection: 'column',
        bgcolor: '#0f0f1e',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Particle Background */}
      <ParticleEffect
        color={getParticleColor(sentimentTheme)[0]}
        intensity={sentimentIntensity}
        count={30}
      />

      {/* Sentiment-based background overlay */}
      <Box
        sx={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: getSentimentBackground(sentimentTheme, sentimentIntensity * 0.15),
          pointerEvents: 'none',
          zIndex: 0,
          transition: 'background 2s ease',
        }}
      />

      {/* Header */}
      <Paper
        elevation={3}
        sx={{
          p: 2,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderRadius: 0,
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          color: 'white',
          flexShrink: 0,
          zIndex: 10,
          boxShadow: '0 0 30px rgba(102, 126, 234, 0.6)',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <IconButton
            onClick={onBack}
            sx={{
              display: { xs: 'flex', md: 'none' },
              color: 'white',
            }}
          >
            <ArrowBack />
          </IconButton>
          <Avatar
            src={otherUser.photo}
            alt={otherUser.name}
            sx={{
              border: '2px solid white',
              boxShadow: '0 0 15px rgba(255,255,255,0.5)',
            }}
          >
            {otherUser.name?.[0]}
          </Avatar>
          <Box>
            <Typography variant="subtitle1" fontWeight="600">
              {otherUser.name}
            </Typography>
            {chat.type === 'group' && (
              <Typography variant="caption" sx={{ opacity: 0.9 }}>
                {chat.members?.length} members
              </Typography>
            )}
          </Box>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Tooltip title="Your Nebula Points">
            <Chip
              icon={<Stars sx={{ color: '#ffd700' }} />}
              label={nebulaPoints}
              sx={{
                backgroundColor: 'rgba(255,255,255,0.2)',
                color: 'white',
                fontWeight: 700,
                border: '2px solid rgba(255,255,255,0.3)',
              }}
            />
          </Tooltip>
          <Tooltip title="Play Mini-Game">
            <IconButton onClick={() => setShowGame(true)} sx={{ color: 'white' }}>
              <Badge badgeContent="🎮" color="success">
                <SportsEsports />
              </Badge>
            </IconButton>
          </Tooltip>
          <IconButton sx={{ color: 'white' }}>
            <MoreVert />
          </IconButton>
        </Box>
      </Paper>

      {/* Messages */}
      <Box
        sx={{
          flex: 1,
          overflow: 'auto',
          overflowX: 'hidden',
          p: { xs: 1, md: 2 },
          pb: { xs: 2, md: 2 },
          WebkitOverflowScrolling: 'touch',
          zIndex: 1,
          position: 'relative',
        }}
      >
        <AnimatePresence>
          {messages.map((message, index) => {
            const isOwnMessage = message.senderId === currentUser?.uid;
            return (
              <motion.div
                key={message.id}
                initial={{ opacity: 0, y: 20, scale: 0.8 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{
                  duration: 0.3,
                  delay: index * 0.02,
                  type: 'spring',
                  stiffness: 200,
                }}
              >
                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: isOwnMessage ? 'flex-end' : 'flex-start',
                    mb: 2,
                    gap: 1,
                  }}
                >
                  {!isOwnMessage && (
                    <Avatar
                      src={message.senderPhoto}
                      alt={message.senderName}
                      sx={{ width: 32, height: 32 }}
                    >
                      {message.senderName?.[0]}
                    </Avatar>
                  )}
                  <motion.div
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <Paper
                      elevation={3}
                      sx={{
                        p: 1.5,
                        maxWidth: { xs: '70vw', md: '400px' },
                        background: getMessageGradient(message.id, isOwnMessage),
                        color: 'white',
                        borderRadius: '15px',
                        boxShadow: '0 4px 20px rgba(102, 126, 234, 0.4)',
                        position: 'relative',
                        overflow: 'hidden',
                        '&::before': {
                          content: '""',
                          position: 'absolute',
                          top: 0,
                          left: 0,
                          right: 0,
                          bottom: 0,
                          background: 'rgba(255,255,255,0.1)',
                          opacity: 0,
                          transition: 'opacity 0.3s',
                        },
                        '&:hover::before': {
                          opacity: 1,
                        },
                      }}
                    >
                      {!isOwnMessage && chat.type === 'group' && (
                        <Typography
                          variant="caption"
                          sx={{
                            fontWeight: 600,
                            display: 'block',
                            mb: 0.5,
                            color: '#ffd700',
                          }}
                        >
                          {message.senderName}
                        </Typography>
                      )}
                      <Typography variant="body1" sx={{ wordBreak: 'break-word' }}>
                        {message.text}
                      </Typography>
                      <Typography
                        variant="caption"
                        sx={{
                          display: 'block',
                          mt: 0.5,
                          opacity: 0.7,
                          fontSize: '0.7rem',
                        }}
                      >
                        {message.timestamp?.toDate?.()?.toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        }) || 'Sending...'}
                      </Typography>
                    </Paper>
                  </motion.div>
                </Box>
              </motion.div>
            );
          })}
        </AnimatePresence>
        <div ref={messagesEndRef} />
      </Box>

      {/* Input */}
      <Paper
        elevation={3}
        sx={{
          p: { xs: 1.5, md: 2 },
          borderRadius: 0,
          flexShrink: 0,
          position: 'sticky',
          bottom: 0,
          left: 0,
          right: 0,
          zIndex: 10,
          bgcolor: '#1a1a2e',
          borderTop: '2px solid rgba(102, 126, 234, 0.3)',
        }}
      >
        {showEmojiPicker && (
          <Box
            sx={{
              mb: 1,
              maxHeight: '250px',
              overflow: 'hidden',
            }}
          >
            <EmojiPicker onEmojiClick={handleEmojiClick} width="100%" height="250px" />
          </Box>
        )}
        <Box
          sx={{
            display: 'flex',
            gap: { xs: 0.5, md: 1 },
            alignItems: 'flex-end',
          }}
        >
          <IconButton
            onClick={() => setShowEmojiPicker(!showEmojiPicker)}
            size="small"
            sx={{
              mb: 0.5,
              color: '#667eea',
              '&:hover': {
                color: '#9f7aea',
                transform: 'scale(1.1)',
              },
            }}
          >
            <EmojiEmotions />
          </IconButton>
          <TextField
            fullWidth
            multiline
            maxRows={4}
            placeholder="Type a message..."
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            variant="outlined"
            size="small"
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: '20px',
                fontSize: { xs: '14px', md: '16px' },
                backgroundColor: 'rgba(102, 126, 234, 0.05)',
                color: '#e2e8f0',
                '& fieldset': {
                  borderColor: 'rgba(102, 126, 234, 0.3)',
                },
                '&:hover fieldset': {
                  borderColor: 'rgba(102, 126, 234, 0.5)',
                },
                '&.Mui-focused fieldset': {
                  borderColor: '#667eea',
                  boxShadow: '0 0 15px rgba(102, 126, 234, 0.4)',
                },
              },
            }}
          />
          <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
            <IconButton
              color="primary"
              onClick={sendMessage}
              disabled={!inputMessage.trim()}
              size="medium"
              sx={{
                mb: 0.5,
                bgcolor: inputMessage.trim() ? '#667eea' : 'rgba(102, 126, 234, 0.2)',
                color: inputMessage.trim() ? 'white' : '#667eea',
                boxShadow: inputMessage.trim() ? '0 0 20px rgba(102, 126, 234, 0.6)' : 'none',
                '&:hover': {
                  bgcolor: inputMessage.trim() ? '#5a67d8' : 'rgba(102, 126, 234, 0.3)',
                  boxShadow: inputMessage.trim() ? '0 0 30px rgba(102, 126, 234, 0.8)' : 'none',
                },
                '&:disabled': {
                  bgcolor: 'rgba(102, 126, 234, 0.1)',
                  color: 'rgba(102, 126, 234, 0.3)',
                },
              }}
            >
              <Send />
            </IconButton>
          </motion.div>
        </Box>
      </Paper>

      {/* Word Puzzle Game Modal */}
      <WordPuzzle open={showGame} onClose={() => setShowGame(false)} userId={currentUser?.uid} />
    </Box>
  );
};

export default NebulaChatWindow;

