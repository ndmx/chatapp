import React, { useState } from 'react';
import {
  Box,
  Avatar,
  IconButton,
  Tabs,
  Tab,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Typography,
  TextField,
  InputAdornment,
  Menu,
  MenuItem,
  Badge,
} from '@mui/material';
import {
  Search,
  MoreVert,
  Logout,
  GroupAdd,
  Circle,
} from '@mui/icons-material';
import { useAuth } from '../../contexts/AuthContext';
import CreateGroup from '../Group/CreateGroup';

const Sidebar = ({ chats, groups, users, view, onViewChange, onChatSelect, onUserSelect, selectedChat }) => {
  const { currentUser, userProfile, logout } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [anchorEl, setAnchorEl] = useState(null);
  const [createGroupOpen, setCreateGroupOpen] = useState(false);

  const handleMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = async () => {
    handleMenuClose();
    await logout();
  };

  const filterItems = (items) => {
    if (!searchTerm) return items;
    return items.filter(item => {
      const searchIn = item.name || item.displayName || item.email || '';
      return searchIn.toLowerCase().includes(searchTerm.toLowerCase());
    });
  };

  const getOtherUserInfo = (chat) => {
    const otherUserId = chat.participants.find(id => id !== currentUser?.uid);
    return chat.participantDetails?.[otherUserId] || {};
  };

  const formatTimestamp = (timestamp) => {
    if (!timestamp) return '';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    const now = new Date();
    const diff = now - date;
    
    if (diff < 86400000) {
      return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    }
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const renderChatItem = (chat) => {
    const otherUser = getOtherUserInfo(chat);
    const isSelected = selectedChat?.id === chat.id;

    return (
      <ListItem
        key={chat.id}
        button
        selected={isSelected}
        onClick={() => onChatSelect(chat)}
        sx={{
          borderRadius: 2,
          mb: 0.5,
          '&.Mui-selected': {
            backgroundColor: '#e3f2fd',
          },
          '&:hover': {
            backgroundColor: '#f5f5f5',
          },
        }}
      >
        <ListItemAvatar>
          <Badge
            overlap="circular"
            anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
            variant="dot"
            sx={{
              '& .MuiBadge-badge': {
                backgroundColor: '#44b700',
                color: '#44b700',
              },
            }}
          >
            <Avatar src={otherUser.photo} alt={otherUser.name}>
              {otherUser.name?.[0]}
            </Avatar>
          </Badge>
        </ListItemAvatar>
        <ListItemText
          primary={
            <Typography variant="subtitle2" fontWeight={600}>
              {otherUser.name}
            </Typography>
          }
          secondary={
            <Typography variant="body2" color="text.secondary" noWrap>
              {chat.lastMessage?.text || 'No messages yet'}
            </Typography>
          }
        />
        {chat.lastMessage && (
          <Typography variant="caption" color="text.secondary">
            {formatTimestamp(chat.lastMessage.timestamp)}
          </Typography>
        )}
      </ListItem>
    );
  };

  const renderGroupItem = (group) => {
    const isSelected = selectedChat?.id === group.id;

    return (
      <ListItem
        key={group.id}
        button
        selected={isSelected}
        onClick={() => onChatSelect(group)}
        sx={{
          borderRadius: 2,
          mb: 0.5,
          '&.Mui-selected': {
            backgroundColor: '#e3f2fd',
          },
        }}
      >
        <ListItemAvatar>
          <Avatar src={group.photoURL}>{group.name?.[0]}</Avatar>
        </ListItemAvatar>
        <ListItemText
          primary={<Typography variant="subtitle2" fontWeight={600}>{group.name}</Typography>}
          secondary={
            <Typography variant="body2" color="text.secondary" noWrap>
              {group.lastMessage?.text || 'No messages yet'}
            </Typography>
          }
        />
        {group.lastMessage && (
          <Typography variant="caption" color="text.secondary">
            {formatTimestamp(group.lastMessage.timestamp)}
          </Typography>
        )}
      </ListItem>
    );
  };

  const renderUserItem = (user) => {
    return (
      <ListItem
        key={user.id}
        button
        onClick={() => onUserSelect(user)}
        sx={{ borderRadius: 2, mb: 0.5 }}
      >
        <ListItemAvatar>
          <Badge
            overlap="circular"
            anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
            badgeContent={
              user.status === 'online' ? (
                <Circle sx={{ fontSize: 12, color: '#44b700' }} />
              ) : null
            }
          >
            <Avatar src={user.photoURL}>{user.displayName?.[0]}</Avatar>
          </Badge>
        </ListItemAvatar>
        <ListItemText
          primary={<Typography variant="subtitle2">{user.displayName}</Typography>}
          secondary={
            <Typography variant="caption" color="text.secondary">
              {user.status === 'online' ? 'Online' : `Last seen: ${formatTimestamp(user.lastSeen)}`}
            </Typography>
          }
        />
      </ListItem>
    );
  };

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <Box
        sx={{
          p: 2,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          color: 'white',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Avatar src={userProfile?.photoURL} alt={userProfile?.displayName}>
            {userProfile?.displayName?.[0]}
          </Avatar>
          <Typography variant="h6" fontWeight="600">
            {userProfile?.displayName}
          </Typography>
        </Box>
        <Box>
          {view === 'groups' && (
            <IconButton color="inherit" onClick={() => setCreateGroupOpen(true)}>
              <GroupAdd />
            </IconButton>
          )}
          <IconButton color="inherit" onClick={handleMenuOpen}>
            <MoreVert />
          </IconButton>
        </Box>
      </Box>

      {/* Search */}
      <Box sx={{ p: 2 }}>
        <TextField
          fullWidth
          size="small"
          placeholder="Search..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Search />
              </InputAdornment>
            ),
          }}
        />
      </Box>

      {/* Tabs */}
      <Tabs
        value={view}
        onChange={(e, newValue) => onViewChange(newValue)}
        variant="fullWidth"
        sx={{ borderBottom: 1, borderColor: 'divider' }}
      >
        <Tab label="Chats" value="chats" />
        <Tab label="Groups" value="groups" />
        <Tab label="Contacts" value="contacts" />
      </Tabs>

      {/* List */}
      <Box sx={{ flex: 1, overflow: 'auto', p: 1 }}>
        <List>
          {view === 'chats' && filterItems(chats).map(renderChatItem)}
          {view === 'groups' && filterItems(groups).map(renderGroupItem)}
          {view === 'contacts' && filterItems(users).map(renderUserItem)}
        </List>
      </Box>

      {/* Menu */}
      <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={handleMenuClose}>
        <MenuItem onClick={handleLogout}>
          <Logout sx={{ mr: 1 }} /> Logout
        </MenuItem>
      </Menu>

      {/* Create Group Dialog */}
      <CreateGroup
        open={createGroupOpen}
        onClose={() => setCreateGroupOpen(false)}
        users={users}
      />
    </Box>
  );
};

export default Sidebar;

