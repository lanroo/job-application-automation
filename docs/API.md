# API Documentation

## Core Modules

### 1. Scraper Module

#### BaseScraper
Abstract base class for all job scrapers.

```python
class BaseScraper(ABC):
    """Base class for job scraping implementations."""
    
    @abstractmethod
    def scrape_jobs(self, criteria: dict) -> List[JobListing]:
        """
        Scrape job listings based on search criteria.
        
        Args:
            criteria (dict): Search parameters including keywords, location, etc.
            
        Returns:
            List[JobListing]: List of job listings
            
        Raises:
            ScrapingError: If scraping fails
        """
        pass
    
    @abstractmethod
    def parse_job_details(self, job_url: str) -> JobDetails:
        """
        Parse detailed job information from a specific URL.
        
        Args:
            job_url (str): URL of the job posting
            
        Returns:
            JobDetails: Detailed job information
            
        Raises:
            ScrapingError: If parsing fails
        """
        pass
```

#### JobListing Data Class
```python
@dataclass
class JobListing:
    """Represents a job listing."""
    id: str
    title: str
    company: str
    location: str
    url: str
    description: str
    posted_date: datetime
    salary_range: Optional[str] = None
    technologies: List[str] = field(default_factory=list)
```

### 2. Filter Module

#### KeywordFilter
```python
class KeywordFilter:
    """Filters job listings based on keywords."""
    
    def __init__(self, config: FilterConfig):
        """
        Initialize filter with configuration.
        
        Args:
            config (FilterConfig): Filter configuration
        """
        self.config = config
    
    def filter_jobs(self, jobs: List[JobListing]) -> List[JobListing]:
        """
        Filter job listings based on configured criteria.
        
        Args:
            jobs (List[JobListing]): List of job listings to filter
            
        Returns:
            List[JobListing]: Filtered job listings
        """
        pass
```

### 3. Contact Module

#### EmailExtractor
```python
class EmailExtractor:
    """Extracts email addresses from text."""
    
    def extract_emails(self, text: str) -> List[str]:
        """
        Extract email addresses from text.
        
        Args:
            text (str): Text to search for emails
            
        Returns:
            List[str]: List of found email addresses
        """
        pass
    
    def validate_email(self, email: str) -> bool:
        """
        Validate email address format.
        
        Args:
            email (str): Email address to validate
            
        Returns:
            bool: True if valid, False otherwise
        """
        pass
```

### 4. Email Module

#### EmailGenerator
```python
class EmailGenerator:
    """Generates personalized emails from templates."""
    
    def generate_email(
        self,
        template_name: str,
        variables: Dict[str, str],
        attachments: List[str]
    ) -> Email:
        """
        Generate email from template.
        
        Args:
            template_name (str): Name of the template to use
            variables (Dict[str, str]): Template variables
            attachments (List[str]): List of attachment paths
            
        Returns:
            Email: Generated email object
            
        Raises:
            TemplateError: If template processing fails
        """
        pass
```

### 5. Database Module

#### DatabaseManager
```python
class DatabaseManager:
    """Manages database operations."""
    
    def add_application(self, application: JobApplication) -> bool:
        """
        Add new job application record.
        
        Args:
            application (JobApplication): Application to store
            
        Returns:
            bool: Success status
            
        Raises:
            DatabaseError: If database operation fails
        """
        pass
    
    def is_duplicate(self, job_id: str, company: str) -> bool:
        """
        Check if application already exists.
        
        Args:
            job_id (str): Job posting ID
            company (str): Company name
            
        Returns:
            bool: True if duplicate exists
        """
        pass
```

## Utility Classes

### 1. Configuration Manager

```python
class ConfigManager:
    """Manages configuration loading and validation."""
    
    @staticmethod
    def load_config(config_path: str) -> Config:
        """
        Load configuration from file.
        
        Args:
            config_path (str): Path to config file
            
        Returns:
            Config: Parsed configuration
            
        Raises:
            ConfigError: If config is invalid
        """
        pass
    
    @staticmethod
    def validate_config(config: Config) -> bool:
        """
        Validate configuration.
        
        Args:
            config (Config): Configuration to validate
            
        Returns:
            bool: True if valid
            
        Raises:
            ValidationError: If validation fails
        """
        pass
```

### 2. Logger

```python
class Logger:
    """Handles application logging."""
    
    def __init__(self, config: LogConfig):
        """
        Initialize logger with configuration.
        
        Args:
            config (LogConfig): Logging configuration
        """
        pass
    
    def log_job_scrape(self, source: str, count: int, duration: float):
        """
        Log job scraping results.
        
        Args:
            source (str): Job source name
            count (int): Number of jobs scraped
            duration (float): Operation duration in seconds
        """
        pass
```

## Exception Classes

```python
class JobAutomationError(Exception):
    """Base exception for all job automation errors."""
    pass

class ScrapingError(JobAutomationError):
    """Raised when job scraping fails."""
    pass

class FilterError(JobAutomationError):
    """Raised when job filtering fails."""
    pass

class ContactError(JobAutomationError):
    """Raised when contact extraction fails."""
    pass

class EmailError(JobAutomationError):
    """Raised when email operations fail."""
    pass

class DatabaseError(JobAutomationError):
    """Raised when database operations fail."""
    pass
```

## Data Models

### 1. Job Models

```python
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

@dataclass
class ContactInfo:
    """Contact information."""
    name: Optional[str]
    email: Optional[str]
    phone: Optional[str]
    linkedin: Optional[str]
```

### 2. Application Models

```python
@dataclass
class JobApplication:
    """Job application record."""
    job_id: str
    company: str
    position: str
    application_date: datetime
    status: ApplicationStatus
    email_sent: bool
    contact_info: ContactInfo
    follow_up_date: Optional[datetime]
```

## Enums

```python
class ApplicationStatus(Enum):
    """Job application status."""
    PENDING = "pending"
    SENT = "sent"
    FOLLOW_UP = "follow_up"
    REJECTED = "rejected"
    INTERVIEW = "interview"
    OFFER = "offer"

class JobSource(Enum):
    """Job posting sources."""
    LINKEDIN = "linkedin"
    INDEED = "indeed"
    WELLFOUND = "wellfound"
    GOOGLE_JOBS = "google_jobs"
    CUSTOM = "custom"
```

## Usage Examples

### 1. Scraping Jobs

```python
# Initialize scraper
linkedin_scraper = LinkedInScraper(config)

# Define search criteria
criteria = {
    "keywords": ["React", "TypeScript"],
    "location": "Remote",
    "experience": "Mid-level"
}

# Scrape jobs
try:
    jobs = linkedin_scraper.scrape_jobs(criteria)
except ScrapingError as e:
    logger.error(f"Scraping failed: {e}")
```

### 2. Filtering Jobs

```python
# Initialize filter
keyword_filter = KeywordFilter(filter_config)

# Filter jobs
filtered_jobs = keyword_filter.filter_jobs(jobs)
```

### 3. Sending Applications

```python
# Generate email
email_gen = EmailGenerator(email_config)
email = email_gen.generate_email(
    template_name="default",
    variables={
        "position": job.title,
        "company": job.company
    },
    attachments=["resume.pdf"]
)

# Send application
try:
    email_sender.send_email(email)
    db_manager.add_application(JobApplication(...))
except EmailError as e:
    logger.error(f"Email sending failed: {e}") 