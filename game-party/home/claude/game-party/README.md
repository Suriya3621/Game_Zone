# ♟ Game Party — Chess Multiplayer

A real-time multiplayer chess game with stunning themes, built with the MERN stack and Socket.IO.

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- npm 8+

### Installation

```bash
# 1. Install server dependencies
cd server && npm install

# 2. Install client dependencies  
cd ../client && npm install
```

### Run Development

**Terminal 1 — Start Server:**
```bash
cd server
node index.js
# Server starts at http://localhost:3001
```

**Terminal 2 — Start Client:**
```bash
cd client
npm start
# Opens at http://localhost:3000
```

## 🎮 How to Play

1. Open `http://localhost:3000` in two browser windows
2. **Window 1:** Enter your name → "Create Room" → Share the 6-character code
3. **Window 2:** Enter your name → "Join Room" → Enter the code
4. Game starts automatically!

## ✨ Features

- **6 Beautiful Themes:** Classic Oak, Cyber Neon, Forest Grove, Royal Crimson, Arctic Frost, Midnight Gold
- **Real-time Multiplayer** via Socket.IO with room codes
- **Full Chess Rules** powered by chess.js (castling, en passant, promotion, check, checkmate, stalemate)
- **Spectator Mode** — join a full room to watch
- **In-game Chat** — message your opponent
- **Move History** — track all moves in algebraic notation
- **Draw Offers & Resignation**
- **Rematch System**
- **Responsive Design** — works on desktop and mobile

## 🏗️ Architecture

```
game-party/
├── server/          # Express + Socket.IO backend
│   └── index.js     # Game logic, room management, socket events
└── client/          # React frontend
    └── src/
        ├── App.js
        ├── context/
        │   ├── ThemeContext.js    # 6 themes
        │   └── SocketContext.js   # Socket.IO connection
        ├── pages/
        │   ├── LobbyPage.js      # Home / Create / Join
        │   └── GamePage.js       # Main game UI
        └── components/
            ├── ChessBoard.js     # Interactive board
            ├── MoveHistory.js    # Algebraic notation log
            ├── Chat.js           # Real-time chat
            └── GameOverModal.js  # End game screen
```

## 🎨 Themes

| Theme | Vibe |
|-------|------|
| ♟ Classic Oak | Traditional wooden board |
| ⚡ Cyber Neon | Futuristic neon glow |
| 🌿 Forest Grove | Natural earthy tones |
| 👑 Royal Crimson | Regal red & gold |
| ❄️ Arctic Frost | Cool icy blues |
| 🌙 Midnight Gold | Deep purple & gold |

## 📡 Socket Events

| Event | Direction | Description |
|-------|-----------|-------------|
| `create_room` | Client→Server | Create new room |
| `join_room` | Client→Server | Join by room code |
| `make_move` | Client→Server | Submit a chess move |
| `resign` | Client→Server | Forfeit game |
| `offer_draw` | Client→Server | Propose draw |
| `send_message` | Client→Server | Chat message |
| `room_created` | Server→Client | Room created with code |
| `game_start` | Server→Client | Both players ready |
| `move_made` | Server→Client | Move confirmed + new FEN |
| `game_over` | Server→Client | Game ended |
