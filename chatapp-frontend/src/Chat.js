import { Avatar, IconButton } from '@mui/material';
import React, { useState, useCallback } from 'react';
import "./Chat.css";
import { AttachFile, MoreVert, SearchOutlined, InsertEmoticon, Mic } from "@mui/icons-material";
import { db } from './firebase';
import { collection, addDoc } from 'firebase/firestore';

function Chat({ messages = [] }) {
    const [input, setInput] = useState("");
    const [sending, setSending] = useState(false);

    const sendMessage = useCallback(async (e) => {
        e.preventDefault();
        
        if (!input.trim() || sending) return;

        try {
            setSending(true);
            
            // Write directly to Firestore
            await addDoc(collection(db, 'messages'), {
                message: input,
                name: "User",
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                received: false,
                createdAt: new Date().toISOString()
            });
            
            setInput("");
            console.log('Message sent successfully');
        } catch (error) {
            console.error('Failed to send message:', error);
            alert('Failed to send message. Please check your connection.');
        } finally {
            setSending(false);
        }
    }, [input, sending]);
        
    return (
        <div className="chat">
            <div className="chat__header">
                <Avatar />

                <div className="chat__headerInfo">
                    <h3>Room name</h3>
                    <p>Last seen at...</p>
                </div>

                <div className="chat__headerRight">
                    <IconButton>
                        <SearchOutlined />
                    </IconButton>
                    <IconButton>
                        <AttachFile />
                    </IconButton> 
                    <IconButton>
                        <MoreVert />
                    </IconButton> 
                </div>
            </div>

            <div className="chat__body">
                {messages.map((message, index) => (
                    <p 
                        key={message._id || `message-${index}`} 
                        className={`chat__message ${message.received && "chat__receiver"}`}
                    >
                        <span className="chat__name">{message.name}</span>
                        {message.message}
                        <span className="chat__timestamp">{message.timestamp}</span>
                    </p>
                ))}
            </div>

            <div className="chat__footer">
                <InsertEmoticon />
                <form onSubmit={sendMessage}>
                    <input 
                        value={input} 
                        onChange={e => setInput(e.target.value)} 
                        placeholder="Type a message" 
                        type="text"
                        disabled={sending}
                    />
                    <button type="submit" disabled={!input.trim() || sending}>
                        {sending ? 'Sending...' : 'Send'}
                    </button>
                </form>
                <Mic />
            </div>
        </div>
    );
}

export default Chat;
