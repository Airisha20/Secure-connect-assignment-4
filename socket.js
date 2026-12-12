const jwt = require('jsonwebtoken');
const { extractToken } = require('./middleware/auth');

module.exports = (io) => {
  // Authenticate every socket connection with the same JWT
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token ||
      extractToken(socket.handshake.headers.cookie, socket.handshake.headers.authorization);
    if (!token) return next(new Error('No token provided'));
    try {
      socket.user = jwt.verify(token, process.env.JWT_SECRET);
      next();
    } catch {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    console.log(`User connected: ${socket.id}`);

    const join = (room) => {
      socket.join(room);
      console.log(`${socket.id} joined room ${room}`);
      io.to(room).emit('system', `${socket.user.username} joined ${room}`);
    };
    join('general');

    socket.on('joinRoom', (room) => join(String(room)));

    socket.on('chatMessage', ({ room = 'general', message }) => {
      if (!message || !socket.rooms.has(room)) return;
      console.log(`[${room}] ${socket.user.username}: ${message}`);
      io.to(room).emit('chatMessage', { user: socket.user.username, message, room, time: new Date() });
    });

    socket.on('disconnect', () => console.log(`User disconnected: ${socket.id}`));
  });
};
