# Configuration Guide

## Overview
This guide explains how to configure the Job Application Automation System for your specific needs. All configuration files are located in the `config/` directory and use YAML format for easy reading and modification.

## Configuration Files

### 1. Credentials (`credentials.yaml`)
```yaml
# API Keys
hunter_api:
  key: "your_hunter_io_api_key"

# Email Settings
smtp:
  host: "smtp.gmail.com"
  port: 587
  username: "your_email@gmail.com"
  password: "your_app_specific_password"

# Job Platform Credentials
linkedin:
  username: "your_linkedin_username"
  password: "your_linkedin_password"
indeed:
  api_key: "your_indeed_api_key"
```

### 2. Scraping Configuration (`scraping_config.yaml`)
```yaml
global:
  max_jobs_per_source: 100
  request_timeout: 30
  retry_attempts: 3
  retry_delay: 5

sources:
  linkedin:
    enabled: true
    base_url: "https://www.linkedin.com/jobs"
    rate_limit: 60  # requests per minute
    search_radius: 50  # km
    
  indeed:
    enabled: true
    base_url: "https://www.indeed.com"
    rate_limit: 30
    search_radius: 50

  wellfound:
    enabled: true
    base_url: "https://wellfound.com/jobs"
    rate_limit: 40
    
  google_jobs:
    enabled: true
    base_url: "https://www.google.com/jobs"
    rate_limit: 20
```

### 3. Filter Configuration (`filter_config.yaml`)
```yaml
technologies:
  required:
    - React
    - TypeScript
    - Vite
  optional:
    - Node.js
    - Python
    - AWS

experience_levels:
  - Junior
  - Mid-level
  - Senior

locations:
  - Remote
  - São Paulo
  - Rio de Janeiro

exclusion_keywords:
  - internship
  - volunteer
  - unpaid

salary_range:
  min: 80000
  max: 150000
  currency: USD

contract_types:
  - Full-time
  - Contract
```

### 4. Email Configuration (`email_config.yaml`)
```yaml
templates:
  default:
    subject: "Application for {position} at {company}"
    path: "templates/email_templates/default_template.html"
  
  follow_up:
    subject: "Following up on {position} application"
    path: "templates/email_templates/follow_up_template.html"

settings:
  rate_limit: 20  # emails per hour
  retry_attempts: 3
  retry_delay: 300  # seconds
  
attachments:
  resume: "data/resume.pdf"
  cover_letter: "data/cover_letter.pdf"

personalization:
  company_name: true
  position_title: true
  technology_match: true
```

## Setting Up Configuration Files

1. Create Configuration Directory:
```bash
mkdir -p config
```

2. Copy Example Files:
```bash
cp config/example.credentials.yaml config/credentials.yaml
cp config/example.scraping_config.yaml config/scraping_config.yaml
cp config/example.filter_config.yaml config/filter_config.yaml
cp config/example.email_config.yaml config/email_config.yaml
```

3. Edit Configuration Files:
- Update all files with your specific settings
- Keep sensitive information in `credentials.yaml`
- Never commit `credentials.yaml` to version control

## Configuration Best Practices

### Security
1. Use environment variables for sensitive data:
```yaml
smtp:
  password: ${SMTP_PASSWORD}
```

2. Set appropriate file permissions:
```bash
chmod 600 config/credentials.yaml
```

### Performance
1. Adjust rate limits based on your needs:
```yaml
sources:
  linkedin:
    rate_limit: 60  # Increase/decrease based on your requirements
```

2. Configure retry settings:
```yaml
global:
  retry_attempts: 3
  retry_delay: 5
```

### Filtering
1. Prioritize required skills:
```yaml
technologies:
  required:
    - React  # Must have
  optional:
    - Docker # Nice to have
```

2. Use specific exclusion keywords:
```yaml
exclusion_keywords:
  - "no remote"
  - "5+ years required"
```

## Troubleshooting

### Common Issues

1. Rate Limiting
```yaml
# Reduce these values if you're getting blocked
sources:
  linkedin:
    rate_limit: 30  # Reduced from 60
```

2. Email Delivery
```yaml
# Increase retry attempts for unreliable email services
settings:
  retry_attempts: 5
  retry_delay: 600
```

### Validation

The system validates your configuration files on startup. Common validation errors:

1. Missing Required Fields
```yaml
# Required fields example
smtp:
  host: "smtp.gmail.com"  # Required
  port: 587              # Required
  username: "email"      # Required
  password: "pass"       # Required
```

2. Invalid Values
```yaml
# Valid values example
experience_levels:
  - Junior
  - Mid-level
  - Senior
  # Invalid: "Entry Level" (not in predefined list)
```

## Advanced Configuration

### Custom Scrapers
```yaml
custom_sources:
  company_career_page:
    enabled: true
    base_url: "https://company.com/careers"
    parser: "custom_parser.py"
```

### Email Templates
```yaml
templates:
  custom_template:
    subject: "Custom Application for {position}"
    path: "templates/email_templates/custom_template.html"
    variables:
      - position
      - company
      - matching_skills
```

### Logging Configuration
```yaml
logging:
  level: INFO
  format: "%(asctime)s - %(name)s - %(levelname)s - %(message)s"
  file: "logs/application.log"
  max_size: 10MB
  backup_count: 5
``` 