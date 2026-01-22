from fastapi import APIRouter, WebSocket, WebSocketDisconnect, Depends, HTTPException
from sqlalchemy.orm import Session
from backend.database import get_db
from backend.schemas.chat import (
    RoomCreate, 
    RoomResponse, 
    RoomDetailResponse, 
    MessageCreate, 
    MessageResponse
)
from backend.services.chat_service import RoomService, MessageService
from backend.websocket.connection_manager import manager

router = APIRouter(prefix="/api/rooms", tags=["rooms"])


@router.post("", response_model=RoomResponse)
def create_room(room_data: RoomCreate, db: Session = Depends(get_db)):
    existing_room = RoomService.get_room_by_name(db, room_data.name)
    if existing_room:
        raise HTTPException(status_code=400, detail="Room with this name already exists")
    room = RoomService.create_room(db, room_data.name)
    return room


@router.get("/{room_id}", response_model=RoomDetailResponse)
def get_room(room_id: str, db: Session = Depends(get_db)):
    room = RoomService.get_room(db, room_id)
    if not room:
        raise HTTPException(status_code=404, detail="Room not found")
    return room


@router.get("", response_model=list[RoomResponse])
def list_rooms(skip: int = 0, limit: int = 50, db: Session = Depends(get_db)):
    rooms = RoomService.list_rooms(db, skip, limit)
    return rooms


@router.post("/{room_id}/messages", response_model=MessageResponse)
def send_message(
    room_id: str, 
    message_data: MessageCreate, 
    db: Session = Depends(get_db)
):
    room = RoomService.get_room(db, room_id)
    if not room:
        raise HTTPException(status_code=404, detail="Room not found")
    
    message = MessageService.create_message(db, room_id, message_data)
    return message


@router.websocket("/ws/{room_id}")
async def websocket_endpoint(room_id: str, websocket: WebSocket, db: Session = Depends(get_db)):
    room = RoomService.get_room(db, room_id)
    if not room:
        await websocket.close(code=1008, reason="Room not found")
        return
    
    await manager.connect(room_id, websocket)
    try:
        while True:
            data = await websocket.receive_json()
            message_data = MessageCreate(**data)
            message = MessageService.create_message(db, room_id, message_data)
            
            await manager.broadcast(room_id, {
                "type": "message",
                "id": message.id,
                "username": message.username,
                "content": message.content,
                "created_at": message.created_at.isoformat(),
                "active_users": manager.get_room_connections_count(room_id)
            })
    except WebSocketDisconnect:
        manager.disconnect(room_id, websocket)
        await manager.broadcast(room_id, {
            "type": "user_left",
            "active_users": manager.get_room_connections_count(room_id)
        })
    except Exception as e:
        manager.disconnect(room_id, websocket)
        raise
