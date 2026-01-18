from datetime import datetime
from typing import List, Optional
import logging
from app.core.database import db
from app.models.schemas import AnalysisResponse

logger = logging.getLogger(__name__)

class HistoryService:
    """
    Service to store and retrieve analysis results from MongoDB.
    """
    
    COLLECTION_NAME = "analysis_history"

    async def save_analysis(self, analysis: AnalysisResponse):
        """Save a new analysis result to history."""
        try:
            # Convert analysis model to dict and add timestamp
            data = analysis.model_dump()
            data["timestamp"] = datetime.utcnow().isoformat()
            
            await db.db[self.COLLECTION_NAME].insert_one(data)
            logger.info(f"Analysis for {analysis.company} saved to MongoDB.")
        except Exception as e:
            logger.error(f"Failed to save history: {e}")

    async def get_history(self, limit: int = 20) -> List[dict]:
        """Fetch the most recent analysis reports."""
        try:
            cursor = db.db[self.COLLECTION_NAME].find().sort("timestamp", -1).limit(limit)
            results = await cursor.to_list(length=limit)
            
            # Clean up MongoDB _id for JSON serializability
            for res in results:
                res["_id"] = str(res["_id"])
            return results
        except Exception as e:
            logger.error(f"Failed to fetch history: {e}")
            return []

    async def get_company_history(self, company: str) -> List[dict]:
        """Fetch history for a specific company."""
        try:
            cursor = db.db[self.COLLECTION_NAME].find({"company": {"$regex": company, "$options": "i"}}).sort("timestamp", -1)
            results = await cursor.to_list(length=50)
            
            for res in results:
                res["_id"] = str(res["_id"])
            return results
        except Exception as e:
            logger.error(f"Failed to fetch company history: {e}")
            return []

history_service = HistoryService()
