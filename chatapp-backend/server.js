import express from "express";
import admin from 'firebase-admin';
import cors from 'cors';
import dotenv from 'dotenv';
import Sentiment from 'sentiment';

dotenv.config();

// Initialize sentiment analyzer
const sentimentAnalyzer = new Sentiment();

//app config
const app = express();
const port = process.env.PORT || 9000;

//middleware
app.use(express.json());
app.use(cors());

// Initialize Firebase Admin SDK
try {
    admin.initializeApp({
        credential: admin.credential.cert({
            projectId: process.env.FIREBASE_PROJECT_ID,
            clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
            privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
        }),
        projectId: process.env.FIREBASE_PROJECT_ID,
    });
    console.log('Firebase Admin initialized successfully');
} catch (error) {
    console.error('Firebase Admin initialization error:', error.message);
    console.log('Server will continue running, but database features will be unavailable.');
}

const db = admin.firestore();
const messagesCollection = db.collection('messages');

//api routes
app.get("/", (req, res) => res.status(200).send('ChatApp Backend - Firebase Edition'));

// Get all messages
app.get('/messages/sync', async (req, res) => {
    try {
        const snapshot = await messagesCollection.orderBy('timestamp', 'asc').get();
        const messages = [];
        
        snapshot.forEach(doc => {
            messages.push({
                id: doc.id,
                ...doc.data()
            });
        });
        
        res.status(200).send(messages);
    } catch (err) {
        console.error('Error fetching messages:', err);
        res.status(500).send({ error: err.message });
    }
});

// Create new message
app.post('/messages/new', async (req, res) => {
    const messageData = req.body;

    try {
        // Add timestamp if not provided
        if (!messageData.createdAt) {
            messageData.createdAt = admin.firestore.FieldValue.serverTimestamp();
        }

        const docRef = await messagesCollection.add(messageData);
        
        // Get the created document
        const doc = await docRef.get();
        
        res.status(201).send({
            id: doc.id,
            ...doc.data()
        });
    } catch (err) {
        console.error('Error creating message:', err);
        res.status(500).send({ error: err.message });
    }
});

// Delete a message (bonus endpoint)
app.delete('/messages/:id', async (req, res) => {
    try {
        await messagesCollection.doc(req.params.id).delete();
        res.status(200).send({ message: 'Message deleted successfully' });
    } catch (err) {
        console.error('Error deleting message:', err);
        res.status(500).send({ error: err.message });
    }
});

// Sentiment Analysis API for NebulaChat
app.post('/analyze-sentiment', (req, res) => {
    try {
        const { text } = req.body;
        
        if (!text) {
            return res.status(400).json({ error: 'Text is required' });
        }

        const result = sentimentAnalyzer.analyze(text);
        let colorTheme;
        let intensity = Math.min(Math.abs(result.score) / 5, 1); // Normalize to 0-1

        if (result.score > 2) {
            colorTheme = 'positive'; // Blue/purple nebula
        } else if (result.score < -2) {
            colorTheme = 'negative'; // Red/orange nebula
        } else if (result.score > 0) {
            colorTheme = 'lightPositive'; // Light blue
        } else if (result.score < 0) {
            colorTheme = 'lightNegative'; // Light orange
        } else {
            colorTheme = 'neutral'; // Gray/dark
        }

        res.json({ 
            theme: colorTheme, 
            score: result.score,
            intensity: intensity,
            comparative: result.comparative,
            tokens: result.tokens,
            words: result.words,
            positive: result.positive,
            negative: result.negative
        });
    } catch (error) {
        console.error('Sentiment analysis error:', error);
        res.status(500).json({ error: 'Failed to analyze sentiment' });
    }
});

// Award Nebula Points to a user
app.post('/award-points', async (req, res) => {
    try {
        const { userId, points, reason } = req.body;
        
        if (!userId || !points) {
            return res.status(400).json({ error: 'userId and points are required' });
        }

        const userRef = db.collection('users').doc(userId);
        const userDoc = await userRef.get();
        
        if (!userDoc.exists) {
            return res.status(404).json({ error: 'User not found' });
        }

        const currentPoints = userDoc.data().nebulaPoints || 0;
        await userRef.update({
            nebulaPoints: currentPoints + points,
            lastPointsUpdate: admin.firestore.FieldValue.serverTimestamp()
        });

        // Log the transaction
        await db.collection('pointsHistory').add({
            userId,
            points,
            reason: reason || 'Game win',
            timestamp: admin.firestore.FieldValue.serverTimestamp()
        });

        res.json({ 
            success: true, 
            newBalance: currentPoints + points 
        });
    } catch (error) {
        console.error('Award points error:', error);
        res.status(500).json({ error: 'Failed to award points' });
    }
});

//listen
app.listen(port, () => {
    console.log(`Server listening on http://localhost:${port}`);
});
