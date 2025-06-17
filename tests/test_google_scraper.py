import pytest
from src.scrapers.google_scraper import GoogleJobsScraper

def test_google_jobs_search():
    scraper = GoogleJobsScraper()
    jobs = scraper.search_jobs(query="Python Developer", location="Remote")
    
    assert isinstance(jobs, list)
    if jobs:  # If any jobs were found
        job = jobs[0]
        assert "title" in job
        assert "company" in job
        assert "location" in job
        assert "description" in job
        assert "url" in job 