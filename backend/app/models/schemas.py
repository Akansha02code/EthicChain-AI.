from pydantic import BaseModel
from typing import List, Optional

# --- Request Models ---
class AnalysisRequest(BaseModel):
    company: str
    country: str
    industry: str

# --- Response Models ---
class EthicalScore(BaseModel):
    score: int
    risk_level: str

class NewsArticle(BaseModel):
    title: str
    description: Optional[str] = None
    published_at: str
    source: str
    url: str

class NormalizedIncident(BaseModel):
    title: str
    description: Optional[str] = None
    date: str
    source: str
    type: str  # "News", "NGO Report", "Legal Case"
    url: Optional[str] = None
    severity: Optional[str] = "Unknown"  # Low, Medium, High, Critical
    
    # AI Enrichment Fields
    flag_type: Optional[str] = None 
    category: Optional[str] = None
    ai_summary: Optional[str] = None

class CompanyReport(BaseModel):
    summary: str
    risk_label: str
    bullet_insights: List[str]
    generated_by: str  # "AI" or "Template"

class AnalysisResponse(BaseModel):
    company: str
    industry: str
    ethical_score: EthicalScore
    summary: str
    report: CompanyReport
    recent_issues: List[str] = []
    incidents: List[NormalizedIncident] = []
    sources: List[str] = []
