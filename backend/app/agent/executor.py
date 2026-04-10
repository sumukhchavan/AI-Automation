"""
Execution Engine — aggregates data from all services and generates outputs.
Handles: plan creation, advisory generation, harvest calendar.
"""
import uuid
from datetime import datetime, timedelta
from typing import List

from app.models import (
    FarmProfile, FarmPlan, Subtask, AdaptationEvent,
    AdvisoryResponse, SeasonMode
)
from app.agent.decomposer import decompose, _select_crops, _crop_revenues, get_crop_allocation
from app.agent.planner import compute_financials, generate_forecast
from app.services import weather as weather_svc, market as market_svc, ndvi as ndvi_svc


def create_plan(profile: FarmProfile) -> FarmPlan:
    """Full plan creation pipeline."""
    plan_id = str(uuid.uuid4())

    # 1. Decompose into subtasks
    subtasks: List[Subtask] = decompose(profile)

    # 2. Calculate financials
    total_cost, projected_revenue, projected_profit, water_savings = compute_financials(profile)

    # 3. Generate forecast
    forecast = generate_forecast(profile, total_cost, projected_revenue, water_savings)

    # 4. Overall confidence
    overall_confidence = round(
        sum(s.confidence for s in subtasks) / len(subtasks), 1
    )

    return FarmPlan(
        id=plan_id,
        profile=profile,
        subtasks=subtasks,
        forecast=forecast,
        adaptations=[],
        overall_confidence=overall_confidence,
        total_cost=total_cost,
        projected_revenue=projected_revenue,
        projected_profit=projected_profit,
        water_savings_pct=water_savings,
        status="active",
        days_elapsed=0,
        created_at=datetime.utcnow().isoformat(),
        updated_at=datetime.utcnow().isoformat(),
    )


def generate_advisory(plan: FarmPlan, channel: str = "whatsapp") -> AdvisoryResponse:
    """Generate a WhatsApp/SMS ready advisory message."""
    crops = _select_crops(plan.profile)
    allocation = get_crop_allocation(crops, plan.profile.size_acres)
    crop_lines = "\n".join(
        f"   🌾 {crop.capitalize()}: {acres} acres" for crop, acres in allocation.items()
    )

    # Current weather
    wx = weather_svc.get_weather_for_day(max(1, plan.days_elapsed))
    market = market_svc.get_prices(max(1, plan.days_elapsed))

    market_lines = []
    for crop in crops:
        if crop in market:
            m = market[crop]
            market_lines.append(f"   💰 {m['crop']}: ₹{m['price_per_qtl']}/qtl {m['trend']}")
    market_str = "\n".join(market_lines)

    # Recent adaptations
    recent = plan.adaptations[:2] if plan.adaptations else []
    adapt_lines = "\n".join(f"   ⚠️ {a.description[:80]}..." for a in recent) if recent else "   ✅ No changes — plan on track"

    message = f"""🌱 *AgriForge AI Advisory* 🌱
━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📍 Farm: {plan.profile.name} | {plan.profile.location}
📅 Day {plan.days_elapsed}/90 | Season: {plan.profile.season}

🌾 *Crop Plan:*
{crop_lines}

🌦️ *Today's Weather ({plan.profile.location}):*
   🌡️ Temp: {wx['temp_avg_c']}°C | 💧 Rain: {wx['rainfall_mm']}mm
   💨 Wind: {wx['wind_speed_kmh']} km/h | ☁️ Cloud: {wx['cloud_cover_pct']}%

💹 *Market Prices (Tumkur APMC):*
{market_str}

📊 *Season Forecast:*
   Projected Profit: ₹{plan.projected_profit:,.0f}
   Water Savings: {plan.water_savings_pct:.0f}%
   Confidence: {plan.overall_confidence:.0f}%

🔄 *Recent AI Adaptations:*
{adapt_lines}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🤖 Powered by AgriForge AI | agriforge.in
📞 Kisan Call Centre: 1800-180-1551"""

    return AdvisoryResponse(
        plan_id=plan.id,
        channel=channel,
        message=message,
        generated_at=datetime.utcnow().isoformat(),
    )


def get_dashboard_extras(plan: FarmPlan) -> dict:
    """Supplementary data for dashboard: NDVI, weather, market."""
    ndvi_series = ndvi_svc.get_ndvi_series(lat=plan.profile.lat, lng=plan.profile.lng)
    current_weather = weather_svc.get_weather_forecast(days=7, start_day=max(1, plan.days_elapsed))
    market_prices = market_svc.get_prices(day=max(1, plan.days_elapsed))
    latest_ndvi = ndvi_svc.get_ndvi_for_day(max(1, plan.days_elapsed), plan.profile.lat, plan.profile.lng)

    return {
        "ndvi_series": ndvi_series,
        "current_weather": current_weather,
        "market_prices": list(market_prices.values()),
        "latest_ndvi": latest_ndvi,
    }
