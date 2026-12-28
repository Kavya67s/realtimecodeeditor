import React, { useState } from 'react';
import { v4 as uuidV4 } from 'uuid';
import toast from 'react-hot-toast';
import { useLocation, useNavigate } from 'react-router-dom';

const Home = () => {
    const navigate = useNavigate();
    const location = useLocation();

    // When someone opens a shared room link, keep that room id ready for them
    const [roomId, setRoomId] = useState(location.state?.roomId || '');
    const [username, setUsername] = useState('');
    const createNewRoom = (e) => {
        e.preventDefault();
        const id = uuidV4();
        setRoomId(id);
        toast.success('Created a new room');
    };

    const joinRoom = () => {
        const cleanRoomId = roomId.trim();
        const cleanUsername = username.trim();
        if (!cleanRoomId || !cleanUsername) {
            toast.error('ROOM ID & username is required');
            return;
        }
        if (cleanUsername.length > 20) {
            toast.error('Please keep your username under 20 characters');
            return;
        }

        navigate(`/editor/${encodeURIComponent(cleanRoomId)}`, {
            state: {
                username: cleanUsername,
            },
        });
    };

    const handleInputEnter = (e) => {
        if (e.code === 'Enter') {
            joinRoom();
        }
    };
    return (
        <div className="homePageWrapper">
            <div className="formWrapper">
                <img
                    className="homePageLogo"
                    src="/code-sync.png"
                    alt="code-sync-logo"
                />
                <h4 className="mainLabel">
                    {location.state?.roomId
                        ? 'Enter your name to join this room'
                        : 'Paste a room ID to start coding together'}
                </h4>
                <div className="inputGroup">
                    <input
                        type="text"
                        className="inputBox"
                        placeholder="Room ID"
                        onChange={(e) => setRoomId(e.target.value)}
                        value={roomId}
                        onKeyUp={handleInputEnter}
                    />
                    <input
                        type="text"
                        className="inputBox"
                        placeholder="Your name"
                        onChange={(e) => setUsername(e.target.value)}
                        value={username}
                        onKeyUp={handleInputEnter}
                    />
                    <button className="btn joinBtn" onClick={joinRoom}>
                        Join room
                    </button>
                    <span className="createInfo">
                        No room yet? &nbsp;
                        <a
                            onClick={createNewRoom}
                            href=""
                            className="createNewBtn"
                        >
                            Create a new one
                        </a>
                    </span>
                </div>
            </div>
            <footer>
                <h4>
                    Made by &nbsp;
                    <a href="https://github.com/Kavya67s">Kavya Soni</a>
                </h4>
            </footer>
        </div>
    );
};

export default Home;
