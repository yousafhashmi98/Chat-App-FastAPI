# Development Guide

## Quick Setup with Docker

If you have Docker installed, you can start PostgreSQL easily:

```bash
docker-compose up -d
```

This starts PostgreSQL on `localhost:5432` with credentials:
- Username: `user`
- Password: `password`
- Database: `chat_db`

Then in another terminal:

```bash
source venv/bin/activate
python -m uvicorn backend.main:app --reload
```

## Setting Up Manually (macOS/Linux)

### Install PostgreSQL with Homebrew

```bash
brew install postgresql@15
brew services start postgresql@15
```

### Create Database

```bash
createdb chat_db
```

### Connect to Database

```bash
psql chat_db
```

### Stop PostgreSQL

```bash
brew services stop postgresql@15
```

## Windows Setup

### Install PostgreSQL

1. Download from https://www.postgresql.org/download/windows/
2. Run the installer
3. Remember the password you set for the `postgres` user

### Create Database

Open Command Prompt or PowerShell:

```cmd
psql -U postgres
```

Then in the psql prompt:

```sql
CREATE DATABASE chat_db;
```

## Environment Variables

Create a `.env` file (copy from `.env.local`):

```bash
cp .env.local .env
```

Edit `.env` and update `DATABASE_URL` if needed:

```
DATABASE_URL=postgresql://user:password@localhost:5432/chat_db
```

## Running the Application

### Development Mode (with auto-reload)

```bash
python -m uvicorn backend.main:app --reload
```

### Production Mode

```bash
python -m uvicorn backend.main:app --host 0.0.0.0 --port 8000
```

### Using the Start Script (macOS/Linux)

```bash
./start.sh
```

## Testing the API

### Using cURL

**Create a room:**
```bash
curl -X POST http://localhost:8000/api/rooms \
  -H "Content-Type: application/json" \
  -d '{"name": "general"}'
```

**List rooms:**
```bash
curl http://localhost:8000/api/rooms
```

**Get room with messages:**
```bash
curl http://localhost:8000/api/rooms/{room_id}
```

### Using REST Client (VS Code Extension)

Create a file `test.rest`:

```rest
### Create Room
POST http://localhost:8000/api/rooms
Content-Type: application/json

{
  "name": "general"
}

### List Rooms
GET http://localhost:8000/api/rooms

### Send Message
POST http://localhost:8000/api/rooms/{room_id}/messages
Content-Type: application/json

{
  "username": "john",
  "content": "Hello!"
}
```

## Debugging

### Enable SQL Query Logging

Set in `.env`:
```
DEBUG=True
```

This will print all SQL queries to the console.

### WebSocket Debugging

In your browser's Developer Tools:

1. Open the Network tab
2. Filter by "WS" to see WebSocket connections
3. Click on the connection to see frames (messages sent/received)

### Check Database Connection

```bash
python -c "from backend.database import engine; print(engine.url)"
```

### List All Tables

Connect to PostgreSQL:

```bash
psql chat_db

# Then run:
\dt
```

## Resetting the Database

### Drop and Recreate Tables

```python
from backend.database import Base, engine
Base.metadata.drop_all(bind=engine)
Base.metadata.create_all(bind=engine)
```

Or via command line:

```bash
python -c "from backend.database import Base, engine; Base.metadata.drop_all(bind=engine); Base.metadata.create_all(bind=engine)"
```

### Delete from PostgreSQL Directly

```bash
psql chat_db

# Drop tables:
DROP TABLE messages CASCADE;
DROP TABLE rooms CASCADE;
```

## Common Issues

### "could not connect to server: No such file or directory"

PostgreSQL is not running. Start it:

```bash
# macOS
brew services start postgresql@15

# Linux
sudo systemctl start postgresql

# Windows (use Services app)
```

### "relation \"rooms\" does not exist"

Tables haven't been created yet. Run:

```bash
python -c "from backend.database import Base, engine; Base.metadata.create_all(bind=engine)"
```

### WebSocket connection fails

1. Check that the room_id is valid
2. Make sure the server is running
3. Try in a different browser/incognito mode
4. Check browser console for error messages

### "database \"chat_db\" does not exist"

Create the database:

```bash
createdb chat_db
```

### Port 8000 already in use

Use a different port:

```bash
python -m uvicorn backend.main:app --reload --port 8001
```

Then access at `http://localhost:8001`

### CORS errors in browser

Update `CORS_ORIGINS` in `backend/config.py` to match your frontend URL.

## Performance Tips

### Adding More Workers (Production)

```bash
gunicorn -w 4 -k uvicorn.workers.UvicornWorker backend.main:app
```

The `-w 4` means 4 worker processes. Adjust based on your CPU cores.

### Database Connection Pooling

SQLAlchemy automatically pools connections. To tune:

```python
# In database.py
engine = create_engine(
    settings.DATABASE_URL,
    pool_size=20,              # Number of connections to keep in pool
    max_overflow=40,           # Additional connections allowed
    pool_pre_ping=True,        # Test connections before use
)
```

## Code Style

The project follows PEP 8 conventions. To check:

```bash
pip install flake8
flake8 backend/
```

To format:

```bash
pip install black
black backend/
```

## Type Checking

Install mypy:

```bash
pip install mypy
mypy backend/
```

## Next Steps for Production

1. Use environment variables for all secrets
2. Add rate limiting middleware
3. Implement user authentication
4. Add message search functionality
5. Set up error logging and monitoring
6. Add comprehensive tests
7. Use a reverse proxy (nginx) in front of the app
8. Set up CI/CD pipeline
9. Configure SSL/TLS certificates
10. Monitor and optimize database queries
