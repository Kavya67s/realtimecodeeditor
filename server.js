const express = require('express');
const app = express();
const http = require('http');
const path = require('path');
const { Server } = require('socket.io');
const ACTIONS = require('./src/Actions');

const server = http.createServer(app);
const io = new Server(server);

app.get('/health', (req, res) => res.json({ ok: true }));
app.use(express.static('build'));
app.use((req, res, next) => {
    res.sendFile(path.join(__dirname, 'build', 'index.html'));
});

const userSocketMap = {};
// Last known code for each room, so someone joining an empty room still sees it
const roomCode = {};
function getAllConnectedClients(roomId) {
    // Map
    return Array.from(io.sockets.adapter.rooms.get(roomId) || []).map(
        (socketId) => {
            return {
                socketId,
                username: userSocketMap[socketId],
            };
        }
    );
}

io.on('connection', (socket) => {
    console.log('socket connected', socket.id);

    socket.on(ACTIONS.JOIN, ({ roomId, username } = {}) => {
        roomId = String(roomId || '').trim().slice(0, 100);
        username = String(username || '').trim().slice(0, 20);
        if (!roomId || !username) return;
        userSocketMap[socket.id] = username;
        socket.join(roomId);
        if (roomCode[roomId]) {
            socket.emit(ACTIONS.CODE_CHANGE, { code: roomCode[roomId] });
        }
        const clients = getAllConnectedClients(roomId);
        clients.forEach(({ socketId }) => {
            io.to(socketId).emit(ACTIONS.JOINED, {
                clients,
                username,
                socketId: socket.id,
            });
        });
    });

    socket.on(ACTIONS.CODE_CHANGE, ({ roomId, code } = {}) => {
        if (typeof code !== 'string' || code.length > 200000) return;
        roomCode[roomId] = code;
        socket.in(roomId).emit(ACTIONS.CODE_CHANGE, { code });
    });

    socket.on(ACTIONS.SYNC_CODE, ({ socketId, code }) => {
        io.to(socketId).emit(ACTIONS.CODE_CHANGE, { code });
    });

    socket.on('disconnecting', () => {
        const rooms = [...socket.rooms];
        rooms.forEach((roomId) => {
            socket.in(roomId).emit(ACTIONS.DISCONNECTED, {
                socketId: socket.id,
                username: userSocketMap[socket.id],
            });
        });
        delete userSocketMap[socket.id];
    });

    socket.on('disconnect', () => {
        // Forget code for rooms nobody is in any more
        for (const roomId of Object.keys(roomCode)) {
            if (!io.sockets.adapter.rooms.get(roomId)) delete roomCode[roomId];
        }
    });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Listening on port ${PORT}`));
