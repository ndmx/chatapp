import React from 'react';
import { Box, Typography, Paper } from '@mui/material';
import { ChatBubbleOutline } from '@mui/icons-material';

const Welcome = () => {
  return (
    <Box
      sx={{
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #667eea22 0%, #764ba222 100%)',
      }}
    >
      <Paper
        elevation={0}
        sx={{
          p: 6,
          textAlign: 'center',
          backgroundColor: 'transparent',
        }}
      >
        <ChatBubbleOutline
          sx={{
            fontSize: 120,
            color: '#667eea',
            opacity: 0.3,
            mb: 3,
          }}
        />
        <Typography
          variant="h4"
          fontWeight="600"
          color="text.secondary"
          gutterBottom
        >
          Welcome to ChatApp
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mt: 2, maxWidth: 400, mx: 'auto' }}>
          Select a conversation from the sidebar to start messaging, or start a new chat with someone from your contacts.
        </Typography>
      </Paper>
    </Box>
  );
};

export default Welcome;

