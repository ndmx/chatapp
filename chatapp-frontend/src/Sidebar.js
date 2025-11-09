import React from 'react';
import "./Sidebar.css";
import { Avatar, IconButton } from "@mui/material";
import { DonutLarge, Chat, MoreVert, SearchOutlined } from "@mui/icons-material";
import SidebarChat from "./SidebarChat";

function Sidebar() {
    return (
        <div className="sidebar">
            <div className="sidebar__header">
                <Avatar src="https://lh3.googleusercontent.com/ogw/ADGmqu_iWowV7yYkqZ0yagv-_aqkrcRFYQyyKvUAP-w=s32-c-mo"/>
                <div className="sidebar__headerRight">
                    <IconButton>
                        <DonutLarge />
                    </IconButton>
                    <IconButton>
                        <Chat />
                    </IconButton> 
                    <IconButton>
                        <MoreVert />
                    </IconButton>        
                </div>
            </div>  

            <div className="sidebar__search">
                <div className="sidebar__searchContainer">
                    <SearchOutlined />
                    <input placeholder="Search or start new chat" type="text" />
                </div>
            </div> 
            <div className="sidebar__chats">
                <SidebarChat />
                <SidebarChat />
                <SidebarChat />
            </div> 
        </div>
    );
}

export default Sidebar;
