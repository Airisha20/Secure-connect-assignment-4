const EventEmitter = require('events');
const bus = new EventEmitter();

bus.on('user:signup', (u) => console.log(`[event] new signup: ${u.username}`));
bus.on('user:login', (u) => console.log(`[event] login: ${u.username}`));
bus.on('note:created', (n) => console.log(`[event] note created: "${n.title}" by ${n.owner}`));

module.exports = bus;
