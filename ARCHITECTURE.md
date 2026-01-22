# Chat App Architecture

## System Overview

```
┌─────────────────────────────────────────────────────────────┐
│                         Browser                             │
│  ┌───────────────────────────────────────────────────────┐  │
│  │          Frontend (Vanilla JS)                        │  │
│  │  ├── Room Selector UI                                 │  │
│  │  ├── Chat Interface                                   │  │
│  │  └── WebSocket Client (Real-time messaging)           │  │
│  └───────────────────────────────────────────────────────┘  │
└────────────────┬─────────────────────────────────────────────┘
                 │
         ┌───────┴────────┐
         │                │
    HTTP/REST      WebSocket
         │                │
         ▼                ▼
┌─────────────────────────────────────────────────────────────┐
│                   FastAPI Application                       │
│  ┌───────────────────────────────────────────────────────┐  │
│  │            Routes Layer (chat.py)                     │  │
│  │  ├── POST /api/rooms (create room)                    │  │
│  │  ├── GET /api/rooms (list rooms)                      │  │
│  │  ├── GET /api/rooms/{id} (get room with messages)     │  │
│  │  ├── POST /api/rooms/{id}/messages (send message)     │  │
│  │  └── WS /api/rooms/ws/{id} (WebSocket connection)     │  │
│  └───────────────────────────────────────────────────────┘  │
│                         ▲                                    │
│                         │                                    │
│  ┌───────────────────────────────────────────────────────┐  │
│  │           Services Layer                              │  │
│  │  ├── RoomService                                      │  │
│  │  │   ├── create_room()                                │  │
│  │  │   ├── get_room()                                   │  │
│  │  │   ├── get_room_by_name()                           │  │
│  │  │   └── list_rooms()                                 │  │
│  │  │                                                    │  │
│  │  └── MessageService                                  │  │
│  │      ├── create_message()                             │  │
│  │      └── get_room_messages()                          │  │
│  └───────────────────────────────────────────────────────┘  │
│                         ▲                                    │
│                         │                                    │
│  ┌───────────────────────────────────────────────────────┐  │
│  │    WebSocket Connection Manager                       │  │
│  │  ├── connect() - Add connection to room               │  │
│  │  ├── disconnect() - Remove connection from room       │  │
│  │  ├── broadcast() - Send message to all in room        │  │
│  │  └── get_room_connections_count()                     │  │
│  └───────────────────────────────────────────────────────┘  │
│                         ▲                                    │
│                         │                                    │
│  ┌───────────────────────────────────────────────────────┐  │
│  │         Database Layer (SQLAlchemy)                   │  │
│  │  ├── Room Model                                       │  │
│  │  │   ├── id (UUID)                                    │  │
│  │  │   ├── name (unique)                                │  │
│  │  │   └── created_at                                   │  │
│  │  │                                                    │  │
│  │  └── Message Model                                   │  │
│  │      ├── id (auto-increment)                          │  │
│  │      ├── room_id (FK)                                 │  │
│  │      ├── username                                     │  │
│  │      ├── content                                      │  │
│  │      └── created_at                                   │  │
│  └───────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                         ▲
                         │
                      PostgreSQL
                      Database
```

## Data Flow

### Creating/Joining a Room
```
User Input (Room Name, Username)
        │
        ▼
Check if room exists
        │
        ├─ Yes → Load existing room
        │
        └─ No → Create new room
        │
        ▼
Store in PostgreSQL
        │
        ▼
Return room_id to frontend
```

### Sending a Message (Real-time via WebSocket)
```
User Input (Message Content)
        │
        ▼
Send via WebSocket
        │
        ▼
Save to PostgreSQL
        │
        ▼
Broadcast to all connected clients in room
        │
        ▼
Update UI with new message
```

### Loading Message History
```
User joins room
        │
        ▼
Request room details
        │
        ▼
Query PostgreSQL for all messages
        │
        ▼
Return with room details
        │
        ▼
Display in chat UI
```

## Directory Structure

```
Chat-App-FastAPI/
├── backend/                      # Python backend
│   ├── __init__.py
│   ├── config.py                # App configuration (settings, env vars)
│   ├── database.py              # SQLAlchemy setup, session management
│   ├── main.py                  # FastAPI app instance and routes mounting
│   │
│   ├── models/                  # SQLAlchemy ORM models
│   │   ├── __init__.py
│   │   └── chat.py             # Room and Message models
│   │
│   ├── schemas/                 # Pydantic request/response models
│   │   ├── __init__.py
│   │   └── chat.py             # MessageCreate, RoomResponse, etc.
│   │
│   ├── services/                # Business logic layer
│   │   ├── __init__.py
│   │   └── chat_service.py     # RoomService, MessageService
│   │
│   ├── routes/                  # HTTP endpoint handlers
│   │   ├── __init__.py
│   │   └── chat.py             # Chat API routes
│   │
│   └── websocket/               # WebSocket handling
│       ├── __init__.py
│       └── connection_manager.py # Connection management, broadcasting
│
├── frontend/                     # Frontend (HTML/CSS/JS)
│   ├── index.html               # Main HTML file
│   └── static/
│       ├── css/
│       │   └── style.css        # Responsive styling
│       └── js/
│           └── chat.js          # Frontend logic, WebSocket client
│
├── requirements.txt             # Python dependencies
├── README.md                    # Project documentation
├── .env.local                # Environment variables template
├── .gitignore                  # Git ignore rules
└── start.sh                    # Quick start script
```

## Design Patterns Used

### 1. Layered Architecture
- **Routes**: HTTP/WebSocket endpoints
- **Services**: Business logic (separation of concerns)
- **Database**: Data access layer
- **Frontend**: Presentation layer

### 2. Dependency Injection
```python
def get_route(db: Session = Depends(get_db)):
    # db is injected by FastAPI
```

### 3. Repository Pattern
Services act as repositories, abstracting database queries from routes.

### 4. Singleton Pattern
WebSocket ConnectionManager is used as a singleton to manage all active connections.

### 5. Factory Pattern
`SessionLocal()` factory creates new database sessions.

## API Endpoints

### REST Endpoints
```
POST   /api/rooms                      # Create room
GET    /api/rooms                      # List all rooms
GET    /api/rooms/{room_id}            # Get room with messages
POST   /api/rooms/{room_id}/messages   # Send message (HTTP)
```

### WebSocket Endpoints
```
WS     /api/rooms/ws/{room_id}         # Connect to room (real-time)
```

## Message Types (WebSocket)

### Client to Server
```json
{
  "username": "john_doe",
  "content": "Hello everyone!"
}
```

### Server to Client
```json
{
  "type": "message",
  "id": 1,
  "username": "john_doe",
  "content": "Hello everyone!",
  "created_at": "2024-01-22T10:30:00",
  "active_users": 3
}
```

```json
{
  "type": "user_left",
  "active_users": 2
}
```

## Database Schema

### Rooms Table
- `id` (UUID, PK): Unique room identifier
- `name` (VARCHAR, UNIQUE): Room name
- `created_at` (TIMESTAMP): Creation timestamp

**Indexes**: `idx_room_created_at` on `created_at`

### Messages Table
- `id` (SERIAL, PK): Auto-incremented message ID
- `room_id` (VARCHAR, FK): Foreign key to rooms table
- `username` (VARCHAR): Message sender's name
- `content` (TEXT): Message content
- `created_at` (TIMESTAMP): Message timestamp

**Indexes**: 
- `idx_message_room_created` on `(room_id, created_at)`

**Constraints**: `ON DELETE CASCADE` for room_id

## Technology Stack Rationale

| Component | Choice | Reason |
|-----------|--------|--------|
| Backend | FastAPI | Fast, modern, built-in WebSocket support, great for real-time apps |
| Database | PostgreSQL | Robust, reliable, supports JSON, good indexing, free and open-source |
| Frontend | Vanilla JS | Minimal dependencies, full control, lightweight, no build step needed |
| ORM | SQLAlchemy | Type-safe queries, flexible, industry standard in Python |
| Server | Uvicorn | ASGI server optimized for async Python applications |

## Performance Considerations

1. **Database Indexing**: Messages are indexed by `(room_id, created_at)` for fast retrieval
2. **Connection Pooling**: SQLAlchemy manages connection pool automatically
3. **WebSocket Broadcasting**: Efficient set-based connection tracking
4. **Message Pagination**: Rooms endpoint supports limit/skip for large message histories
5. **Disconnect Handling**: Automatic cleanup of failed connections
