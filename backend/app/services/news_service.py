from datetime import datetime, timedelta
import requests
import logging
from typing import List
from app.core.config import settings
from app.models.schemas import NewsArticle

logger = logging.getLogger(__name__)

class NewsService:
    """
    Service to fetch ethical-related news articles using NewsAPI.
    """
    BASE_URL = "https://newsapi.org/v2/everything"
    
    def __init__(self):
        self.api_key = settings.NEWS_API_KEY
        if not self.api_key:
            logger.warning("NEWS_API_KEY is not set. News fetching will fail.")

    def fetch_articles(self, company: str) -> List[NewsArticle]:
        """
        Fetch articles for a company related to ethical issues 
        (labor, environment, violation, fine) from the last 24 months.
        """
        if not self.api_key:
            return []

        # 1. Construct Query
        # "Unit Corp" AND (labor OR environment OR violation OR fine)
        # Using quotes around company name to ensure exact match usually helps, 
        # but for broad matches we might leave them off.
        query = f'"{company}" AND (labor OR environment OR violation OR fine)'
        
        # 2. Date Range (Last 24 months)
        # Note: Free NewsAPI plan is limited to 1 month. 
        # Paid plans support up to 2 years? (Actually Developer is 1mo, Business is further).
        # We will request 24 months, but the API might truncate or error if the plan doesn't support it.
        two_years_ago = (datetime.now() - timedelta(days=730)).strftime("%Y-%m-%d")
        
        params = {
            "q": query,
            "from": two_years_ago,
            "sortBy": "relevancy",
            "language": "en",
            "apiKey": self.api_key,
            "pageSize": 10  # Limit to top 10 for relevance
        }

        try:
            response = requests.get(self.BASE_URL, params=params, timeout=10)
            data = response.json()

            if response.status_code != 200:
                logger.error(f"NewsAPI Error: {data.get('message', 'Unknown error')}")
                # Fallback: If 24 months is too long for the plan (426 Upgrade Required), 
                # we could retry without the date param to get the default (1 month).
                if response.status_code == 426: 
                    logger.info("Retrying with default date range (Plan limit fallback)...")
                    params.pop("from")
                    response = requests.get(self.BASE_URL, params=params, timeout=10)
                    data = response.json()
                    if response.status_code != 200:
                        return []
                else:
                    return []

            articles_data = data.get("articles", [])
            
            # Map to Domain Model
            results = []
            for item in articles_data:
                # Filter out [Removed] articles
                if item.get("title") == "[Removed]":
                    continue
                    
                article = NewsArticle(
                    title=item.get("title", "No Title"),
                    description=item.get("description"),
                    published_at=item.get("publishedAt", ""),
                    source=item.get("source", {}).get("name", "Unknown"),
                    url=item.get("url", "")
                )
                results.append(article)
                
            return results

        except Exception as e:
            logger.error(f"Failed to fetch news: {e}")
            return []

news_service = NewsService()
