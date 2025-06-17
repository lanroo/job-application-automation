# Job Application Automation

An automated system for job searching and application management, built with Python.

## Features

- Multi-platform job scraping (LinkedIn, Indeed, Wellfound, Google Jobs)
- Configurable job filtering based on:
  - Technologies (required/preferred)
  - Experience level
  - Location preferences
  - Salary requirements
  - Company preferences
  - Remote work options
- Automated email management for applications and follow-ups
- Application tracking and duplicate prevention
- Contact information extraction
- Comprehensive logging

## Setup

1. Create and activate a virtual environment:
```bash
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

2. Install dependencies:
```bash
pip install -r requirements.txt
```

3. Configure credentials:
- Copy `config/example.credentials.yaml` to `config/credentials.yaml`
- Update with your credentials for:
  - LinkedIn
  - Indeed
  - Email (SMTP)
  - Hunter.io API (optional)

4. Configure job preferences:
- Update `config/filter_config.yaml` with your preferences
- Adjust `config/email_config.yaml` for email templates
- Modify `config/scraping_config.yaml` for scraping settings

## Usage

1. Run job search:
```bash
python scripts/test_linkedin.py  # For LinkedIn jobs
python scripts/test_scraper.py   # For Google Jobs
```

2. Check results in the terminal output

## Project Structure

```
├── config/                 # Configuration files
├── docs/                  # Documentation
├── scripts/               # Utility scripts
├── src/                   # Source code
│   ├── scrapers/         # Job platform scrapers
│   ├── filters/          # Job filtering logic
│   ├── database/         # Database models and manager
│   ├── email/           # Email handling
│   └── utils/           # Utility functions
├── templates/             # Email templates
├── tests/                # Test files
└── requirements.txt      # Python dependencies
```

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details. 