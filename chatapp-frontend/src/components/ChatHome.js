import React, { useState, useEffect } from 'react';
import { Box } from '@mui/material';
import Sidebar from './Layout/Sidebar';
import NebulaChatWindow from './Chat/NebulaChatWindow';
import Welcome from './Welcome';
import { collection, query, where, onSnapshot, getDocs } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../contexts/AuthContext';

const ChatHome = () => {
  const { currentUser } = useAuth();
  const [selectedChat, setSelectedChat] = useState(null);
  const [chats, setChats] = useState([]);
  const [groups, setGroups] = useState([]);
  const [users, setUsers] = useState([]);
  const [view, setView] = useState('chats'); // 'chats' | 'groups' | 'contacts'

  // Fetch all users for contacts
  useEffect(() => {
    const fetchUsers = async () => {
      const usersRef = collection(db, 'users');
      const usersSnapshot = await getDocs(usersRef);
      const usersList = usersSnapshot.docs
        .map(doc => ({ id: doc.id, ...doc.data() }))
        .filter(user => user.id !== currentUser?.uid);
      setUsers(usersList);
    };

    if (currentUser) {
      fetchUsers();
    }
  }, [currentUser]);

  // Listen to user's chats
  useEffect(() => {
    if (!currentUser) return;

    const chatsRef = collection(db, 'chats');
    const q = query(
      chatsRef,
      where('participants', 'array-contains', currentUser.uid)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const chatsList = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        type: 'chat'
      }));
      setChats(chatsList.sort((a, b) => 
        (b.lastMessage?.timestamp?.seconds || 0) - (a.lastMessage?.timestamp?.seconds || 0)
      ));
    });

    return unsubscribe;
  }, [currentUser]);

  // Listen to user's groups
  useEffect(() => {
    if (!currentUser) return;

    const groupsRef = collection(db, 'groups');
    const q = query(
      groupsRef,
      where('members', 'array-contains', currentUser.uid)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const groupsList = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        type: 'group'
      }));
      setGroups(groupsList.sort((a, b) => 
        (b.lastMessage?.timestamp?.seconds || 0) - (a.lastMessage?.timestamp?.seconds || 0)
      ));
    });

    return unsubscribe;
  }, [currentUser]);

  const handleChatSelect = (chat) => {
    setSelectedChat(chat);
  };

  const handleUserSelect = async (user) => {
    // Check if chat already exists
    const existingChat = chats.find(chat => 
      chat.participants.includes(user.id)
    );

    if (existingChat) {
      setSelectedChat(existingChat);
    } else {
      // Create new chat object (will be saved when first message is sent)
      const newChat = {
        id: [currentUser.uid, user.id].sort().join('_'),
        participants: [currentUser.uid, user.id],
        participantDetails: {
          [currentUser.uid]: {
            name: currentUser.displayName,
            photo: currentUser.photoURL
          },
          [user.id]: {
            name: user.displayName,
            photo: user.photoURL
          }
        },
        type: 'chat',
        isNew: true
      };
      setSelectedChat(newChat);
    }
    setView('chats');
  };

  return (
    <Box sx={{ 
      height: ['100vh', '100dvh'],
      overflow: 'hidden', 
      bgcolor: '#0f0f1e',
      display: 'flex',
      flexDirection: { xs: 'column', md: 'row' }
    }}>
      {/* Sidebar - Full screen on mobile, side panel on desktop */}
      <Box
        sx={{
          display: { xs: selectedChat ? 'none' : 'flex', md: 'flex' },
          width: { xs: '100%', md: '35%', lg: '30%' },
          maxWidth: { md: '400px' },
          height: '100%',
          borderRight: { md: '1px solid rgba(102, 126, 234, 0.3)' },
          flexDirection: 'column',
          bgcolor: '#1a1a2e'
        }}
      >
        <Sidebar
          chats={chats}
          groups={groups}
          users={users}
          view={view}
          onViewChange={setView}
          onChatSelect={handleChatSelect}
          onUserSelect={handleUserSelect}
          selectedChat={selectedChat}
        />
      </Box>

      {/* Chat Area - Full screen on mobile when active */}
      <Box
        sx={{
          display: { xs: selectedChat ? 'flex' : 'none', md: 'flex' },
          flex: { md: 1 },
          width: { xs: '100%', md: 'auto' },
          height: '100%',
          flexDirection: 'column',
          position: { xs: selectedChat ? 'fixed' : 'relative', md: 'relative' },
          top: { xs: 0, md: 'auto' },
          left: { xs: 0, md: 'auto' },
          zIndex: { xs: selectedChat ? 1000 : 0, md: 0 }
        }}
      >
        {selectedChat ? (
          <NebulaChatWindow 
            chat={selectedChat} 
            onBack={() => setSelectedChat(null)}
          />
        ) : (
          <Welcome />
        )}
      </Box>
    </Box>
  );
};

export default ChatHome;

