from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, func
from database import Base


class Punishment(Base):
    __tablename__ = "punishments"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    conflict_id = Column(Integer, ForeignKey("conflicts.id"), nullable=False)
    creator_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    punishment_type = Column(String(20), nullable=False)  # action / gift / other
    content = Column(String(500), nullable=False)
    status = Column(String(20), default="pending")  # pending / completed
    completed_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, server_default=func.now())
