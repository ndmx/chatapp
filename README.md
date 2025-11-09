# ChatApp

A modern real-time chat application built with React 19, Firebase, and Material-UI v6. Features direct messaging, group chats, sentiment analysis, and gamification elements.

## Features

- Real-time messaging with Firebase Firestore
- User authentication (email/password)
- Direct messaging (1-on-1 chats)
- Group chats with member management
- Sentiment analysis on messages (mood-based themes)
- Nebula Points system with mini-games
- Particle effects and animations
- Modern Material-UI v6 interface
- Mobile-responsive design
- Offline support

## Tech Stack

### Frontend
- React 19.0.0
- Material-UI (MUI) v6.3.0
- Firebase SDK 11.2.0
- Framer Motion 12.23.24
- Emoji Picker React 4.15.0
- React Router v6.30.1

### Backend
- Express 4.21.2
- Firebase Admin SDK 13.0.2
- Sentiment Analysis (sentiment 5.0.2)
- CORS 2.8.5

## Project Structure

```
chatapp/
├── chatapp-frontend/          # React frontend application
│   ├── public/                # Static assets
│   ├── src/
│   │   ├── components/        # React components
│   │   │   ├── Auth/          # Login, Register, ProtectedRoute
│   │   │   ├── Chat/          # ChatWindow, NebulaChatWindow
│   │   │   ├── Effects/       # ParticleEffect
│   │   │   ├── Games/         # WordPuzzle game
│   │   │   ├── Group/         # CreateGroup
│   │   │   ├── Layout/        # Sidebar
│   │   │   └── User/          # UserList
│   │   ├── contexts/          # AuthContext
│   │   ├── theme/             # nebulaTheme
│   │   └── firebase.js        # Firebase config
│   └── package.json
│
├── chatapp-backend/           # Express backend API
│   ├── server.js              # Main server file
│   └── package.json
│
└── README.md                  # This file
```

## Prerequisites

- Node.js v18 or higher
- Firebase account (free tier available)
- npm or yarn

## Setup Instructions

### 1. Firebase Setup

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Create a new project named `chatapp`
3. Enable **Firestore Database** (start in test mode)
4. Enable **Authentication** → Email/Password sign-in method
5. Get your Firebase configuration:
   - Go to Project Settings → General
   - Scroll to "Your apps" → Add web app
   - Copy the config object

### 2. Backend Setup

1. Navigate to backend directory:
   ```bash
   cd chatapp-backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create `.env` file:
   ```bash
   # Firebase Admin SDK Configuration
   FIREBASE_PROJECT_ID=your-project-id
   FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@your-project.iam.gserviceaccount.com
   FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYour\nPrivate\nKey\nHere\n-----END PRIVATE KEY-----\n"
   
   # Server Configuration
   PORT=9000
   ```

   To get the Firebase Admin credentials:
   - Go to Project Settings → Service Accounts
   - Click "Generate new private key"
   - Copy the values from the downloaded JSON file to your `.env`

4. Start the backend:
   ```bash
   npm start
   ```
   Server runs on `http://localhost:9000`

### 3. Frontend Setup

1. Navigate to frontend directory:
   ```bash
   cd chatapp-frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create `.env` file:
   ```bash
   REACT_APP_FIREBASE_API_KEY=your-api-key
   REACT_APP_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
   REACT_APP_FIREBASE_PROJECT_ID=your-project-id
   REACT_APP_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
   REACT_APP_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
   REACT_APP_FIREBASE_APP_ID=your-app-id
   ```

4. Start the frontend:
   ```bash
   npm start
   ```
   App opens at `http://localhost:3000`

## Firestore Security Rules

Update your Firestore security rules for production:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users collection
    match /users/{userId} {
      allow read: if request.auth != null;
      allow write: if request.auth.uid == userId;
    }
    
    // Chats collection (direct messages)
    match /chats/{chatId} {
      allow read, write: if request.auth != null && 
                          request.auth.uid in resource.data.participants;
      
      match /messages/{messageId} {
        allow read, create: if request.auth != null &&
                            request.auth.uid in get(/databases/$(database)/documents/chats/$(chatId)).data.participants;
      }
    }
    
    // Groups collection
    match /groups/{groupId} {
      allow read, write: if request.auth != null && 
                          request.auth.uid in resource.data.members;
      
      match /messages/{messageId} {
        allow read, create: if request.auth != null &&
                            request.auth.uid in get(/databases/$(database)/documents/groups/$(groupId)).data.members;
      }
    }
  }
}
```

## Usage

### Creating an Account
1. Open `http://localhost:3000`
2. Click "Sign Up"
3. Enter your name, email, and password
4. Submit to create your account

### Starting a Chat
1. Log in to your account
2. Go to the "Contacts" tab
3. Click on a user to start a direct message
4. Type your message and press Enter or click Send

### Creating a Group
1. Go to the "Groups" tab
2. Click the "+" icon
3. Enter a group name
4. Select members to add
5. Click "Create Group"

### Playing Mini-Games
1. Open any chat
2. Click the game controller icon in the header
3. Solve word puzzles to earn Nebula Points
4. Points are displayed in the gold chip in the header

## API Endpoints

### Backend (Port 9000)

- `GET /` - Health check
- `GET /messages/sync` - Fetch all messages
- `POST /messages/new` - Create a new message
- `DELETE /messages/:id` - Delete a message
- `POST /analyze-sentiment` - Analyze message sentiment
- `POST /award-points` - Award Nebula Points to a user

## Features Overview

### Sentiment Analysis
Messages are analyzed for emotional tone, and the chat background changes color based on the sentiment:
- Positive messages: Blue/Purple gradient
- Negative messages: Pink/Red gradient
- Neutral messages: Teal/Purple gradient

### Nebula Points System
Earn points by:
- Winning word puzzle games
- Active participation (future feature)

### Particle Effects
Animated particles in the chat background that:
- Connect when close together
- Change color based on message sentiment
- Add a futuristic atmosphere

## Development

### Available Scripts

**Frontend:**
- `npm start` - Start development server
- `npm build` - Build for production
- `npm test` - Run tests

**Backend:**
- `npm start` - Start Express server

## Deployment

### Deploy Frontend to Firebase Hosting

```bash
cd chatapp-frontend
npm run build
firebase login
firebase init hosting
firebase deploy
```

### Deploy Backend to Heroku

```bash
cd chatapp-backend
heroku create chatapp-api
heroku config:set FIREBASE_PROJECT_ID=your-id
heroku config:set FIREBASE_CLIENT_EMAIL=your-email
heroku config:set FIREBASE_PRIVATE_KEY="your-key"
git push heroku main
```

## Security Notes

- Never commit `.env` files to version control
- Use environment variables for all sensitive data
- Keep your Firebase service account key secure
- Update Firestore security rules before production deployment
- Enable Firebase App Check for additional security

## Troubleshooting

### Messages not appearing
- Check that Firestore is enabled in Firebase Console
- Verify your `.env` files have correct credentials
- Check browser console for errors
- Ensure Firestore security rules allow read/write

### Backend won't start
- Verify `FIREBASE_PRIVATE_KEY` format (keep `\n` as literal characters)
- Check that all required environment variables are set
- Ensure port 9000 is not already in use

### Sentiment analysis not working
- Ensure backend is running on port 9000
- Check CORS settings allow requests from your frontend
- Try longer messages (3+ words work better)

## License

ISC

## Contributors

Built with React 19, Firebase, and modern web technologies.

---

**Repository:** [https://github.com/ndmx/chatapp.git](https://github.com/ndmx/chatapp.git)
