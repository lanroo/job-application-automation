"""
Database models for job application tracking.
"""

from datetime import datetime
from enum import Enum
from typing import List, Optional

from sqlalchemy import (
    Boolean,
    Column,
    DateTime,
    Enum as SQLEnum,
    ForeignKey,
    Integer,
    String,
    Table,
    Text
)
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import relationship

Base = declarative_base()

class ApplicationStatus(str, Enum):
    """Job application status."""
    PENDING = "pending"
    SENT = "sent"
    FOLLOW_UP = "follow_up"
    REJECTED = "rejected"
    INTERVIEW = "interview"
    OFFER = "offer"

# Association table for job-technology relationship
job_technologies = Table(
    'job_technologies',
    Base.metadata,
    Column('job_id', Integer, ForeignKey('jobs.id')),
    Column('technology_id', Integer, ForeignKey('technologies.id'))
)

class Job(Base):
    """Job posting model."""
    __tablename__ = 'jobs'

    id = Column(Integer, primary_key=True)
    external_id = Column(String(255), unique=True, nullable=False)
    title = Column(String(255), nullable=False)
    company = Column(String(255), nullable=False)
    location = Column(String(255))
    description = Column(Text)
    url = Column(String(1024), nullable=False)
    salary_range = Column(String(255))
    posted_date = Column(DateTime, nullable=False)
    remote = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    technologies = relationship("Technology", secondary=job_technologies, back_populates="jobs")
    applications = relationship("Application", back_populates="job")
    contact = relationship("Contact", back_populates="job", uselist=False)

class Technology(Base):
    """Technology/skill model."""
    __tablename__ = 'technologies'

    id = Column(Integer, primary_key=True)
    name = Column(String(100), unique=True, nullable=False)
    category = Column(String(50))  # e.g., language, framework, tool
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    jobs = relationship("Job", secondary=job_technologies, back_populates="technologies")

class Contact(Base):
    """Contact information model."""
    __tablename__ = 'contacts'

    id = Column(Integer, primary_key=True)
    job_id = Column(Integer, ForeignKey('jobs.id'), nullable=False)
    name = Column(String(255))
    email = Column(String(255))
    phone = Column(String(50))
    linkedin = Column(String(255))
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    job = relationship("Job", back_populates="contact")

class Application(Base):
    """Job application model."""
    __tablename__ = 'applications'

    id = Column(Integer, primary_key=True)
    job_id = Column(Integer, ForeignKey('jobs.id'), nullable=False)
    status = Column(SQLEnum(ApplicationStatus), nullable=False, default=ApplicationStatus.PENDING)
    applied_date = Column(DateTime, nullable=False, default=datetime.utcnow)
    email_sent = Column(Boolean, default=False)
    email_sent_date = Column(DateTime)
    follow_up_date = Column(DateTime)
    response_received = Column(Boolean, default=False)
    response_date = Column(DateTime)
    notes = Column(Text)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    job = relationship("Job", back_populates="applications")
    follow_ups = relationship("FollowUp", back_populates="application")

class FollowUp(Base):
    """Follow-up communication model."""
    __tablename__ = 'follow_ups'

    id = Column(Integer, primary_key=True)
    application_id = Column(Integer, ForeignKey('applications.id'), nullable=False)
    sent_date = Column(DateTime, nullable=False, default=datetime.utcnow)
    email_sent = Column(Boolean, default=False)
    response_received = Column(Boolean, default=False)
    response_date = Column(DateTime)
    notes = Column(Text)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    application = relationship("Application", back_populates="follow_ups")

class EmailTemplate(Base):
    """Email template model."""
    __tablename__ = 'email_templates'

    id = Column(Integer, primary_key=True)
    name = Column(String(100), unique=True, nullable=False)
    subject = Column(String(255), nullable=False)
    body = Column(Text, nullable=False)
    is_html = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

class Settings(Base):
    """Application settings model."""
    __tablename__ = 'settings'

    id = Column(Integer, primary_key=True)
    key = Column(String(100), unique=True, nullable=False)
    value = Column(Text, nullable=False)
    description = Column(Text)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow) 