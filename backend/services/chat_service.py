import uuid
from sqlalchemy.orm import Session
from backend.models.chat import Room, Message
from backend.schemas.chat import MessageCreate


class RoomService:
    @staticmethod
    def create_room(db: Session, name: str) -> Room:
        room = Room(id=str(uuid.uuid4()), name=name)
        db.add(room)
        db.commit()
        db.refresh(room)
        return room
    
    @staticmethod
    def get_room(db: Session, room_id: str) -> Room | None:
        return db.query(Room).filter(Room.id == room_id).first()
    
    @staticmethod
    def get_room_by_name(db: Session, name: str) -> Room | None:
        return db.query(Room).filter(Room.name == name).first()
    
    @staticmethod
    def get_or_create_room(db: Session, name: str) -> Room:
        room = RoomService.get_room_by_name(db, name)
        if not room:
            room = RoomService.create_room(db, name)
        return room
    
    @staticmethod
    def list_rooms(db: Session, skip: int = 0, limit: int = 100) -> list[Room]:
        return db.query(Room).offset(skip).limit(limit).all()


class MessageService:
    @staticmethod
    def create_message(db: Session, room_id: str, message_data: MessageCreate) -> Message:
        message = Message(
            room_id=room_id,
            username=message_data.username,
            content=message_data.content
        )
        db.add(message)
        db.commit()
        db.refresh(message)
        return message
    
    @staticmethod
    def get_room_messages(db: Session, room_id: str, skip: int = 0, limit: int = 100) -> list[Message]:
        return db.query(Message).filter(Message.room_id == room_id).order_by(Message.created_at).offset(skip).limit(limit).all()
