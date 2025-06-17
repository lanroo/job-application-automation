from src.scrapers.linkedin_scraper import LinkedInScraper
import yaml

def load_credentials():
    with open("config/credentials.yaml", "r") as f:
        return yaml.safe_load(f)

def main():
    # Load credentials
    credentials = load_credentials()
    
    # Initialize the scraper
    scraper = LinkedInScraper(
        username=credentials["linkedin"]["username"],
        password=credentials["linkedin"]["password"]
    )
    
    # Authenticate
    if not scraper.authenticate():
        print("Failed to authenticate with LinkedIn")
        return
    
    # Search for jobs
    print("Searching for Python Developer jobs...")
    jobs = scraper.search_jobs(query="Python Developer", location="Remote")
    
    # Print results
    print(f"\nFound {len(jobs)} jobs:\n")
    
    for i, job in enumerate(jobs, 1):
        print(f"Job {i}:")
        print(f"Title: {job['title']}")
        print(f"Company: {job['company']}")
        print(f"Location: {job['location']}")
        print(f"URL: {job['url']}")
        print(f"Description: {job['description'][:200]}...")  # Show first 200 chars
        print("-" * 80)
        print()

if __name__ == "__main__":
    main() 