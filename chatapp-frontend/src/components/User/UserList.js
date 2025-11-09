import React from 'react';
import { List, ListItem, ListItemAvatar, ListItemText, Avatar, Typography, Badge } from '@mui/material';
import { Circle } from '@mui/icons-material';

const UserList = ({ users, onUserSelect }) => {
  return (
    <List>
      {users.map((user) => (
        <ListItem key={user.id} button onClick={() => onUserSelect(user)}>
          <ListItemAvatar>
            <Badge
              overlap="circular"
              anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
              badgeContent={user.status === 'online' ? <Circle sx={{ fontSize: 10, color: '#44b700' }} /> : null}
            >
              <Avatar src={user.photoURL}>{user.displayName?.[0]}</Avatar>
            </Badge>
          </ListItemAvatar>
          <ListItemText
            primary={<Typography>{user.displayName}</Typography>}
            secondary={<Typography variant="caption">{user.status === 'online' ? 'Online' : 'Offline'}</Typography>}
          />
        </ListItem>
      ))}
    </List>
  );
};

export default UserList;

