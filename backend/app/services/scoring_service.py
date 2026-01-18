from datetime import datetime
from typing import List
from app.models.schemas import NormalizedIncident

def calculate_time_weight(date_str: str) -> float:
    """
    Calculate weight based on recency.
    - < 12 months: 1.0
    - 12-24 months: 0.7
    - > 24 months: 0.3
    - Invalid/Missing date: 0.5 (Conservative default)
    """
    if not date_str:
        return 0.5
        
    try:
        # Flexible date parsing (handles YYYY-MM-DD or YYYY-MM-DDTHH:MM:SS)
        incident_date = datetime.fromisoformat(date_str.split("T")[0])
    except ValueError:
        return 0.5 # Default if date format error

    now = datetime.now()
    days_diff = (now - incident_date).days
    
    if days_diff < 365:
        return 1.0
    elif days_diff < 730:
        return 0.7
    else:
        return 0.3

def calculate_risk_score(incidents: List[NormalizedIncident]) -> dict:
    """
    Compute Final Risk Score based on weighted Red vs Green flags.
    
    Returns:
        {
            "score": int (0-100, where 100 is best/safest),
            "risk_level": "Low" | "Medium" | "High" | "Critical"
        }
    """
    
    # Base "safe" score. We subtract risk from this.
    base_score = 100.0 
    
    # Impact Points per severity
    severity_map = {
        "Low": 5,
        "Medium": 10,
        "High": 20,
        "Critical": 40,
        "Unknown": 5
    }

    weighted_risk_points = 0.0
    weighted_mitigation_points = 0.0

    for inc in incidents:
        weight = calculate_time_weight(inc.date)
        
        # Determine Severity Points
        points = severity_map.get(inc.severity, 5)
        
        # NGO Reports and Legal cases without explicit "Green Flag" are typically negative
        is_red_flag = True
        
        # Check AI flag (if available) or basic logic
        if inc.flag_type == "Green Flag":
            is_red_flag = False
        elif inc.flag_type == "Red Flag":
            is_red_flag = True
        else:
            # Fallback for non-AI items (Legal/NGO usually negative)
            # If it's a "Sustainability Report" it might be positive, 
            # but usually we are looking for VIOLATIONS in this app.
            # We assume "Negative" unless proven otherwise for "Incidents".
            is_red_flag = True

        if is_red_flag:
            weighted_risk_points += (points * weight)
        else:
            # Green flags mitigate the risk (add back to score, or reduce risk points)
            weighted_mitigation_points += (points * weight)

    # Formula: Final Score = 100 - (Risk - Mitigation)
    # We purposefully make it hard to get 100 if there are ANY incidents.
    final_score = base_score - (weighted_risk_points - weighted_mitigation_points)
    
    # Clamp between 0 and 100
    final_score = max(0.0, min(100.0, final_score))
    
    # Classification
    if final_score >= 80:
        risk_level = "Low"
    elif final_score >= 60:
        risk_level = "Medium"
    elif final_score >= 40:
        risk_level = "High"
    else:
        risk_level = "Critical"
        
    return {
        "score": int(final_score),
        "risk_level": risk_level,
        "debug": {
            "risk_points": weighted_risk_points,
            "mitigation_points": weighted_mitigation_points
        }
    }
