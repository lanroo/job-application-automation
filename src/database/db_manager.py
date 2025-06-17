"""
Database manager for handling database operations.
"""

import logging
from datetime import datetime
from typing import List, Optional, Dict, Any

from sqlalchemy import create_engine, and_
from sqlalchemy.orm import sessionmaker, Session
from sqlalchemy.exc import SQLAlchemyError

from .models import (
    Base,
    Job,
    Technology,
    Contact,
    Application,
    FollowUp,
    EmailTemplate,
    Settings,
    ApplicationStatus
)

logger = logging.getLogger(__name__)

class DatabaseError(Exception):
    """Base exception for database errors."""
    pass

class DatabaseManager:
    """Manages database operations."""

    def __init__(self, database_url: str):
        """
        Initialize database manager.

        Args:
            database_url (str): SQLAlchemy database URL
        """
        try:
            self.engine = create_engine(database_url)
            Base.metadata.create_all(self.engine)
            self.Session = sessionmaker(bind=self.engine)
        except SQLAlchemyError as e:
            raise DatabaseError(f"Failed to initialize database: {str(e)}")

    def add_job(self, job_data: Dict[str, Any]) -> Job:
        """
        Add a new job posting.

        Args:
            job_data (Dict[str, Any]): Job posting data

        Returns:
            Job: Created job instance

        Raises:
            DatabaseError: If database operation fails
        """
        try:
            with self.Session() as session:
                # Check if job already exists
                existing_job = session.query(Job).filter_by(
                    external_id=job_data['external_id']
                ).first()
                
                if existing_job:
                    return existing_job
                
                # Create new job
                job = Job(
                    external_id=job_data['external_id'],
                    title=job_data['title'],
                    company=job_data['company'],
                    location=job_data.get('location'),
                    description=job_data.get('description'),
                    url=job_data['url'],
                    salary_range=job_data.get('salary_range'),
                    posted_date=job_data['posted_date'],
                    remote=job_data.get('remote', False)
                )
                
                # Add technologies
                for tech_name in job_data.get('technologies', []):
                    tech = session.query(Technology).filter_by(name=tech_name).first()
                    if not tech:
                        tech = Technology(name=tech_name)
                        session.add(tech)
                    job.technologies.append(tech)
                
                # Add contact information if available
                if 'contact' in job_data:
                    contact = Contact(
                        name=job_data['contact'].get('name'),
                        email=job_data['contact'].get('email'),
                        phone=job_data['contact'].get('phone'),
                        linkedin=job_data['contact'].get('linkedin')
                    )
                    job.contact = contact
                
                session.add(job)
                session.commit()
                return job
                
        except SQLAlchemyError as e:
            raise DatabaseError(f"Failed to add job: {str(e)}")

    def get_job(self, job_id: int) -> Optional[Job]:
        """
        Get job by ID.

        Args:
            job_id (int): Job ID

        Returns:
            Optional[Job]: Job instance if found, None otherwise
        """
        try:
            with self.Session() as session:
                return session.query(Job).get(job_id)
        except SQLAlchemyError as e:
            raise DatabaseError(f"Failed to get job: {str(e)}")

    def add_application(self, application_data: Dict[str, Any]) -> Application:
        """
        Add a new job application.

        Args:
            application_data (Dict[str, Any]): Application data

        Returns:
            Application: Created application instance

        Raises:
            DatabaseError: If database operation fails
        """
        try:
            with self.Session() as session:
                # Check if application already exists
                existing_application = session.query(Application).filter(
                    and_(
                        Application.job_id == application_data['job_id'],
                        Application.status != ApplicationStatus.REJECTED
                    )
                ).first()
                
                if existing_application:
                    return existing_application
                
                # Create new application
                application = Application(
                    job_id=application_data['job_id'],
                    status=application_data.get('status', ApplicationStatus.PENDING),
                    applied_date=application_data.get('applied_date', datetime.utcnow()),
                    email_sent=application_data.get('email_sent', False),
                    email_sent_date=application_data.get('email_sent_date'),
                    follow_up_date=application_data.get('follow_up_date'),
                    notes=application_data.get('notes')
                )
                
                session.add(application)
                session.commit()
                return application
                
        except SQLAlchemyError as e:
            raise DatabaseError(f"Failed to add application: {str(e)}")

    def update_application_status(
        self,
        application_id: int,
        status: ApplicationStatus,
        notes: Optional[str] = None
    ) -> Application:
        """
        Update application status.

        Args:
            application_id (int): Application ID
            status (ApplicationStatus): New status
            notes (Optional[str]): Additional notes

        Returns:
            Application: Updated application instance

        Raises:
            DatabaseError: If database operation fails
        """
        try:
            with self.Session() as session:
                application = session.query(Application).get(application_id)
                if not application:
                    raise DatabaseError(f"Application {application_id} not found")
                
                application.status = status
                if notes:
                    application.notes = notes
                
                session.commit()
                return application
                
        except SQLAlchemyError as e:
            raise DatabaseError(f"Failed to update application status: {str(e)}")

    def add_follow_up(self, follow_up_data: Dict[str, Any]) -> FollowUp:
        """
        Add a follow-up communication.

        Args:
            follow_up_data (Dict[str, Any]): Follow-up data

        Returns:
            FollowUp: Created follow-up instance

        Raises:
            DatabaseError: If database operation fails
        """
        try:
            with self.Session() as session:
                follow_up = FollowUp(
                    application_id=follow_up_data['application_id'],
                    sent_date=follow_up_data.get('sent_date', datetime.utcnow()),
                    email_sent=follow_up_data.get('email_sent', False),
                    response_received=follow_up_data.get('response_received', False),
                    response_date=follow_up_data.get('response_date'),
                    notes=follow_up_data.get('notes')
                )
                
                session.add(follow_up)
                session.commit()
                return follow_up
                
        except SQLAlchemyError as e:
            raise DatabaseError(f"Failed to add follow-up: {str(e)}")

    def get_pending_follow_ups(self) -> List[Application]:
        """
        Get applications that need follow-up.

        Returns:
            List[Application]: List of applications needing follow-up

        Raises:
            DatabaseError: If database operation fails
        """
        try:
            with self.Session() as session:
                return session.query(Application).filter(
                    and_(
                        Application.status == ApplicationStatus.SENT,
                        Application.follow_up_date <= datetime.utcnow(),
                        Application.response_received == False
                    )
                ).all()
                
        except SQLAlchemyError as e:
            raise DatabaseError(f"Failed to get pending follow-ups: {str(e)}")

    def is_duplicate_application(self, job_id: int) -> bool:
        """
        Check if application already exists for job.

        Args:
            job_id (int): Job ID

        Returns:
            bool: True if duplicate exists

        Raises:
            DatabaseError: If database operation fails
        """
        try:
            with self.Session() as session:
                return session.query(Application).filter(
                    and_(
                        Application.job_id == job_id,
                        Application.status != ApplicationStatus.REJECTED
                    )
                ).count() > 0
                
        except SQLAlchemyError as e:
            raise DatabaseError(f"Failed to check for duplicate application: {str(e)}")

    def get_application_statistics(self) -> Dict[str, int]:
        """
        Get application statistics.

        Returns:
            Dict[str, int]: Statistics by status

        Raises:
            DatabaseError: If database operation fails
        """
        try:
            with self.Session() as session:
                stats = {}
                for status in ApplicationStatus:
                    count = session.query(Application).filter(
                        Application.status == status
                    ).count()
                    stats[status.value] = count
                return stats
                
        except SQLAlchemyError as e:
            raise DatabaseError(f"Failed to get application statistics: {str(e)}")

    def save_email_template(self, template_data: Dict[str, Any]) -> EmailTemplate:
        """
        Save email template.

        Args:
            template_data (Dict[str, Any]): Template data

        Returns:
            EmailTemplate: Created/updated template instance

        Raises:
            DatabaseError: If database operation fails
        """
        try:
            with self.Session() as session:
                template = session.query(EmailTemplate).filter_by(
                    name=template_data['name']
                ).first()
                
                if template:
                    template.subject = template_data['subject']
                    template.body = template_data['body']
                    template.is_html = template_data.get('is_html', True)
                else:
                    template = EmailTemplate(
                        name=template_data['name'],
                        subject=template_data['subject'],
                        body=template_data['body'],
                        is_html=template_data.get('is_html', True)
                    )
                    session.add(template)
                
                session.commit()
                return template
                
        except SQLAlchemyError as e:
            raise DatabaseError(f"Failed to save email template: {str(e)}")

    def get_email_template(self, name: str) -> Optional[EmailTemplate]:
        """
        Get email template by name.

        Args:
            name (str): Template name

        Returns:
            Optional[EmailTemplate]: Template if found, None otherwise

        Raises:
            DatabaseError: If database operation fails
        """
        try:
            with self.Session() as session:
                return session.query(EmailTemplate).filter_by(name=name).first()
                
        except SQLAlchemyError as e:
            raise DatabaseError(f"Failed to get email template: {str(e)}")

    def save_setting(self, key: str, value: str, description: Optional[str] = None) -> Settings:
        """
        Save application setting.

        Args:
            key (str): Setting key
            value (str): Setting value
            description (Optional[str]): Setting description

        Returns:
            Settings: Created/updated setting instance

        Raises:
            DatabaseError: If database operation fails
        """
        try:
            with self.Session() as session:
                setting = session.query(Settings).filter_by(key=key).first()
                
                if setting:
                    setting.value = value
                    if description:
                        setting.description = description
                else:
                    setting = Settings(
                        key=key,
                        value=value,
                        description=description
                    )
                    session.add(setting)
                
                session.commit()
                return setting
                
        except SQLAlchemyError as e:
            raise DatabaseError(f"Failed to save setting: {str(e)}")

    def get_setting(self, key: str) -> Optional[str]:
        """
        Get application setting by key.

        Args:
            key (str): Setting key

        Returns:
            Optional[str]: Setting value if found, None otherwise

        Raises:
            DatabaseError: If database operation fails
        """
        try:
            with self.Session() as session:
                setting = session.query(Settings).filter_by(key=key).first()
                return setting.value if setting else None
                
        except SQLAlchemyError as e:
            raise DatabaseError(f"Failed to get setting: {str(e)}")

    def close(self):
        """Close database connection."""
        if hasattr(self, 'engine'):
            self.engine.dispose() 