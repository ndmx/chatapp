import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Avatar,
  Checkbox,
  Box,
} from '@mui/material';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../../firebase';
import { useAuth } from '../../contexts/AuthContext';

const CreateGroup = ({ open, onClose, users }) => {
  const { currentUser, userProfile } = useAuth();
  const [groupName, setGroupName] = useState('');
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleToggleUser = (userId) => {
    setSelectedUsers(prev =>
      prev.includes(userId)
        ? prev.filter(id => id !== userId)
        : [...prev, userId]
    );
  };

  const handleCreate = async () => {
    if (!groupName.trim() || selectedUsers.length === 0) return;

    setLoading(true);
    try {
      const memberDetails = {};
      selectedUsers.forEach(userId => {
        const user = users.find(u => u.id === userId);
        if (user) {
          memberDetails[userId] = {
            name: user.displayName,
            photo: user.photoURL,
          };
        }
      });
      memberDetails[currentUser.uid] = {
        name: userProfile.displayName,
        photo: userProfile.photoURL,
      };

      await addDoc(collection(db, 'groups'), {
        name: groupName.trim(),
        description: '',
        photoURL: `https://ui-avatars.com/api/?name=${encodeURIComponent(groupName)}&background=random`,
        admin: currentUser.uid,
        members: [currentUser.uid, ...selectedUsers],
        memberDetails,
        createdAt: serverTimestamp(),
      });

      setGroupName('');
      setSelectedUsers([]);
      onClose();
    } catch (error) {
      console.error('Error creating group:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>Create New Group</DialogTitle>
      <DialogContent>
        <TextField
          fullWidth
          label="Group Name"
          value={groupName}
          onChange={(e) => setGroupName(e.target.value)}
          sx={{ mb: 2, mt: 1 }}
        />
        <Box sx={{ maxHeight: 300, overflow: 'auto' }}>
          <List>
            {users.map((user) => (
              <ListItem
                key={user.id}
                button
                onClick={() => handleToggleUser(user.id)}
              >
                <Checkbox
                  checked={selectedUsers.includes(user.id)}
                  edge="start"
                />
                <ListItemAvatar>
                  <Avatar src={user.photoURL}>{user.displayName?.[0]}</Avatar>
                </ListItemAvatar>
                <ListItemText primary={user.displayName} />
              </ListItem>
            ))}
          </List>
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button
          onClick={handleCreate}
          variant="contained"
          disabled={!groupName.trim() || selectedUsers.length === 0 || loading}
        >
          Create
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default CreateGroup;

