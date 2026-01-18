from typing import List, Dict, Any
from app.services.ai_service import ai_service
from app.models.schemas import NormalizedIncident

class ReportGeneratorService:
    """
    Service to generate executive summaries via AI or Deterministic Templates.
    """

    def generate_report(self, company: str, country: str, industry: str, score_data: dict, incidents: List[NormalizedIncident]) -> Dict[str, Any]:
        """
        Generate the final report content.
        """
        risk_level = score_data["risk_level"]
        score = score_data["score"]
        
        # 1. Extract Insights
        red_flags = []
        green_flags = []
        
        for inc in incidents:
            is_bad = True
            if inc.severity == "Low": is_bad = False
            if inc.flag_type == "Green Flag": is_bad = False
            
            label = inc.title
            if inc.type == "Legal Case": label = f"Legal: {inc.title}"
            
            if is_bad:
                red_flags.append(label)
            else:
                green_flags.append(label)

        # 2. Try AI Generation
        ai_summary = ai_service.generate_company_report(
            company, country, industry, risk_level, score, red_flags, green_flags
        )
        
        if ai_summary:
            summary_text = ai_summary
            generated_by = "AI"
        else:
            # 3. Fallback Template
            summary_text = self._template_fallback(company, country, industry, risk_level, score, red_flags)
            generated_by = "Template"
            
        return {
            "summary": summary_text,
            "generated_by": generated_by,
            "key_insights": {
                "red_flags_count": len(red_flags),
                "green_flags_count": len(green_flags),
                "top_concerns": red_flags[:3]
            }
        }

    def _template_fallback(self, company: str, country: str, industry: str, risk_level: str, score: int, red_flags: List[str]) -> str:
        """Deterministic template generator."""
        base = f"{company} (Sector: {industry}, Region: {country}) has been identified as a {risk_level} Risk entity with an ethical score of {score}/100. "
        
        if not red_flags:
            return base + f"No major negative incidents have been detected for this entity in {country}."
            
        flag_text = "; ".join(red_flags[:2])
        if len(red_flags) > 2:
            flag_text += f", and {len(red_flags)-2} other concerns"
            
        return base + f"Analysis highlights critical issues regarding: {flag_text}."

report_generator = ReportGeneratorService()
