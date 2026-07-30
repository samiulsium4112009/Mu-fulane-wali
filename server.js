const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  maxHttpBufferSize: 1e7 // Allow up to 10MB payloads (for images/audio)
});

app.use(express.static(path.join(__dirname, 'public')));

io.on('connection', (socket) => {
  // Join a specific sharing room
  socket.on('join-room', (roomId) => {
    socket.join(roomId);
    socket.to(roomId).emit('user-connected');
  });

  // Relay data (Text, Image, or Voice) to other user in the same room
  socket.on('send-payload', ({ roomId, data }) => {
    socket.to(roomId).emit('receive-payload', data);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));