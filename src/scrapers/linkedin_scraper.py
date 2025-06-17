"""
LinkedIn job scraper implementation.
"""

import asyncio
import json
import logging
from datetime import datetime
from typing import Dict, List, Optional, Any
from urllib.parse import urlencode
import time

import aiohttp
from bs4 import BeautifulSoup
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.common.keys import Keys
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
from selenium.common.exceptions import TimeoutException, NoSuchElementException

from .base_scraper import (
    BaseScraper,
    JobListing,
    JobDetails,
    ContactInfo,
    ScrapingError,
    RateLimitError,
    AuthenticationError
)

logger = logging.getLogger(__name__)

class LinkedInScraper(BaseScraper):
    """LinkedIn job scraper implementation."""

    BASE_URL = "https://www.linkedin.com"
    SEARCH_URL = f"{BASE_URL}/jobs/search"
    LOGIN_URL = f"{BASE_URL}/login"
    
    def __init__(self, username: str, password: str):
        """
        Initialize LinkedIn scraper.

        Args:
            username (str): LinkedIn username
            password (str): LinkedIn password
        """
        super().__init__()
        self.username = username
        self.password = password
        self.base_url = "https://www.linkedin.com"
        self.driver = None
        self.session = None
        self.headers = {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
        }

    def _init_driver(self):
        """Initialize the Selenium WebDriver"""
        options = webdriver.ChromeOptions()
        options.add_argument("--headless")  # Run in headless mode
        options.add_argument("--no-sandbox")
        options.add_argument("--disable-dev-shm-usage")
        self.driver = webdriver.Chrome(options=options)

    def authenticate(self) -> bool:
        """
        Authenticate with LinkedIn
        
        Returns:
            bool: True if authentication was successful, False otherwise
        """
        try:
            if not self.driver:
                self._init_driver()
                
            # Go to LinkedIn login page
            self.driver.get(self.LOGIN_URL)
            
            # Wait for username field and enter username
            username_field = WebDriverWait(self.driver, 10).until(
                EC.presence_of_element_located((By.ID, "username"))
            )
            username_field.send_keys(self.username)
            
            # Enter password
            password_field = self.driver.find_element(By.ID, "password")
            password_field.send_keys(self.password)
            
            # Click login button
            password_field.send_keys(Keys.RETURN)
            
            # Wait for successful login (check for feed presence)
            WebDriverWait(self.driver, 10).until(
                EC.presence_of_element_located((By.ID, "global-nav"))
            )
            
            return True
            
        except (TimeoutException, NoSuchElementException) as e:
            print(f"Authentication failed: {e}")
            return False

    def search_jobs(self, query: str, location: str = "") -> List[Dict[str, Any]]:
        """
        Search for jobs on LinkedIn
        
        Args:
            query: Job search query
            location: Location for the job search
            
        Returns:
            List of job listings
        """
        try:
            # Go to LinkedIn Jobs
            self.driver.get(f"{self.base_url}/jobs")
            
            # Wait for and click the search box
            search_box = WebDriverWait(self.driver, 10).until(
                EC.presence_of_element_located((By.CLASS_NAME, "jobs-search-box__text-input"))
            )
            search_box.clear()
            search_box.send_keys(query)
            
            if location:
                # Find and fill location field
                location_box = self.driver.find_elements(By.CLASS_NAME, "jobs-search-box__text-input")[1]
                location_box.clear()
                location_box.send_keys(location)
            
            # Submit search
            search_box.send_keys(Keys.RETURN)
            
            # Wait for results to load
            time.sleep(3)
            
            # Get the page source and parse jobs
            return self.scrape_jobs(self.driver.page_source)
            
        except Exception as e:
            print(f"Error searching jobs: {e}")
            return []

    def scrape_jobs(self, html_content: str) -> List[Dict[str, Any]]:
        """
        Extract job listings from HTML content
        
        Args:
            html_content: HTML content to parse
            
        Returns:
            List of job listings
        """
        jobs = []
        
        try:
            # Find all job cards
            job_cards = self.driver.find_elements(By.CLASS_NAME, "job-card-container")
            
            for card in job_cards:
                try:
                    # Extract job information
                    title = card.find_element(By.CLASS_NAME, "job-card-list__title").text
                    company = card.find_element(By.CLASS_NAME, "job-card-container__company-name").text
                    location = card.find_element(By.CLASS_NAME, "job-card-container__metadata-item").text
                    
                    # Get job URL
                    url = card.find_element(By.CLASS_NAME, "job-card-list__title").get_attribute("href")
                    
                    # Get job description by clicking the job and waiting for details
                    card.click()
                    time.sleep(1)  # Wait for description to load
                    
                    try:
                        description = WebDriverWait(self.driver, 5).until(
                            EC.presence_of_element_located((By.CLASS_NAME, "jobs-description"))
                        ).text
                    except TimeoutException:
                        description = "Description not available"
                    
                    jobs.append({
                        "title": title,
                        "company": company,
                        "location": location,
                        "description": description,
                        "url": url,
                        "source": "LinkedIn"
                    })
                    
                except NoSuchElementException:
                    continue
                    
            return jobs
            
        except Exception as e:
            print(f"Error scraping jobs: {e}")
            return []

    def parse_job_details(self, job_url: str) -> Optional[Dict[str, Any]]:
        """
        Parse detailed job information from a job posting URL
        
        Args:
            job_url: URL of the job posting
            
        Returns:
            Dictionary containing detailed job information or None if parsing fails
        """
        try:
            self.driver.get(job_url)
            
            # Wait for job details to load
            WebDriverWait(self.driver, 10).until(
                EC.presence_of_element_located((By.CLASS_NAME, "jobs-description"))
            )
            
            # Extract detailed information
            title = self.driver.find_element(By.CLASS_NAME, "jobs-unified-top-card__job-title").text
            company = self.driver.find_element(By.CLASS_NAME, "jobs-unified-top-card__company-name").text
            location = self.driver.find_element(By.CLASS_NAME, "jobs-unified-top-card__bullet").text
            description = self.driver.find_element(By.CLASS_NAME, "jobs-description").text
            
            # Try to get additional details
            try:
                details = self.driver.find_elements(By.CLASS_NAME, "jobs-unified-top-card__job-insight")
                workplace_type = details[0].text if details else "Not specified"
                job_type = details[1].text if len(details) > 1 else "Not specified"
            except NoSuchElementException:
                workplace_type = "Not specified"
                job_type = "Not specified"
            
            return {
                "title": title,
                "company": company,
                "location": location,
                "description": description,
                "workplace_type": workplace_type,
                "job_type": job_type,
                "url": job_url,
                "source": "LinkedIn"
            }
            
        except Exception as e:
            print(f"Error parsing job details: {e}")
            return None

    async def close(self):
        """Close the session."""
        if self.driver:
            self.driver.quit()
        if self.session:
            await self.session.close()
            self.session = None 