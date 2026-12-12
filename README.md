# Secure Connect and Communication Platform

Web Dev III, Lab 4 (Unit 4). A secure Node.js backend with authentication, a protected Notes API and real-time chat.

## Features
- Signup and login with bcrypt password hashing
- JWT authentication (httpOnly cookie, or `Authorization: Bearer` header)
- Protected routes and role-based access control (`user`, `admin`)
- Notes API with owner-scoped CRUD
- Real-time chat with Socket.IO (JWT-authenticated, room-based)
- Event-driven logging with Node.js EventEmitter
- Environment variables with dotenv

## Tech Stack
Node.js, Express, MongoDB (Mongoose), jsonwebtoken, bcrypt, dotenv, Socket.IO

## Project Structure
```
├── server.js            # Entry point: Express, HTTP server, Socket.IO, DB connection
├── models.js            # User and Note schemas
├── events.js            # Shared EventEmitter and listeners
├── socket.js            # Socket.IO auth and chat events
├── middleware/auth.js   # authenticate and authorize (RBAC)
├── routes/auth.js       # Signup, login, logout, me, users
├── routes/notes.js      # Notes CRUD
└── .env.example         # Environment variable template
```

## Setup
1. Clone the repo and install dependencies:
   ```bash
   npm install
   ```
2. Create a `.env` file from the template:
   ```bash
   cp .env.example .env
   ```
   ```
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/secure_connect
   JWT_SECRET=your_long_random_secret
   JWT_EXPIRES=1h
   ```
3. Start the server:
   ```bash
   node server.js
   ```
   Expected output: `[server] listening on http://localhost:5000`

## API Endpoints

### Auth
| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/auth/signup` | Public | Register a user |
| POST | `/api/auth/login` | Public | Log in, sets `token` cookie |
| POST | `/api/auth/logout` | Public | Clears the cookie |
| GET | `/api/auth/me` | Authenticated | Current user info |
| GET | `/api/auth/users` | Admin only | List all users |

### Notes (all require authentication)
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/notes` | Create a note |
| GET | `/api/notes` | List your notes |
| GET | `/api/notes/:id` | Get one note |
| PUT | `/api/notes/:id` | Update a note |
| DELETE | `/api/notes/:id` | Delete a note (admins can delete any) |

### Example requests
```json
POST /api/auth/signup
{ "username": "victor", "email": "victor@example.com", "password": "123456" }

POST /api/notes
{ "title": "My First Note", "content": "This is my first note of web dev III" }
```

### Status codes
- `201` created, `200` OK
- `400` validation error, `401` invalid or expired token or bad credentials
- `403` no token or insufficient role, `404` not found, `409` user already exists

## Real-Time Chat (Socket.IO)
Connect with the JWT: `io("http://localhost:5000", { auth: { token } })`

| Event | Direction | Payload |
|---|---|---|
| `joinRoom` | client to server | `"roomName"` |
| `chatMessage` | client to server | `{ room, message }` |
| `chatMessage` | server to clients | `{ user, message, room, time }` |
| `system` | server to clients | join notifications |

Users join room `general` automatically on connect.


