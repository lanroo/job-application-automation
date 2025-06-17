from src.scrapers.google_scraper import GoogleJobsScraper

def main():
    # Initialize the scraper
    scraper = GoogleJobsScraper()
    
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