"""
SQLite database via SQLAlchemy 2.0 (sync) — stores farm plans as JSON blobs.
"""
from sqlalchemy import create_engine, Column, String, Text, DateTime, func
from sqlalchemy.orm import declarative_base, sessionmaker
from datetime import datetime
import os

DB_PATH = os.environ.get("DB_PATH", "agriforge.db")
DATABASE_URL = f"sqlite:///{DB_PATH}"

engine = create_engine(
    DATABASE_URL,
    connect_args={"check_same_thread": False},
    echo=False,
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


class PlanRecord(Base):
    __tablename__ = "plans"

    id = Column(String, primary_key=True, index=True)
    profile_json = Column(Text, nullable=False)
    subtasks_json = Column(Text, nullable=False)
    forecast_json = Column(Text, nullable=False)
    adaptations_json = Column(Text, default="[]")
    status = Column(String, default="active")
    overall_confidence = Column(String, default="80.0")
    total_cost = Column(String, default="0")
    projected_revenue = Column(String, default="0")
    projected_profit = Column(String, default="0")
    water_savings_pct = Column(String, default="0")
    days_elapsed = Column(String, default="0")
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)


def create_tables():
    Base.metadata.create_all(bind=engine)


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
