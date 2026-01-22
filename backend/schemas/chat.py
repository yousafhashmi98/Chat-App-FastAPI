from datetime import datetime
from pydantic import BaseModel, Field


class MessageCreate(BaseModel):
    username: str = Field(..., min_length=1, max_length=255)
    content: str = Field(..., min_length=1, max_length=10000)


class MessageResponse(BaseModel):
    id: int
    username: str
    content: str
    created_at: datetime
    
    class Config:
        from_attributes = True


class RoomCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=255)


class RoomResponse(BaseModel):
    id: str
    name: str
    created_at: datetime
    
    class Config:
        from_attributes = True


class RoomDetailResponse(BaseModel):
    id: str
    name: str
    created_at: datetime
    messages: list[MessageResponse]
    
    class Config:
        from_attributes = True
