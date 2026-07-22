from sqlalchemy import Column, Integer, Float, String, DateTime
from database import Base

class SystemLog(Base):
    __tablename__ = "system_logs"

    id = Column(Integer, primary_key=True, index=True)
    timestamp = Column(DateTime, nullable=False)
    user_id = Column(String, nullable=False)
    endpoint_ip = Column(String, nullable=False)
    data_transfer_mb = Column(Float, nullable=False)
    action_status = Column(String, nullable=False)
