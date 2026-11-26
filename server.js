// SNOWCRAFT ONLINE - multiplayer server (Node.js)
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');
const app = express(), server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" }, maxHttpBufferSize: 1e6 });
app.use(express.static(__dirname));
const players = new Map(), blocks = [];
io.on('connection', socket => {
  if (players.size >= 20) { socket.emit('full'); socket.disconnect(true); return; }
  players.set(socket.id, { id: socket.id, x: 0, z: 0, yaw: 0 });
  socket.emit('world', blocks);
  socket.on('move', p => {
    if (!p || !Number.isFinite(p.x) || !Number.isFinite(p.z)) return;
    const old = players.get(socket.id); if (!old) return;
    old.x = Math.max(-65, Math.min(65, p.x)); old.z = Math.max(-65, Math.min(65, p.z));
    old.yaw = Number.isFinite(p.yaw) ? p.yaw : 0;
  });
  socket.on('place', b => {
    if (!b || ![-1,0,1,2,3,4].includes(b.type) || ![b.x,b.y,b.z].every(Number.isFinite)) return;
    if (blocks.length >= 3000) return;
    const safe = { x: Math.round(b.x), y: Math.max(0,Math.min(30,Math.round(b.y))), z: Math.round(b.z), type: Math.max(0,Math.min(3,Math.round(b.type))) };
    blocks.push(safe); io.emit('block', safe);
  });
  socket.on('disconnect', () => players.delete(socket.id));
});
setInterval(() => io.emit('snapshot', [...players.values()]), 100);
const PORT = process.env.PORT || 3000;
server.listen(PORT, '0.0.0.0', () => console.log(`SNOWCRAFT ONLINE running on ${PORT}`));
