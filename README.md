# Real-Time Collaborative Code Editor

**Live demo:** https://kavya-code-editor.up.railway.app

Create a room, share the Room ID (or the page link) with a friend, and you'll both see each other's code as you type.

## What it is

A shared code editor in the browser. Everyone in a room edits the same code, sees who else is
there, and gets a notice when someone joins or leaves. There's no sign-up: pick a name and join.

## Why I built it

Pair programming and interview practice are easier when both people can type in the same place.
I wanted to understand how apps like Google Docs keep everyone's screen in sync, so I built a
small version for code.

## How it works

- **Front end:** React with CodeMirror for the editor (syntax highlighting, line numbers, auto-closing brackets).
- **Real-time sync:** Socket.IO. Every edit is sent to the server, which passes it to everyone else in the room.
- **Rooms:** a room is just a unique ID (a UUID). When someone joins, the server sends them the room's
  latest code so they start in sync.
- **Server:** one small Node.js and Express server serves the app and handles the live connections.

## Run it on your computer

```bash
npm install
npm start        # builds the app, then serves it on http://localhost:5000
```

For development with hot reload, run `npm run server:dev` and `npm run start:front` in two terminals.

## Thanks

This started from an online tutorial. I've since added deployment, shared-link
joining, keeping the code for late joiners, input checks and connection fixes.

## Design decisions

- **Socket.IO rooms:** each room ID maps to a Socket.IO room, so edits only go to people in the same room.
- **Polling first, then WebSocket:** the client starts with HTTP polling and upgrades to WebSocket, which keeps it working on networks that block WebSockets.
- **Server keeps the latest code per room:** a late joiner gets the current code at once, and the server forgets a room when everyone leaves.
- **No database:** rooms live in memory, which keeps it fast and simple for a pair-programming tool.

---
Built by [Kavya Soni](https://github.com/Kavya67s)
