from typing import List, Dict, Any, Optional
import requests
from bs4 import BeautifulSoup
from .base_scraper import BaseScraper

class GoogleJobsScraper(BaseScraper):
    def __init__(self):
        super().__init__()
        self.base_url = "https://www.google.com/search"
        self.headers = {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36"
        }

    def authenticate(self) -> bool:
        """
        Google Jobs doesn't require authentication
        """
        return True

    def search_jobs(self, query: str, location: str = "") -> List[Dict[str, Any]]:
        """
        Search for jobs on Google Jobs
        
        Args:
            query: Job search query
            location: Location for the job search
            
        Returns:
            List of job listings
        """
        search_query = f"{query} jobs"
        if location:
            search_query += f" in {location}"
            
        params = {
            "q": search_query,
            "ibp": "htl;jobs",  # This parameter tells Google to show job results
            "hl": "en"  # Set language to English
        }
        
        try:
            response = requests.get(self.base_url, params=params, headers=self.headers)
            response.raise_for_status()
            return self.scrape_jobs(response.text)
            
        except requests.RequestException as e:
            print(f"Error fetching jobs: {e}")
            return []

    def scrape_jobs(self, html_content: str) -> List[Dict[str, Any]]:
        """
        Extract job listings from HTML content
        
        Args:
            html_content: HTML content to parse
            
        Returns:
            List of job listings
        """
        soup = BeautifulSoup(html_content, "html.parser")
        job_listings = []
        
        # Find all job cards
        job_cards = soup.find_all("div", class_="g")
        
        for card in job_cards:
            job = self._parse_job_card(card)
            if job:
                job_listings.append(job)
        
        return job_listings

    def parse_job_details(self, job_url: str) -> Optional[Dict[str, Any]]:
        """
        Parse detailed job information from a job posting URL
        
        Args:
            job_url: URL of the job posting
            
        Returns:
            Dictionary containing detailed job information or None if parsing fails
        """
        try:
            response = requests.get(job_url, headers=self.headers)
            response.raise_for_status()
            
            soup = BeautifulSoup(response.text, "html.parser")
            
            # This is a basic implementation since Google Jobs usually redirects to the actual job posting
            return {
                "url": job_url,
                "full_description": soup.get_text(),
                "source": "Google Jobs"
            }
            
        except requests.RequestException as e:
            print(f"Error fetching job details: {e}")
            return None
            
    def _parse_job_card(self, card: BeautifulSoup) -> Optional[Dict[str, Any]]:
        """
        Parse a job card from Google Jobs search results
        
        Args:
            card: BeautifulSoup object representing a job card
            
        Returns:
            Dictionary containing job information or None if parsing fails
        """
        try:
            # Find the main link containing job title
            title_link = card.find("a")
            if not title_link:
                return None
                
            title = title_link.get_text().strip()
            url = title_link.get("href", "")
            
            # Try to find company name and location
            details = card.find_all("div", class_="VuuXrf")
            company = details[0].get_text().strip() if details else "Unknown Company"
            location = details[1].get_text().strip() if len(details) > 1 else "Location not specified"
            
            # Try to get description snippet
            description = card.find("div", class_="VwiC3b").get_text().strip() if card.find("div", class_="VwiC3b") else ""
            
            return {
                "title": title,
                "company": company,
                "location": location,
                "description": description,
                "url": url,
                "source": "Google Jobs"
            }
            
        except Exception as e:
            print(f"Error parsing job card: {e}")
            return None 