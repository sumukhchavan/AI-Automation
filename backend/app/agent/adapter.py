"""
Adaptive Learning & Replanning Module — detects deviations (weather/price events)
and replans affected subtask branches with human-readable explanations.
"""
from typing import List, Tuple
from copy import deepcopy
from datetime import datetime
import uuid

from app.models import (
    FarmPlan, Subtask, SubtaskStatus, AdaptationEvent, ForecastDataPoint, SeasonMode
)
from app.agent.decomposer import _select_crops, CROP_PROFILES, get_crop_allocation
from app.services import weather as weather_svc, market as market_svc


# ─── Event handlers ───────────────────────────────────────────────────────────

def handle_event(plan: FarmPlan, event_type: str, severity: float, day: int) -> FarmPlan:
    """
    Main entry point — dispatches to the appropriate replanning handler.
    Returns a mutated copy of the plan with updated subtasks, forecast,
    and a new AdaptationEvent.
    """
    updated = deepcopy(plan)
    updated.days_elapsed = day

    handlers = {
        "drought":        _handle_drought,
        "heavy_rain":     _handle_heavy_rain,
        "cyclone":        _handle_cyclone,
        "price_crash":    _handle_price_crash,
        "pest_outbreak":  _handle_pest_outbreak,
        "good_rain":      _handle_good_rain,
        "price_surge":    _handle_price_surge,
    }

    handler = handlers.get(event_type, _handle_unknown)
    updated, event = handler(updated, severity, day)

    updated.adaptations.insert(0, event)  # newest first
    updated.updated_at = datetime.utcnow().isoformat()

    # Recalculate overall confidence
    confidences = [s.confidence for s in updated.subtasks]
    updated.overall_confidence = round(sum(confidences) / len(confidences), 1)

    return updated


# ─── Drought ──────────────────────────────────────────────────────────────────

def _handle_drought(plan: FarmPlan, severity: float, day: int) -> Tuple[FarmPlan, AdaptationEvent]:
    crops = _select_crops(plan.profile)
    affected = []

    # 1. Reduce water-intensive crop allocation — shift to drought-tolerant
    new_crops = list(crops)
    if "tomato" in new_crops and severity > 0.5:
        new_crops.remove("tomato")
        if "ragi" not in new_crops:
            new_crops.append("ragi")
        if "sunflower" not in new_crops:
            new_crops.append("sunflower")

    # 2. Update irrigation schedule subtask
    for s in plan.subtasks:
        if s.id == "irrigation_schedule":
            s.description = (
                f"⚠️ DROUGHT REPLAN: Reduce irrigation by {int(severity * 40)}%. "
                "Activate soil moisture sensors; irrigate only at 40% FC depletion. "
                "Use mulching to reduce evaporation."
            )
            s.status = SubtaskStatus.replanned
            s.confidence = max(60, s.confidence - severity * 25)
            affected.append(s.id)

    # 3. Flag high-water crops
    for s in plan.subtasks:
        if s.category == "crop" and "tomato" in s.description.lower() and severity > 0.5:
            s.description = "⚠️ Tomato allocation reduced — switching 40% to drought-tolerant Ragi"
            s.status = SubtaskStatus.replanned
            s.confidence = max(65, s.confidence - severity * 20)
            affected.append(s.id)

    # 4. Add emergency water-saving subtask if not present
    drought_id = "emergency_water_conservation"
    if not any(s.id == drought_id for s in plan.subtasks):
        plan.subtasks.append(Subtask(
            id=drought_id,
            name="🚨 Emergency Water Conservation",
            category="water",
            day_start=day,
            day_end=min(90, day + 15),
            status=SubtaskStatus.in_progress,
            confidence=78.0,
            dependencies=["irrigation_schedule"],
            description=(
                f"Drought severity {int(severity*100)}% detected on day {day}. "
                "Apply mulching (paddy straw 5 cm thick), install shade nets, "
                "and switch to deficit irrigation strategy."
            ),
            actions=[
                "Apply paddy straw mulch @ 5 tonne/acre",
                "Reduce irrigation frequency by 40%",
                "Withhold all fertilizer application until soil moisture > 30%",
                "Spray anti-transpirant (Kaolin 5%) on crop canopy",
                "Monitor soil moisture daily at 8 AM",
            ],
            cost_estimate=plan.profile.size_acres * 1500,
        ))
        affected.append(drought_id)

    # 5. Adjust forecast — yield drops, water savings increase
    profit_delta = -plan.projected_profit * 0.15 * severity
    plan.projected_profit += profit_delta
    plan.water_savings_pct = min(45, plan.water_savings_pct + severity * 10)
    _scale_forecast(plan, yield_factor=(1 - 0.20 * severity), day_trigger=day)

    old_crop_str = ", ".join(c.capitalize() for c in crops)
    new_crop_str = ", ".join(c.capitalize() for c in new_crops[:3])

    return plan, AdaptationEvent(
        id=str(uuid.uuid4())[:8],
        trigger="drought",
        description=(
            f"🌵 Drought alert on day {day} (severity {int(severity*100)}%). "
            f"Switched crop mix from [{old_crop_str}] → [{new_crop_str}]. "
            f"Irrigation cut by {int(severity*40)}%. Water savings now {plan.water_savings_pct:.0f}%."
        ),
        affected_tasks=affected,
        timestamp=datetime.utcnow().isoformat(),
        before_summary=f"Crops: {old_crop_str} | Profit: ₹{plan.projected_profit + abs(profit_delta):,.0f}",
        after_summary=f"Crops: {new_crop_str} | Profit: ₹{plan.projected_profit:,.0f} | Water ↓{plan.water_savings_pct:.0f}%",
        profit_delta=round(profit_delta, 2),
        water_delta_pct=round(severity * 10, 1),
        severity="high" if severity > 0.6 else "medium",
    )


# ─── Heavy Rain ───────────────────────────────────────────────────────────────

def _handle_heavy_rain(plan: FarmPlan, severity: float, day: int) -> Tuple[FarmPlan, AdaptationEvent]:
    affected = []

    # Add emergency drainage subtask
    drain_id = "emergency_drainage"
    if not any(s.id == drain_id for s in plan.subtasks):
        plan.subtasks.append(Subtask(
            id=drain_id,
            name="🌧️ Emergency Field Drainage",
            category="water",
            day_start=day,
            day_end=min(90, day + 5),
            status=SubtaskStatus.in_progress,
            confidence=82.0,
            dependencies=[],
            description=f"Heavy rain event day {day} — open drainage channels immediately.",
            actions=[
                "Open all field bunds and drainage channels immediately",
                "Spray Mancozeb 2.5 g/L (prophylactic fungicide against Phytophthora)",
                "Defer all fertilizer application for 7 days",
                "Check for waterlogging in low-lying plots",
                "Contact drainage contractor if pump required",
            ],
            cost_estimate=plan.profile.size_acres * 800,
        ))
        affected.append(drain_id)

    # Elevate pest monitoring urgency
    for s in plan.subtasks:
        if s.id == "pest_monitoring":
            s.description += f"\n⚠️ ELEVATED ALERT (day {day}): Heavy rain increases fungal risk. Spray immediately."
            s.status = SubtaskStatus.replanned
            s.confidence = max(70, s.confidence - 8)
            affected.append(s.id)

    profit_delta = -plan.projected_profit * 0.07 * severity
    plan.projected_profit += profit_delta
    _scale_forecast(plan, yield_factor=(1 - 0.08 * severity), day_trigger=day)

    return plan, AdaptationEvent(
        id=str(uuid.uuid4())[:8],
        trigger="heavy_rain",
        description=(
            f"🌧️ Heavy rain alert on day {day} ({int(severity*100)}% severity). "
            "Emergency drainage activated. Fungicide spray ordered. "
            "Fertilizer application deferred 7 days."
        ),
        affected_tasks=affected,
        timestamp=datetime.utcnow().isoformat(),
        before_summary="Normal irrigation | No fungal risk",
        after_summary="Drainage open | Fungicide applied | Fertilizer deferred",
        profit_delta=round(profit_delta, 2),
        water_delta_pct=0.0,
        severity="high" if severity > 0.7 else "medium",
    )


# ─── Cyclone ──────────────────────────────────────────────────────────────────

def _handle_cyclone(plan: FarmPlan, severity: float, day: int) -> Tuple[FarmPlan, AdaptationEvent]:
    affected = []

    # Emergency harvest if crops near maturity
    for s in plan.subtasks:
        if s.id == "harvest" and day > 70:
            s.day_start = max(s.day_start - 10, day + 1)
            s.day_end = min(90, s.day_start + 5)
            s.status = SubtaskStatus.replanned
            s.description = f"⚠️ EMERGENCY HARVEST brought forward due to cyclone on day {day}"
            s.confidence = 68.0
            affected.append(s.id)

    cyclone_prep_id = "cyclone_preparedness"
    if not any(s.id == cyclone_prep_id for s in plan.subtasks):
        plan.subtasks.append(Subtask(
            id=cyclone_prep_id,
            name="🌀 Cyclone Emergency Preparedness",
            category="pest",
            day_start=day,
            day_end=min(90, day + 3),
            status=SubtaskStatus.in_progress,
            confidence=70.0,
            description=(
                f"Cyclone warning issued on day {day}. "
                "Secure drip lines, stake tall crops, harvest any mature produce immediately."
            ),
            actions=[
                "Remove drip laterals and store safely",
                "Stake and tie maize/sunflower plants",
                "Harvest any mature tomato immediately (manual picking)",
                "Inform APMC of emergency early delivery",
                "Activate crop insurance (PMFBY): call 14447",
            ],
            cost_estimate=plan.profile.size_acres * 2000,
        ))
        affected.append(cyclone_prep_id)

    profit_delta = -plan.projected_profit * 0.28 * severity
    plan.projected_profit = max(0, plan.projected_profit + profit_delta)
    _scale_forecast(plan, yield_factor=(1 - 0.30 * severity), day_trigger=day)

    return plan, AdaptationEvent(
        id=str(uuid.uuid4())[:8],
        trigger="cyclone",
        description=(
            f"🌀 SEVERE CYCLONE WARNING on day {day}. Emergency protocols activated. "
            "Harvest brought forward. Crop insurance notified (PMFBY). "
            f"Estimated profit impact: ₹{abs(profit_delta):,.0f}"
        ),
        affected_tasks=affected,
        timestamp=datetime.utcnow().isoformat(),
        before_summary=f"Normal schedule | Profit: ₹{plan.projected_profit - abs(profit_delta):,.0f}",
        after_summary=f"Emergency protocol | Profit: ₹{plan.projected_profit:,.0f}",
        profit_delta=round(profit_delta, 2),
        water_delta_pct=0.0,
        severity="critical",
    )


# ─── Price Crash ──────────────────────────────────────────────────────────────

def _handle_price_crash(plan: FarmPlan, severity: float, day: int) -> Tuple[FarmPlan, AdaptationEvent]:
    affected = []
    crops = _select_crops(plan.profile)
    affected_crop = crops[0] if crops else "ragi"

    # Push sale timing to post-glut
    for s in plan.subtasks:
        if s.id == "sale_dispatch":
            old_end = s.day_end
            s.day_end = min(s.day_end + 12, 90)
            s.day_start = min(s.day_start + 8, s.day_end - 2)
            s.status = SubtaskStatus.replanned
            s.description = (
                f"⚠️ Price crash {int(severity*100)}% for {affected_crop.capitalize()} on day {day}. "
                f"Deferring sale by ~10 days. Exploring FPO / direct buyer contracts."
            )
            s.confidence = max(60, s.confidence - severity * 15)
            affected.append(s.id)

    for s in plan.subtasks:
        if s.id == "market_research":
            s.actions.append(f"URGENT (day {day}): Mandi price crashed {int(severity*40)}% — contact FPO aggregator")
            s.status = SubtaskStatus.replanned
            affected.append(s.id)

    profit_delta = -plan.projected_profit * 0.18 * severity
    plan.projected_profit += profit_delta
    _scale_forecast(plan, yield_factor=1.0, day_trigger=day, revenue_factor=(1 - 0.18 * severity))

    return plan, AdaptationEvent(
        id=str(uuid.uuid4())[:8],
        trigger="price_crash",
        description=(
            f"📉 Mandi price crash on day {day} — {affected_crop.capitalize()} dropped "
            f"{int(severity*40)}%. Sale deferred 10 days. Exploring FPO premium channel. "
            f"MSP protection check initiated."
        ),
        affected_tasks=affected,
        timestamp=datetime.utcnow().isoformat(),
        before_summary=f"Sale day 87–90 | Full mandi price",
        after_summary=f"Sale deferred | FPO + MSP fallback | Profit impact ₹{abs(profit_delta):,.0f}",
        profit_delta=round(profit_delta, 2),
        water_delta_pct=0.0,
        severity="high" if severity > 0.6 else "medium",
    )


# ─── Pest Outbreak ────────────────────────────────────────────────────────────

def _handle_pest_outbreak(plan: FarmPlan, severity: float, day: int) -> Tuple[FarmPlan, AdaptationEvent]:
    pest_id = "emergency_pest_treatment"
    affected = [pest_id]

    if not any(s.id == pest_id for s in plan.subtasks):
        plan.subtasks.append(Subtask(
            id=pest_id,
            name="🐛 Emergency Pest Control",
            category="pest",
            day_start=day,
            day_end=min(90, day + 7),
            status=SubtaskStatus.in_progress,
            confidence=75.0,
            description=(
                f"Fall armyworm / stem borer outbreak detected on day {day}. "
                f"Severity: {int(severity*100)}%. Immediate chemical control required."
            ),
            actions=[
                "Spray Chlorantraniliprole 18.5 SC @ 0.4 ml/litre immediately",
                "Set pheromone traps @ 5 traps/acre for monitoring",
                "Scout every 2 days for next 2 weeks",
                "Apply Neem-based spray (NSKE 5%) as follow-up",
                "Document for crop insurance claim (PMFBY)",
            ],
            cost_estimate=plan.profile.size_acres * 2200,
        ))

    profit_delta = -plan.projected_profit * 0.12 * severity
    plan.projected_profit += profit_delta
    _scale_forecast(plan, yield_factor=(1 - 0.15 * severity), day_trigger=day)

    return plan, AdaptationEvent(
        id=str(uuid.uuid4())[:8],
        trigger="pest_outbreak",
        description=(
            f"🐛 Pest outbreak on day {day} ({int(severity*100)}%). "
            "Emergency Chlorantraniliprole spray ordered. Pheromone traps deployed. "
            "Crop insurance notified."
        ),
        affected_tasks=affected,
        timestamp=datetime.utcnow().isoformat(),
        before_summary="Normal pest monitoring",
        after_summary=f"Emergency spray | Yield impact -{int(severity*15)}%",
        profit_delta=round(profit_delta, 2),
        water_delta_pct=0.0,
        severity="high",
    )


# ─── Good Rain / Price Surge (positive events) ────────────────────────────────

def _handle_good_rain(plan: FarmPlan, severity: float, day: int) -> Tuple[FarmPlan, AdaptationEvent]:
    profit_delta = plan.projected_profit * 0.08 * severity
    plan.projected_profit += profit_delta
    plan.water_savings_pct = min(50, plan.water_savings_pct + severity * 5)
    _scale_forecast(plan, yield_factor=(1 + 0.08 * severity), day_trigger=day)

    return plan, AdaptationEvent(
        id=str(uuid.uuid4())[:8],
        trigger="good_rain",
        description=(
            f"🌧️ Good monsoon rains on day {day}. Soil moisture optimal. "
            "Irrigation deferred 5 days (saving water + electricity costs). "
            f"Yield forecast upgraded +{int(severity*8)}%."
        ),
        affected_tasks=["irrigation_schedule"],
        timestamp=datetime.utcnow().isoformat(),
        before_summary="Normal forecast",
        after_summary=f"Yield ↑{int(severity*8)}% | Water savings ↑{int(severity*5)}%",
        profit_delta=round(profit_delta, 2),
        water_delta_pct=round(severity * 5, 1),
        severity="low",
    )


def _handle_price_surge(plan: FarmPlan, severity: float, day: int) -> Tuple[FarmPlan, AdaptationEvent]:
    crops = _select_crops(plan.profile)
    surging_crop = crops[0] if crops else "ragi"
    profit_delta = plan.projected_profit * 0.15 * severity
    plan.projected_profit += profit_delta
    _scale_forecast(plan, yield_factor=1.0, day_trigger=day, revenue_factor=(1 + 0.15 * severity))

    return plan, AdaptationEvent(
        id=str(uuid.uuid4())[:8],
        trigger="price_surge",
        description=(
            f"📈 {surging_crop.capitalize()} price surged +{int(severity*20)}% on day {day}! "
            "Harvest timing optimised. Direct buyer contract activated. "
            f"Profit upgraded +₹{abs(profit_delta):,.0f}."
        ),
        affected_tasks=["market_research", "sale_dispatch"],
        timestamp=datetime.utcnow().isoformat(),
        before_summary=f"Profit: ₹{plan.projected_profit - profit_delta:,.0f}",
        after_summary=f"Profit: ₹{plan.projected_profit:,.0f} | Price +{int(severity*20)}%",
        profit_delta=round(profit_delta, 2),
        water_delta_pct=0.0,
        severity="low",
    )


def _handle_unknown(plan: FarmPlan, severity: float, day: int) -> Tuple[FarmPlan, AdaptationEvent]:
    return plan, AdaptationEvent(
        id=str(uuid.uuid4())[:8],
        trigger="unknown",
        description=f"Unrecognised event on day {day}. No replanning performed.",
        affected_tasks=[],
        timestamp=datetime.utcnow().isoformat(),
        severity="low",
    )


# ─── Forecast patch ───────────────────────────────────────────────────────────

def _scale_forecast(
    plan: FarmPlan,
    yield_factor: float = 1.0,
    day_trigger: int = 1,
    revenue_factor: float = 1.0,
):
    """Patch forecast from day_trigger onwards based on yield/revenue factors."""
    for fp in plan.forecast:
        if fp.day >= day_trigger:
            fp.yield_kg = round(fp.yield_kg * yield_factor, 1)
            fp.cumulative_revenue = round(fp.cumulative_revenue * revenue_factor, 2)
            fp.profit = round(fp.cumulative_revenue - fp.cumulative_cost, 2)
            fp.confidence = round(fp.confidence * max(0.85, min(1.1, (yield_factor + revenue_factor) / 2)), 1)
    if plan.forecast:
        final = plan.forecast[-1]
        plan.projected_revenue = final.cumulative_revenue
        plan.total_cost = final.cumulative_cost
        plan.projected_profit = final.cumulative_revenue - final.cumulative_cost
