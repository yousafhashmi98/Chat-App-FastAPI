from dotenv import load_dotenv
import os
from pathlib import Path

env_path = Path(__file__).parent.parent.parent / ".envs" / ".env.local"
load_dotenv(dotenv_path=env_path)

class Settings:
    DATABASE_URL: str = os.getenv(
        "DATABASE_URL", 
        "postgresql://postgres:1234@localhost:5432/chat_db"
    )
    
    DEBUG: bool = os.getenv("DEBUG", "True") == "True"
    
    HOST: str = os.getenv("HOST", "0.0.0.0")
    PORT: int = int(os.getenv("PORT", 8000))
    
    CORS_ORIGINS: list = ["http://localhost:3000", "http://localhost:8000", "http://127.0.0.1:8000", "http://192.168.x.x:8000"]

settings = Settings()
