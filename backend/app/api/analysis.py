from fastapi import APIRouter, HTTPException
from app.models.schemas import AnalysisRequest, AnalysisResponse
import random

router = APIRouter()

@router.post("/analyze", response_model=AnalysisResponse)
async def analyze_company(request: AnalysisRequest):
    """
    Analyze a company's ethical standing based on input parameters.
    """
    from app.services.news_service import news_service
    from app.services.data_loader import data_loader
    from app.models.schemas import NormalizedIncident
    from app.services.history_service import history_service

    # 1. Fetch Data from all sources
    # Use the company name as primary, add industry keywords for context
    # We avoid forcing country in quotes to keep results broad but relevant
    news_articles = news_service.fetch_articles(request.company)
    
    # If no results for just company, try with industry context
    if not news_articles:
        news_articles = news_service.fetch_articles(f"{request.company} {request.industry}")
    
    ngo_reports = data_loader.get_ngo_reports(request.company)
    legal_cases = data_loader.get_legal_cases(request.company)

    # 2. Normalize News Data & Apply AI
    from app.services.ai_service import ai_service
    
    normalized_news = []
    # Limit AI processing to top 4 articles (increased from 3)
    for i, art in enumerate(news_articles):
        # Default props
        severity = "Medium"
        flag_type = "Unknown"
        category = "General"
        ai_summary = art.description
        
        # Run AI on first 4 articles
        if i < 4 and art.description:
            # We provide industry/country context to AI for better classification
            ai_result = ai_service.analyze_text(f"Company: {request.company}, Country: {request.country}, Industry: {request.industry}. Context: {art.title}. {art.description}")
            severity = ai_result.get("severity", severity)
            flag_type = ai_result.get("flag_type", flag_type)
            category = ai_result.get("category", category)
            ai_summary = ai_result.get("summary", ai_summary)

        normalized_news.append(NormalizedIncident(
            title=art.title,
            description=art.description,
            date=art.published_at[:10] if art.published_at else "",
            source=art.source,
            type="News",
            url=art.url,
            severity=severity,
            flag_type=flag_type,
            category=category,
            ai_summary=ai_summary
        ))
    
    # 3. Combine All Incidents
    all_incidents = normalized_news + ngo_reports + legal_cases
    
    # Sort by date (descending)
    all_incidents.sort(key=lambda x: x.date, reverse=True)

    # 4. Generate Score (Algorithmic)
    from app.services.scoring_service import calculate_risk_score
    
    score_result = calculate_risk_score(all_incidents)
    
    # UNIQUE: If no individual company data is found, apply an industry-based risk floor
    # This ensures the "Country" and "Industry" inputs actually affect the score even if the company is new
    if not all_incidents:
        # Example logic: Fashion/Textiles in developing regions might start at 70 instead of 100
        if request.industry in ["Fashion & Textiles", "Manufacturing"]:
            score_result["score"] -= 15
            score_result["risk_level"] = "Medium"

    # 5. Generate Final Report
    from app.services.report_generator import report_generator
    
    report_data = report_generator.generate_report(
        request.company,
        request.country,
        request.industry,
        score_result, 
        all_incidents
    )

    result = AnalysisResponse(
        company=request.company,
        industry=request.industry,
        ethical_score={
            "score": score_result["score"],
            "risk_level": score_result["risk_level"]
        },
        summary=f"Analysis for {request.company} ({request.industry}) in {request.country}.",
        report={
            "summary": report_data["summary"],
            "risk_label": score_result["risk_level"],
            "bullet_insights": report_data["key_insights"]["top_concerns"],
            "generated_by": report_data["generated_by"]
        },
        recent_issues=[i.title for i in all_incidents[:3]],
        incidents=all_incidents,
        sources=list(set([i.source for i in all_incidents]))[:5]
    )

    # Persistence: Save to MongoDB
    await history_service.save_analysis(result)

    return result

@router.get("/history")
async def get_analysis_history(limit: int = 10):
    """Fetch the latest analysis reports from history."""
    from app.services.history_service import history_service
    return await history_service.get_history(limit=limit)

@router.get("/history/{company}")
async def get_company_history(company: str):
    """Fetch history for a specific company."""
    from app.services.history_service import history_service
    return await history_service.get_company_history(company)
