"""
Base scraper module defining the interface for all job scrapers.
"""

from abc import ABC, abstractmethod
from dataclasses import dataclass, field
from datetime import datetime
from typing import List, Optional, Dict, Any

@dataclass
class ContactInfo:
    """Contact information for a job posting."""
    name: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    linkedin: Optional[str] = None

@dataclass
class JobListing:
    """Basic job listing information."""
    id: str
    title: str
    company: str
    location: str
    url: str
    description: str
    posted_date: datetime
    salary_range: Optional[str] = None
    technologies: List[str] = field(default_factory=list)
    contact_info: Optional[ContactInfo] = None

@dataclass
class JobDetails:
    """Detailed job information."""
    id: str
    title: str
    company: str
    location: str
    description: str
    requirements: List[str]
    responsibilities: List[str]
    salary_range: Optional[str]
    contact_info: Optional[ContactInfo]
    application_url: str
    posted_date: datetime
    technologies: List[str] = field(default_factory=list)
    company_url: Optional[str] = None

class ScrapingError(Exception):
    """Base exception for scraping errors."""
    pass

class RateLimitError(ScrapingError):
    """Raised when rate limit is exceeded."""
    pass

class AuthenticationError(ScrapingError):
    """Raised when authentication fails."""
    pass

class BaseScraper(ABC):
    """
    Base class for job scrapers.
    All job scrapers should inherit from this class and implement its methods.
    """
    
    def __init__(self):
        """Initialize the scraper with default settings"""
        pass
        
    @abstractmethod
    def authenticate(self) -> bool:
        """
        Authenticate with the job platform if required
        
        Returns:
            bool: True if authentication was successful or not required, False otherwise
        """
        pass
        
    @abstractmethod
    def search_jobs(self, query: str, location: str = "") -> List[Dict[str, Any]]:
        """
        Search for jobs using the specified query and location.
        
        Args:
            query: The search query for jobs
            location: Optional location filter
            
        Returns:
            List of dictionaries containing job information with at least the following keys:
            - title: str
            - company: str
            - location: str
            - description: str
            - url: str
            - source: str (name of the job platform)
        """
        pass
        
    @abstractmethod
    def scrape_jobs(self, html_content: str) -> List[Dict[str, Any]]:
        """
        Extract job listings from HTML content
        
        Args:
            html_content: HTML content to parse
            
        Returns:
            List of job listings
        """
        pass
        
    @abstractmethod
    def parse_job_details(self, job_url: str) -> Optional[Dict[str, Any]]:
        """
        Parse detailed job information from a job posting URL
        
        Args:
            job_url: URL of the job posting
            
        Returns:
            Dictionary containing detailed job information or None if parsing fails
        """
        pass

    async def extract_technologies(self, description: str) -> List[str]:
        """
        Extract technology keywords from job description.

        Args:
            description (str): Job description text

        Returns:
            List[str]: List of technology keywords found
        """
        # This is a basic implementation that should be enhanced in specific scrapers
        tech_keywords = [
            'python', 'javascript', 'typescript', 'react', 'vue', 'angular',
            'node.js', 'django', 'flask', 'fastapi', 'express', 'mongodb',
            'postgresql', 'mysql', 'redis', 'aws', 'azure', 'gcp', 'docker',
            'kubernetes', 'ci/cd', 'git', 'rest', 'graphql', 'java', 'spring',
            'c#', '.net', 'ruby', 'rails', 'php', 'laravel', 'go', 'rust',
            'scala', 'kotlin', 'swift', 'ios', 'android', 'flutter', 'react native'
        ]
        
        found_technologies = []
        description_lower = description.lower()
        
        for tech in tech_keywords:
            if tech in description_lower:
                found_technologies.append(tech)
        
        return found_technologies

    async def extract_contact_info(self, description: str) -> Optional[ContactInfo]:
        """
        Extract contact information from job description.

        Args:
            description (str): Job description text

        Returns:
            Optional[ContactInfo]: Contact information if found
        """
        # This is a basic implementation that should be enhanced in specific scrapers
        import re
        
        email_pattern = r'\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b'
        phone_pattern = r'\b\+?1?\d{9,15}\b'
        linkedin_pattern = r'linkedin\.com/in/[\w\-]+'
        
        email = None
        phone = None
        linkedin = None
        
        # Find email
        email_match = re.search(email_pattern, description)
        if email_match:
            email = email_match.group()
            
        # Find phone
        phone_match = re.search(phone_pattern, description)
        if phone_match:
            phone = phone_match.group()
            
        # Find LinkedIn
        linkedin_match = re.search(linkedin_pattern, description)
        if linkedin_match:
            linkedin = linkedin_match.group()
            
        if any([email, phone, linkedin]):
            return ContactInfo(
                email=email,
                phone=phone,
                linkedin=linkedin
            )
            
        return None 