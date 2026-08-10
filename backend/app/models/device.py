from sqlalchemy import Column, BigInteger, String, DateTime
from sqlalchemy.sql import func

from app.database.db import Base


class Device(Base):
    __tablename__ = "devices"

    id = Column(BigInteger, primary_key=True, index=True)
    name = Column(String, nullable=False)
    device_type = Column(String, nullable=False)
    location = Column(String, nullable=False)
    status = Column(String, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())