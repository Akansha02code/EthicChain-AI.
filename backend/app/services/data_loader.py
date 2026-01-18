import json
import logging
import os
from typing import List
from app.models.schemas import NormalizedIncident

logger = logging.getLogger(__name__)

class DataLoaderService:
    """
    Service to load and filter local JSON data (NGO reports, Legal cases).
    """
    
    # Path relative to where the app is run (usually backend root)
    DATA_DIR = "data"

    def __init__(self):
        self.ngo_reports_path = os.path.join(self.DATA_DIR, "ngo_reports.json")
        self.legal_cases_path = os.path.join(self.DATA_DIR, "legal_cases.json")

    def _load_json(self, path: str) -> List[dict]:
        if not os.path.exists(path):
            logger.warning(f"Data file not found: {path}")
            return []
        try:
            with open(path, "r", encoding="utf-8") as f:
                return json.load(f)
        except Exception as e:
            logger.error(f"Error loading {path}: {e}")
            return []

    def get_ngo_reports(self, company_name: str) -> List[NormalizedIncident]:
        """Load and filter NGO reports."""
        raw_data = self._load_json(self.ngo_reports_path)
        normalized = []
        
        for item in raw_data:
            # Simple substring match (case-insensitive)
            if company_name.lower() in item.get("company", "").lower():
                incident = NormalizedIncident(
                    title=item.get("title", "Unknown Report"),
                    description=item.get("summary"),
                    date=item.get("published_at", ""),
                    source=item.get("source", "Unknown NGO"),
                    type="NGO Report",
                    url=item.get("url"),
                    severity=item.get("risk_level", "Medium")
                )
                normalized.append(incident)
        return normalized

    def get_legal_cases(self, company_name: str) -> List[NormalizedIncident]:
        """Load and filter Legal cases."""
        raw_data = self._load_json(self.legal_cases_path)
        normalized = []
        
        for item in raw_data:
            if company_name.lower() in item.get("company", "").lower():
                incident = NormalizedIncident(
                    title=item.get("title", "Legal Case"),
                    description=f"{item.get('description')} (Status: {item.get('status')})",
                    date=item.get("filing_date", ""),
                    source=f"Court Record ({item.get('jurisdiction')})",
                    type="Legal Case",
                    url=item.get("url"),
                    severity="High" # Assume legal cases are generally high risk
                )
                normalized.append(incident)
        return normalized

data_loader = DataLoaderService()
