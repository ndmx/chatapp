import React, { useState, useEffect, useRef } from 'react';
import {
  Box,
  Paper,
  Avatar,
  IconButton,
  Typography,
  TextField,
} from '@mui/material';
import {
  Send,
  EmojiEmotions,
  MoreVert,
  ArrowBack,
} from '@mui/icons-material';
import {
  collection,
  query,
  orderBy,
  onSnapshot,
  addDoc,
  serverTimestamp,
  doc,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { db } from '../../firebase';
import { useAuth } from '../../contexts/AuthContext';
import EmojiPicker from 'emoji-picker-react';

const ChatWindow = ({ chat, onBack }) => {
  const { currentUser, userProfile } = useAuth();
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(scrollToBottom, [messages]);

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
      const messagesList = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
      }));
      setMessages(messagesList);
    });

    return unsubscribe;
  }, [chat]);

  const sendMessage = async () => {
    if (!inputMessage.trim()) return;

    const messageData = {
      text: inputMessage.trim(),
      senderId: currentUser.uid,
      senderName: userProfile.displayName,
      timestamp: serverTimestamp(),
    };

    try {
      // Add message to subcollection
      const messagesRef = collection(
        db,
        chat.type === 'group' ? 'groups' : 'chats',
        chat.id,
        'messages'
      );
      await addDoc(messagesRef, messageData);

      // Update parent document with last message
      const chatRef = doc(
        db,
        chat.type === 'group' ? 'groups' : 'chats',
        chat.id
      );

      if (chat.isNew) {
        // Create new chat document
        await setDoc(chatRef, {
          participants: chat.participants,
          participantDetails: chat.participantDetails,
          lastMessage: {
            text: inputMessage.trim(),
            senderId: currentUser.uid,
            timestamp: serverTimestamp(),
          },
          updatedAt: serverTimestamp(),
        });
      } else {
        // Update existing chat
        await updateDoc(chatRef, {
          lastMessage: {
            text: inputMessage.trim(),
            senderId: currentUser.uid,
            timestamp: serverTimestamp(),
          },
          updatedAt: serverTimestamp(),
        });
      }

      setInputMessage('');
      setShowEmojiPicker(false);
    } catch (error) {
      console.error('Error sending message:', error);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const handleEmojiClick = (emojiData) => {
    setInputMessage(prev => prev + emojiData.emoji);
  };

  const getOtherUserInfo = () => {
    if (chat.type === 'group') {
      return { name: chat.name, photo: chat.photoURL };
    }
    const otherUserId = chat.participants.find(id => id !== currentUser?.uid);
    return chat.participantDetails?.[otherUserId] || {};
  };

  const otherUser = getOtherUserInfo();

  return (
    <Box sx={{ 
      height: ['100vh', '100dvh'],
      display: 'flex', 
      flexDirection: 'column',
      bgcolor: '#f5f7fa',
      position: 'relative'
    }}>
      {/* Header - Fixed at top */}
      <Paper
        elevation={1}
        sx={{
          p: 2,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderRadius: 0,
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          color: 'white',
          flexShrink: 0,
          zIndex: 10
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          {/* Back button - visible on mobile */}
          <IconButton 
            onClick={onBack}
            sx={{ 
              display: { xs: 'flex', md: 'none' },
              color: 'white'
            }}
          >
            <ArrowBack />
          </IconButton>
          <Avatar src={otherUser.photo} alt={otherUser.name}>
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
        <IconButton sx={{ color: 'white' }}>
          <MoreVert />
        </IconButton>
      </Paper>

      {/* Messages - Scrollable area */}
      <Box
        sx={{
          flex: 1,
          overflow: 'auto',
          overflowX: 'hidden',
          p: { xs: 1, md: 2 },
          pb: { xs: 2, md: 2 },
          backgroundColor: '#f5f7fa',
          backgroundImage: 'url("data:image/svg+xml,%3Csvg width="60" height="60" viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg"%3E%3Cg fill="none" fill-rule="evenodd"%3E%3Cg fill="%239C92AC" fill-opacity="0.05"%3E%3Cpath d="M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z"/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")',
          WebkitOverflowScrolling: 'touch'
        }}
      >
        {messages.map((message) => {
          const isOwnMessage = message.senderId === currentUser?.uid;
          return (
            <Box
              key={message.id}
              sx={{
                display: 'flex',
                justifyContent: isOwnMessage ? 'flex-end' : 'flex-start',
                mb: 2,
              }}
            >
              <Paper
                elevation={1}
                sx={{
                  p: 1.5,
                  maxWidth: '70%',
                  backgroundColor: isOwnMessage ? '#667eea' : 'white',
                  color: isOwnMessage ? 'white' : 'text.primary',
                  borderRadius: 2,
                  borderTopRightRadius: isOwnMessage ? 0 : 16,
                  borderTopLeftRadius: isOwnMessage ? 16 : 0,
                }}
              >
                {chat.type === 'group' && !isOwnMessage && (
                  <Typography variant="caption" fontWeight="600" display="block" sx={{ mb: 0.5 }}>
                    {message.senderName}
                  </Typography>
                )}
                <Typography variant="body1">{message.text}</Typography>
                <Typography
                  variant="caption"
                  sx={{
                    opacity: 0.7,
                    display: 'block',
                    mt: 0.5,
                    textAlign: 'right',
                  }}
                >
                  {message.timestamp?.toDate?.().toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </Typography>
              </Paper>
            </Box>
          );
        })}
        <div ref={messagesEndRef} />
      </Box>

      {/* Input - Fixed at bottom on mobile */}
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
          bgcolor: 'white'
        }}
      >
        {showEmojiPicker && (
          <Box sx={{ 
            mb: 1,
            maxHeight: '250px',
            overflow: 'hidden'
          }}>
            <EmojiPicker 
              onEmojiClick={handleEmojiClick} 
              width="100%"
              height="250px"
            />
          </Box>
        )}
        <Box sx={{ 
          display: 'flex', 
          gap: { xs: 0.5, md: 1 }, 
          alignItems: 'flex-end'
        }}>
          <IconButton 
            onClick={() => setShowEmojiPicker(!showEmojiPicker)}
            size="small"
            sx={{ mb: 0.5 }}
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
                fontSize: { xs: '14px', md: '16px' }
              }
            }}
          />
          <IconButton 
            color="primary" 
            onClick={sendMessage} 
            disabled={!inputMessage.trim()}
            size="medium"
            sx={{ 
              mb: 0.5,
              bgcolor: inputMessage.trim() ? 'primary.main' : 'transparent',
              color: inputMessage.trim() ? 'white' : 'inherit',
              '&:hover': {
                bgcolor: inputMessage.trim() ? 'primary.dark' : 'transparent'
              }
            }}
          >
            <Send />
          </IconButton>
        </Box>
      </Paper>
    </Box>
  );
};

export default ChatWindow;

