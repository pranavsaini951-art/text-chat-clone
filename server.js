const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static('public'));

let waitingUser = null;

io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  socket.on('new_user', (username) => {
    socket.username = username || `User${Math.floor(Math.random()*1000)}`;

    if(waitingUser){
      const room = `room-${waitingUser.id}-${socket.id}`;
      waitingUser.join(room);
      socket.join(room);

      waitingUser.room = room;
      socket.room = room;

      waitingUser.emit('matched', socket.username, socket.id);
      socket.emit('matched', waitingUser.username, waitingUser.id);

      waitingUser = null;
    } else {
      waitingUser = socket;
      socket.emit('status', 'Waiting for a stranger...');
    }
  });

  socket.on('message', ({ message }) => {
    if(socket.room){
      socket.to(socket.room).emit('receive_message', { fromName: socket.username, message });
    }
  });

  socket.on('next_stranger', () => {
    if(socket.room){
      socket.to(socket.room).emit('status', 'Stranger disconnected.');
      socket.leave(socket.room);
      socket.room = null;
    }

    if(waitingUser && waitingUser.id !== socket.id){
      const room = `room-${waitingUser.id}-${socket.id}`;
      waitingUser.join(room);
      socket.join(room);

      waitingUser.room = room;
      socket.room = room;

      waitingUser.emit('matched', socket.username, socket.id);
      socket.emit('matched', waitingUser.username, waitingUser.id);

      waitingUser = null;
    } else {
      waitingUser = socket;
      socket.emit('status', 'Waiting for a stranger...');
    }
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
    if(waitingUser && waitingUser.id === socket.id) waitingUser = null;
    if(socket.room) socket.to(socket.room).emit('status', 'Stranger disconnected.');
  });
});

server.listen(3000, () => console.log('Server running on http://localhost:3000'));
