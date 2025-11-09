import { createTheme } from '@mui/material/styles';

// NebulaChat Dark Neon Theme
export const nebulaTheme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#667eea', // Neon purple
      light: '#9f7aea',
      dark: '#5a67d8',
    },
    secondary: {
      main: '#06b6d4', // Neon cyan
      light: '#22d3ee',
      dark: '#0891b2',
    },
    background: {
      default: '#0f0f1e', // Deep space black
      paper: '#1a1a2e', // Dark nebula
    },
    text: {
      primary: '#e2e8f0',
      secondary: '#94a3b8',
    },
    success: {
      main: '#10b981', // Neon green
    },
    error: {
      main: '#ef4444', // Neon red
    },
    warning: {
      main: '#f59e0b', // Neon orange
    },
    info: {
      main: '#06b6d4', // Neon cyan
    },
    // Sentiment-based colors
    sentiment: {
      positive: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', // Blue to purple
      negative: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)', // Pink to red
      lightPositive: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)', // Light blue
      lightNegative: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)', // Orange
      neutral: 'linear-gradient(135deg, #30cfd0 0%, #330867 100%)', // Teal to deep purple
    },
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h1: {
      fontWeight: 700,
      fontSize: '2.5rem',
      background: 'linear-gradient(90deg, #667eea 0%, #764ba2 100%)',
      WebkitBackgroundClip: 'text',
      WebkitTextFillColor: 'transparent',
    },
    h2: {
      fontWeight: 600,
      fontSize: '2rem',
    },
    h3: {
      fontWeight: 600,
      fontSize: '1.75rem',
    },
    button: {
      textTransform: 'none',
      fontWeight: 600,
    },
  },
  shape: {
    borderRadius: 12,
  },
  components: {
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: '8px',
          padding: '10px 20px',
          boxShadow: '0 0 15px rgba(102, 126, 234, 0.3)',
          transition: 'all 0.3s ease',
          '&:hover': {
            boxShadow: '0 0 25px rgba(102, 126, 234, 0.6)',
            transform: 'translateY(-2px)',
          },
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            '& fieldset': {
              borderColor: 'rgba(102, 126, 234, 0.3)',
            },
            '&:hover fieldset': {
              borderColor: 'rgba(102, 126, 234, 0.5)',
            },
            '&.Mui-focused fieldset': {
              borderColor: '#667eea',
              boxShadow: '0 0 10px rgba(102, 126, 234, 0.5)',
            },
          },
        },
      },
    },
    MuiAvatar: {
      styleOverrides: {
        root: {
          border: '2px solid #667eea',
          boxShadow: '0 0 15px rgba(102, 126, 234, 0.4)',
        },
      },
    },
  },
});

// Particle effect colors based on sentiment
export const getParticleColor = (sentimentTheme) => {
  const colors = {
    positive: ['#667eea', '#764ba2', '#9f7aea'],
    negative: ['#f093fb', '#f5576c', '#fa709a'],
    lightPositive: ['#4facfe', '#00f2fe', '#22d3ee'],
    lightNegative: ['#fa709a', '#fee140', '#f59e0b'],
    neutral: ['#30cfd0', '#330867', '#667eea'],
  };
  return colors[sentimentTheme] || colors.neutral;
};

// Get sentiment background
export const getSentimentBackground = (sentimentTheme, intensity = 0.5) => {
  const backgrounds = {
    positive: `linear-gradient(135deg, rgba(102, 126, 234, ${intensity}) 0%, rgba(118, 75, 162, ${intensity}) 100%)`,
    negative: `linear-gradient(135deg, rgba(240, 147, 251, ${intensity}) 0%, rgba(245, 87, 108, ${intensity}) 100%)`,
    lightPositive: `linear-gradient(135deg, rgba(79, 172, 254, ${intensity}) 0%, rgba(0, 242, 254, ${intensity}) 100%)`,
    lightNegative: `linear-gradient(135deg, rgba(250, 112, 154, ${intensity}) 0%, rgba(254, 225, 64, ${intensity}) 100%)`,
    neutral: `linear-gradient(135deg, rgba(48, 207, 208, ${intensity * 0.3}) 0%, rgba(51, 8, 103, ${intensity * 0.3}) 100%)`,
  };
  return backgrounds[sentimentTheme] || backgrounds.neutral;
};

export default nebulaTheme;

