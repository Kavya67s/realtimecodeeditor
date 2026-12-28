import { io } from 'socket.io-client';

export const initSocket = async () => {
    const options = {
        'force new connection': true,
        reconnectionAttempt: 'Infinity',
        timeout: 10000,
        // Start with long polling and upgrade to WebSocket, so it also works
        // on networks and proxies that block WebSockets
        transports: ['polling', 'websocket'],
    };
    return io(process.env.REACT_APP_BACKEND_URL, options);
};
