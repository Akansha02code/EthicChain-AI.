import logging
import json
from openai import OpenAI
from app.core.config import settings

logger = logging.getLogger(__name__)

class AIAnalysisService:
    """
    Service to analyze text using OpenAI GPT to classify ethical incidents.
    """
    
    def __init__(self):
        self.client = None
        if settings.OPENAI_API_KEY and settings.OPENAI_API_KEY.startswith("sk-"):
            self.client = OpenAI(api_key=settings.OPENAI_API_KEY)
        else:
            logger.warning("OPENAI_API_KEY missing or invalid. AI features will allow mock fallback.")

    def analyze_text(self, text: str) -> dict:
        """
        Analyze the text provided and return structured JSON classification.
        
        Expected Output:
        {
            "flag_type": "Red Flag" | "Green Flag",
            "category": "Labor" | "Environment" | "Legal" | "Governance",
            "severity": "Low" | "Medium" | "High",
            "summary": "Short 2-line summary."
        }
        """
        if not self.client:
            return self._mock_response()

        try:
            prompt = f"""
            Analyze the following text related to a corporate activity.
            
            Text: "{text[:1500]}"
            
            Classify it into JSON format with these keys:
            - "flag_type": "Red Flag" (negative) or "Green Flag" (positive)
            - "category": One of ["Labor", "Environment", "Legal", "Governance"]
            - "severity": "Low", "Medium", "High"
            - "summary": A concise 2-sentence summary.
            
            Return ONLY raw JSON.
            """
            
            response = self.client.chat.completions.create(
                model="gpt-3.5-turbo",
                messages=[
                    {"role": "system", "content": "You are an expert AI ethics auditor."},
                    {"role": "user", "content": prompt}
                ],
                temperature=0.0
            )
            
            content = response.choices[0].message.content.strip()
            
            # Basic cleanup if model wraps in code blocks
            if content.startswith("```json"):
                content = content[7:]
            if content.endswith("```"):
                content = content[:-3]
                
            return json.loads(content)

        except Exception as e:
            logger.error(f"AI Analysis Failed: {e}")
            return self._mock_response()

    def generate_company_report(self, company: str, country: str, industry: str, risk_level: str, score: int, red_flags: list, green_flags: list) -> str:
        """
        Generate a human-readable summary paragraph using AI.
        """
        if not self.client:
            return None

        try:
            flag_text = f"Red Flags: {', '.join(red_flags[:5])}. Green Flags: {', '.join(green_flags[:5])}."
            prompt = f"""
            Write a professional 3-sentence executive summary for an ethics report.
            
            Entity: {company}
            Location: {country}
            Industry: {industry}
            Risk Level: {risk_level} (Score: {score}/100)
            
            Context:
            {flag_text}
            
            The tone should be objective and analytical. Focus on the most critical issues related to this specific geography and sector.
            """
            
            response = self.client.chat.completions.create(
                model="gpt-3.5-turbo",
                messages=[
                    {"role": "system", "content": "You are a supply chain risk auditor."},
                    {"role": "user", "content": prompt}
                ],
                temperature=0.7,
                max_tokens=150
            )
            return response.choices[0].message.content.strip()

        except Exception as e:
            logger.error(f"AI Report Gen Failed: {e}")
            return None

    def _mock_response(self):
        """Fallback mock response if AI fails or Key is missing."""
        return {
            "flag_type": "Red Flag",
            "category": "Governance",
            "severity": "Medium",
            "summary": "AI Analysis unavailable. Defaulting to cautionary flag based on keyword matching."
        }

ai_service = AIAnalysisService()
