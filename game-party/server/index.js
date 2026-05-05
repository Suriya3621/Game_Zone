const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const { Chess } = require('chess.js');
const { v4: uuidv4 } = require('uuid');

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  },
});

// In-memory game rooms (replace with MongoDB for persistence)
const rooms = {};

function generateRoomCode() {
  return Math.random().toString(36).substring(2, 8).toUpperCase();
}

io.on('connection', (socket) => {
  console.log(`✅ Client connected: ${socket.id}`);

  // Create a new room
  socket.on('create_room', ({ playerName, theme }) => {
    const roomCode = generateRoomCode();
    const chess = new Chess();

    rooms[roomCode] = {
      code: roomCode,
      chess,
      players: [
        { id: socket.id, name: playerName, color: 'w', ready: false },
      ],
      spectators: [],
      theme: theme || 'classic',
      moves: [],
      status: 'waiting', // waiting | playing | ended
      createdAt: Date.now(),
    };

    socket.join(roomCode);
    socket.emit('room_created', {
      roomCode,
      color: 'w',
      theme: rooms[roomCode].theme,
    });
    console.log(`Room created: ${roomCode} by ${playerName}`);
  });

  // Join an existing room
  socket.on('join_room', ({ roomCode, playerName }) => {
    const room = rooms[roomCode];
    if (!room) {
      socket.emit('error', { message: 'Room not found. Check the code!' });
      return;
    }
    if (room.players.length >= 2) {
      // Join as spectator
      room.spectators.push({ id: socket.id, name: playerName });
      socket.join(roomCode);
      socket.emit('joined_as_spectator', {
        roomCode,
        fen: room.chess.fen(),
        moves: room.moves,
        theme: room.theme,
        players: room.players.map((p) => ({ name: p.name, color: p.color })),
      });
      io.to(roomCode).emit('spectator_joined', { name: playerName });
      return;
    }

    room.players.push({ id: socket.id, name: playerName, color: 'b', ready: false });
    room.status = 'playing';
    socket.join(roomCode);

    // Notify both players
    const p1 = room.players[0];
    const p2 = room.players[1];

    io.to(p1.id).emit('game_start', {
      roomCode,
      color: 'w',
      opponent: p2.name,
      theme: room.theme,
      fen: room.chess.fen(),
    });
    io.to(p2.id).emit('game_start', {
      roomCode,
      color: 'b',
      opponent: p1.name,
      theme: room.theme,
      fen: room.chess.fen(),
    });

    console.log(`Game started in room ${roomCode}: ${p1.name} vs ${p2.name}`);
  });

  // Handle a chess move
  socket.on('make_move', ({ roomCode, move }) => {
    const room = rooms[roomCode];
    if (!room) return;

    const player = room.players.find((p) => p.id === socket.id);
    if (!player) return;

    // Verify it's the player's turn
    if (room.chess.turn() !== player.color) {
      socket.emit('error', { message: "It's not your turn!" });
      return;
    }

    try {
      const result = room.chess.move(move);
      if (!result) {
        socket.emit('error', { message: 'Invalid move!' });
        return;
      }

      room.moves.push({ ...result, player: player.name });
      const fen = room.chess.fen();
      const gameOver = room.chess.isGameOver();
      const inCheck = room.chess.inCheck();
      const isCheckmate = room.chess.isCheckmate();
      const isDraw = room.chess.isDraw();
      const isStalemate = room.chess.isStalemate();

      let winner = null;
      if (isCheckmate) {
        winner = player.name;
        room.status = 'ended';
      } else if (isDraw || isStalemate) {
        room.status = 'ended';
      }

      io.to(roomCode).emit('move_made', {
        move: result,
        fen,
        turn: room.chess.turn(),
        inCheck,
        gameOver,
        isCheckmate,
        isDraw,
        isStalemate,
        winner,
        moves: room.moves,
        lastMove: { from: result.from, to: result.to },
      });
    } catch (e) {
      socket.emit('error', { message: 'Invalid move!' });
    }
  });

  // Handle resignation
  socket.on('resign', ({ roomCode }) => {
    const room = rooms[roomCode];
    if (!room) return;
    const player = room.players.find((p) => p.id === socket.id);
    const opponent = room.players.find((p) => p.id !== socket.id);
    if (!player || !opponent) return;

    room.status = 'ended';
    io.to(roomCode).emit('game_over', {
      reason: 'resignation',
      winner: opponent.name,
      loser: player.name,
    });
  });

  // Handle draw offer
  socket.on('offer_draw', ({ roomCode }) => {
    const room = rooms[roomCode];
    if (!room) return;
    const player = room.players.find((p) => p.id === socket.id);
    const opponent = room.players.find((p) => p.id !== socket.id);
    if (!player || !opponent) return;

    io.to(opponent.id).emit('draw_offered', { from: player.name });
  });

  socket.on('accept_draw', ({ roomCode }) => {
    const room = rooms[roomCode];
    if (!room) return;
    room.status = 'ended';
    io.to(roomCode).emit('game_over', { reason: 'draw_agreement', winner: null });
  });

  socket.on('decline_draw', ({ roomCode }) => {
    const room = rooms[roomCode];
    if (!room) return;
    const opponent = room.players.find((p) => p.id !== socket.id);
    if (opponent) io.to(opponent.id).emit('draw_declined');
  });

  // Chat
  socket.on('send_message', ({ roomCode, message, playerName }) => {
    io.to(roomCode).emit('new_message', {
      playerName,
      message,
      time: new Date().toLocaleTimeString(),
    });
  });

  // Rematch request
  socket.on('request_rematch', ({ roomCode }) => {
    const room = rooms[roomCode];
    if (!room) return;
    const player = room.players.find((p) => p.id === socket.id);
    const opponent = room.players.find((p) => p.id !== socket.id);
    if (!player || !opponent) return;
    io.to(opponent.id).emit('rematch_requested', { from: player.name });
  });

  socket.on('accept_rematch', ({ roomCode }) => {
    const room = rooms[roomCode];
    if (!room) return;
    // Reset game
    room.chess = new Chess();
    room.moves = [];
    room.status = 'playing';
    // Swap colors
    room.players.forEach((p) => {
      p.color = p.color === 'w' ? 'b' : 'w';
    });
    const p1 = room.players.find((p) => p.color === 'w');
    const p2 = room.players.find((p) => p.color === 'b');
    io.to(p1.id).emit('game_start', {
      roomCode,
      color: 'w',
      opponent: p2.name,
      theme: room.theme,
      fen: room.chess.fen(),
    });
    io.to(p2.id).emit('game_start', {
      roomCode,
      color: 'b',
      opponent: p1.name,
      theme: room.theme,
      fen: room.chess.fen(),
    });
  });

  // Disconnect
  socket.on('disconnect', () => {
    console.log(`❌ Client disconnected: ${socket.id}`);
    for (const code in rooms) {
      const room = rooms[code];
      const playerIndex = room.players.findIndex((p) => p.id === socket.id);
      if (playerIndex !== -1) {
        const player = room.players[playerIndex];
        const opponent = room.players.find((p) => p.id !== socket.id);
        if (opponent && room.status === 'playing') {
          io.to(opponent.id).emit('opponent_disconnected', { name: player.name });
          room.status = 'ended';
        }
        room.players.splice(playerIndex, 1);
        if (room.players.length === 0) {
          delete rooms[code];
        }
      }
    }
  });
});

// REST endpoints
app.get('/api/rooms/:code', (req, res) => {
  const room = rooms[req.params.code];
  if (!room) return res.status(404).json({ error: 'Room not found' });
  res.json({
    code: room.code,
    players: room.players.map((p) => ({ name: p.name, color: p.color })),
    status: room.status,
    theme: room.theme,
    moveCount: room.moves.length,
  });
});

app.get('/health', (req, res) => res.json({ status: 'ok', rooms: Object.keys(rooms).length }));

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`🚀 Game Party server running on port ${PORT}`);
});
