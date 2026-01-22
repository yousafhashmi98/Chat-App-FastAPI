#!/bin/bash

echo "[INFO] Chat App - Quick Start"
echo ""

if [ ! -d "venv" ]; then
    echo "[INFO] Creating virtual environment..."
    python3 -m venv venv
fi

echo "[INFO] Activating virtual environment..."
source venv/bin/activate

echo "[INFO] Installing dependencies..."
pip install -r requirements.txt

echo ""
echo "[WARNING]  Database Setup Required"
echo "Make sure PostgreSQL is running and update DATABASE_URL in backend/config.py"
echo "Then create the database:"
echo "  createdb chat_db"
echo ""

read -p "Ready to start the server? (y/n) " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo "[INFO] Starting server on http://localhost:8000"
    python -m uvicorn backend.main:app --reload --host 0.0.0.0 --port 8000
fi
