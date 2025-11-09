import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Typography,
  Box,
  Chip,
  LinearProgress,
} from '@mui/material';
import { motion, AnimatePresence } from 'framer-motion';
import { EmojiEvents, Stars } from '@mui/icons-material';
import axios from 'axios';

const WORD_PUZZLES = [
  { word: 'NEBULA', hint: 'A cloud of gas and dust in space', points: 50 },
  { word: 'QUANTUM', hint: 'The smallest discrete unit of a phenomenon', points: 60 },
  { word: 'GALAXY', hint: 'A system of millions of stars', points: 40 },
  { word: 'COSMIC', hint: 'Relating to the universe', points: 50 },
  { word: 'STELLAR', hint: 'Relating to stars', points: 50 },
  { word: 'PHOTON', hint: 'A particle of light', points: 60 },
  { word: 'ORBIT', hint: 'The path of a celestial body', points: 40 },
];

const WordPuzzle = ({ open, onClose, userId }) => {
  const [currentPuzzle, setCurrentPuzzle] = useState(null);
  const [userGuess, setUserGuess] = useState('');
  const [revealedLetters, setRevealedLetters] = useState([]);
  const [attempts, setAttempts] = useState(0);
  const [won, setWon] = useState(false);
  const [loading, setLoading] = useState(false);
  const [timeLeft, setTimeLeft] = useState(60);

  useEffect(() => {
    if (open && !currentPuzzle) {
      const randomPuzzle = WORD_PUZZLES[Math.floor(Math.random() * WORD_PUZZLES.length)];
      setCurrentPuzzle(randomPuzzle);
      setRevealedLetters([]);
      setAttempts(0);
      setWon(false);
      setTimeLeft(60);
    }
  }, [open, currentPuzzle]);

  useEffect(() => {
    if (open && timeLeft > 0 && !won) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    }
    if (timeLeft === 0 && !won) {
      handleGameOver(false);
    }
  }, [open, timeLeft, won]);

  const handleGuess = () => {
    if (!currentPuzzle || !userGuess.trim()) return;

    const guess = userGuess.toUpperCase();
    setAttempts(attempts + 1);

    if (guess === currentPuzzle.word) {
      setWon(true);
      awardPoints();
    } else {
      // Reveal one letter as a hint after wrong guess
      const unrevealedIndexes = currentPuzzle.word
        .split('')
        .map((_, i) => i)
        .filter(i => !revealedLetters.includes(i));
      
      if (unrevealedIndexes.length > 0) {
        const randomIndex = unrevealedIndexes[Math.floor(Math.random() * unrevealedIndexes.length)];
        setRevealedLetters([...revealedLetters, randomIndex]);
      }

      if (attempts >= 5) {
        handleGameOver(false);
      }
    }

    setUserGuess('');
  };

  const awardPoints = async () => {
    if (!userId || !currentPuzzle) return;

    setLoading(true);
    try {
      // Calculate points based on attempts and time
      const timeBonus = Math.floor(timeLeft / 10) * 5;
      const attemptPenalty = attempts * 5;
      const finalPoints = Math.max(currentPuzzle.points - attemptPenalty + timeBonus, 10);

      await axios.post('http://localhost:9000/award-points', {
        userId,
        points: finalPoints,
        reason: `Word Puzzle: ${currentPuzzle.word}`,
      });
    } catch (error) {
      console.error('Failed to award points:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleGameOver = (isWin) => {
    setTimeout(() => {
      setCurrentPuzzle(null);
      onClose();
    }, 3000);
  };

  const handleClose = () => {
    setCurrentPuzzle(null);
    setUserGuess('');
    setRevealedLetters([]);
    setAttempts(0);
    setWon(false);
    setTimeLeft(60);
    onClose();
  };

  if (!currentPuzzle) return null;

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: {
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          color: 'white',
          borderRadius: '20px',
          boxShadow: '0 0 50px rgba(102, 126, 234, 0.6)',
        },
      }}
    >
      <DialogTitle sx={{ textAlign: 'center', fontSize: '2rem', fontWeight: 700 }}>
        <Stars sx={{ mr: 1, color: '#ffd700' }} />
        Nebula Word Puzzle
        <Stars sx={{ ml: 1, color: '#ffd700' }} />
      </DialogTitle>

      <DialogContent>
        <Box sx={{ mb: 2 }}>
          <LinearProgress
            variant="determinate"
            value={(timeLeft / 60) * 100}
            sx={{
              height: 10,
              borderRadius: 5,
              backgroundColor: 'rgba(255,255,255,0.2)',
              '& .MuiLinearProgress-bar': {
                backgroundColor: timeLeft > 20 ? '#10b981' : '#ef4444',
              },
            }}
          />
          <Typography variant="caption" sx={{ textAlign: 'center', display: 'block', mt: 1 }}>
            Time: {timeLeft}s | Attempts: {attempts}/6
          </Typography>
        </Box>

        <Typography variant="h6" sx={{ mb: 2, textAlign: 'center', fontStyle: 'italic' }}>
          💡 {currentPuzzle.hint}
        </Typography>

        <Box sx={{ display: 'flex', justifyContent: 'center', gap: 1, mb: 3 }}>
          {currentPuzzle.word.split('').map((letter, index) => (
            <motion.div
              key={index}
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Chip
                label={revealedLetters.includes(index) ? letter : '?'}
                sx={{
                  width: 50,
                  height: 50,
                  fontSize: '1.5rem',
                  fontWeight: 700,
                  backgroundColor: revealedLetters.includes(index)
                    ? 'rgba(16, 185, 129, 0.3)'
                    : 'rgba(255,255,255,0.2)',
                  color: 'white',
                  border: '2px solid rgba(255,255,255,0.5)',
                }}
              />
            </motion.div>
          ))}
        </Box>

        <AnimatePresence>
          {won ? (
            <motion.div
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
            >
              <Box sx={{ textAlign: 'center', py: 3 }}>
                <EmojiEvents sx={{ fontSize: 80, color: '#ffd700', mb: 2 }} />
                <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
                  🎉 Victory! 🎉
                </Typography>
                <Typography variant="h6">
                  +{currentPuzzle.points} Nebula Points!
                </Typography>
              </Box>
            </motion.div>
          ) : timeLeft === 0 ? (
            <motion.div
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
            >
              <Typography variant="h5" sx={{ textAlign: 'center', color: '#fca5a5' }}>
                Time's Up! The word was: {currentPuzzle.word}
              </Typography>
            </motion.div>
          ) : (
            <Box sx={{ display: 'flex', gap: 2 }}>
              <TextField
                fullWidth
                value={userGuess}
                onChange={(e) => setUserGuess(e.target.value.toUpperCase())}
                onKeyPress={(e) => e.key === 'Enter' && handleGuess()}
                placeholder="Enter your guess..."
                variant="outlined"
                disabled={loading}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    color: 'white',
                    '& fieldset': { borderColor: 'rgba(255,255,255,0.5)' },
                    '&:hover fieldset': { borderColor: 'white' },
                    '&.Mui-focused fieldset': { borderColor: 'white' },
                  },
                }}
              />
              <Button
                variant="contained"
                onClick={handleGuess}
                disabled={!userGuess.trim() || loading}
                sx={{
                  backgroundColor: 'white',
                  color: '#667eea',
                  '&:hover': {
                    backgroundColor: '#f0f0f0',
                    transform: 'scale(1.05)',
                  },
                  fontWeight: 700,
                  px: 4,
                }}
              >
                Guess
              </Button>
            </Box>
          )}
        </AnimatePresence>
      </DialogContent>

      <DialogActions sx={{ justifyContent: 'center', pb: 3 }}>
        <Button
          onClick={handleClose}
          sx={{
            color: 'white',
            borderColor: 'white',
            '&:hover': {
              borderColor: 'white',
              backgroundColor: 'rgba(255,255,255,0.1)',
            },
          }}
          variant="outlined"
        >
          {won || timeLeft === 0 ? 'Close' : 'Give Up'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default WordPuzzle;

