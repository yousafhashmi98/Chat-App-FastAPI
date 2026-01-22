# Chat App

A minimalist real-time chat application built with FastAPI and PostgreSQL. Users can create or join rooms and communicate instantly using WebSockets.

## Features

- Real-time messaging via WebSocket
- Room-based chat system
- Persistent message history stored in PostgreSQL
- Active user count display
- Clean, responsive UI
- REST API for room and message management

## Tech Stack

- **Backend**: FastAPI with Python 3.9+
- **Database**: PostgreSQL
- **Real-time Communication**: WebSocket
- **Frontend**: Vanilla HTML, CSS, JavaScript

## Prerequisites

- Python 3.9+
- PostgreSQL 12+
- pip

## Setup

### 1. Clone the Repository

```bash
git clone git@github.com:yousafhashmi98/Chat-App-FastAPI.git
cd Chat-App-FastAPI
```

### 2. Create a Virtual Environment

```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

### 3. Install Dependencies

```bash
pip install -r requirements.txt
```

### 4. Configure Database

Create a PostgreSQL database:

```bash
createdb chat_db
```

Update the `DATABASE_URL` in `.env` or in `backend/config.py`:

```
DATABASE_URL=postgresql://user:password@localhost:5432/chat_db
```

### 5. Create Database Tables

The app auto-creates tables on startup, but if you need to create them manually:

```bash
python -c "from backend.database import Base, engine; Base.metadata.create_all(bind=engine)"
```

### 6. Run the Application

```bash
python -m uvicorn backend.main:app --reload --host 0.0.0.0 --port 8000
```

Or simply:

```bash
python backend/main.py
```

The app will be available at `http://localhost:8000`

## Usage

### Starting a Chat

1. Open `http://localhost:8000` in your browser
2. Enter your name
3. Enter a room name (creates a new room or joins existing one)
4. Start chatting!

### API Endpoints

#### Create a Room
```bash
POST /api/rooms
Content-Type: application/json

{
  "name": "general"
}
```

#### Get All Rooms
```bash
GET /api/rooms
```

#### Get Room with Messages
```bash
GET /api/rooms/{room_id}
```

#### Send Message (HTTP)
```bash
POST /api/rooms/{room_id}/messages
Content-Type: application/json

{
  "username": "john",
  "content": "Hello everyone!"
}
```

#### WebSocket Connection
```
ws://localhost:8000/api/rooms/ws/{room_id}
```

Send messages as JSON:
```json
{
  "username": "john",
  "content": "Hello!"
}
```

## Project Structure

```
Chat-App-FastAPI/
├── backend/
│   ├── __init__.py
│   ├── config.py                 # Configuration settings
│   ├── database.py               # Database setup and session management
│   ├── main.py                   # FastAPI application entry point
│   ├── models/
│   │   ├── __init__.py
│   │   └── chat.py              # SQLAlchemy models (Room, Message)
│   ├── schemas/
│   │   ├── __init__.py
│   │   └── chat.py              # Pydantic schemas for validation
│   ├── services/
│   │   ├── __init__.py
│   │   └── chat_service.py      # Business logic (RoomService, MessageService)
│   ├── routes/
│   │   ├── __init__.py
│   │   └── chat.py              # API route handlers
│   └── websocket/
│       ├── __init__.py
│       └── connection_manager.py # WebSocket connection management
├── frontend/
│   ├── index.html                # Main HTML page
│   └── static/
│       ├── css/
│       │   └── style.css         # Styling
│       └── js/
│           └── chat.js           # Frontend logic
├── requirements.txt              # Python dependencies
└── README.md                     # This file
```

## Configuration

Environment variables can be set via `.env` file or directly:

- `DATABASE_URL`: PostgreSQL connection string (default: `postgresql://user:password@localhost:5432/chat_db`)
- `DEBUG`: Enable debug mode (default: `True`)
- `HOST`: Server host (default: `127.0.0.1`)
- `PORT`: Server port (default: `8000`)

## Database Schema

### Rooms Table
```sql
CREATE TABLE rooms (
    id VARCHAR(36) PRIMARY KEY,
    name VARCHAR(255) UNIQUE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_room_created_at (created_at)
);
```

### Messages Table
```sql
CREATE TABLE messages (
    id SERIAL PRIMARY KEY,
    room_id VARCHAR(36) NOT NULL,
    username VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE CASCADE,
    INDEX idx_message_room_created (room_id, created_at)
);
```

## Development

### Running Tests

Currently, there are no tests. You can add them using `pytest`.

### Code Structure

The application follows the **Layered Architecture** pattern:

- **Routes**: Handle HTTP and WebSocket requests
- **Services**: Contain business logic
- **Models**: Define database schema
- **Schemas**: Define request/response data validation
- **Database**: Handle database connection and session management
- **Config**: Manage application configuration

## Troubleshooting

### Connection Issues
- Ensure PostgreSQL is running and accessible
- Check `DATABASE_URL` is correct
- Verify database exists

### WebSocket Connection Failed
- Ensure the server is running
- Check that room_id is valid
- Verify WebSocket URL format

### Frontend Not Loading
- Check that `frontend/index.html` exists
- Clear browser cache
- Check browser console for errors

## Deployment

### Using Gunicorn (Production)

```bash
pip install gunicorn
gunicorn -w 4 -k uvicorn.workers.UvicornWorker backend.main:app
```

### Using Docker

Create a `Dockerfile`:

```dockerfile
FROM python:3.11-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install -r requirements.txt

COPY . .

CMD ["uvicorn", "backend.main:app", "--host", "0.0.0.0", "--port", "8000"]
```

Build and run:

```bash
docker build -t chat-app .
docker run -p 8000:8000 -e DATABASE_URL=postgresql://user:password@host:5432/chat_db chat-app
```

## Future Enhancements

- User authentication and profiles
- Private direct messaging
- Message reactions and editing
- Message search functionality
- User typing indicators
- Message read receipts
- Admin features for room management
- Rate limiting and spam prevention

## License

MIT License

## Contributing

Feel free to submit issues and enhancement requests!
