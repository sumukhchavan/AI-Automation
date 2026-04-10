"""
Dynamic Planning Algorithm — 90-day Kharif scheduling with:
  - Dependency-aware timeline
  - Profit / yield / water forecast generation
  - Three modes: optimistic, conservative, climate_resilient
"""
from typing import List, Tuple
from app.models import FarmProfile, Subtask, ForecastDataPoint, SeasonMode
from app.agent.decomposer import CROP_PROFILES, _select_crops, get_crop_allocation
import math


# ─── Financial parameters ─────────────────────────────────────────────────────

MODE_YIELD_MULTIPLIER = {
    SeasonMode.optimistic: 1.15,
    SeasonMode.conservative: 0.88,
    SeasonMode.climate_resilient: 0.97,
}

WATER_BASE_LITRES_PER_ACRE_DAY = 3500  # flood irrigation baseline
DRIP_SAVINGS_FACTOR = 0.70             # drip uses 70% less → 30% saving

INPUT_COST_PER_ACRE = {
    SeasonMode.optimistic: 22000,
    SeasonMode.conservative: 18000,
    SeasonMode.climate_resilient: 19500,
}


def compute_financials(profile: FarmProfile) -> Tuple[float, float, float, float]:
    """
    Returns (total_cost, projected_revenue, projected_profit, water_savings_pct)
    """
    acres = profile.size_acres
    mode = profile.mode
    crops = _select_crops(profile)
    allocation = get_crop_allocation(crops, acres)
    y_mult = MODE_YIELD_MULTIPLIER[mode]

    total_revenue = 0.0
    for crop, crop_acres in allocation.items():
        crop_info = CROP_PROFILES.get(crop, {})
        base_revenue = crop_info.get("profit_per_acre", 20000) + crop_info.get("cost_per_acre", 10000)
        total_revenue += crop_acres * base_revenue * y_mult

    total_cost = acres * INPUT_COST_PER_ACRE[mode]
    profit = total_revenue - total_cost

    # Water savings: default 28% if drip mentioned in goal
    water_goal_lower = profile.goal.lower()
    if "30%" in water_goal_lower or "drip" in water_goal_lower or "water" in water_goal_lower:
        water_savings_pct = 29.0 + (mode == SeasonMode.climate_resilient) * 2
    else:
        water_savings_pct = 15.0

    return (
        round(total_cost, 2),
        round(total_revenue, 2),
        round(profit, 2),
        round(water_savings_pct, 1),
    )


def generate_forecast(profile: FarmProfile, total_cost: float, total_revenue: float, water_savings_pct: float) -> List[ForecastDataPoint]:
    """
    Generate 90-day forecast — one data point per day.
    Profit curve: negative early, break-even ~day 55, peak at day 90.
    """
    forecast = []
    acres = profile.size_acres
    drip = water_savings_pct > 20  # drip installed?
    water_multiplier = (1 - water_savings_pct / 100) if drip else 1.0

    # Cost disbursement profile (cumulative %)
    # Bulk costs early: soil (5%), water infra (20%), inputs (35%), labour (25%), misc (15%)
    cost_profile = _build_cost_profile()

    # Revenue: nil until day 75, then ramps up
    revenue_profile = _build_revenue_profile()

    for day in range(1, 91):
        cum_cost = total_cost * cost_profile[day - 1]
        cum_revenue = total_revenue * revenue_profile[day - 1]

        # Daily running profit (cumulative)
        daily_profit = cum_revenue - cum_cost

        # Yield: small test harvests from day 70, full from day 80
        yield_today = 0.0
        if day >= 75:
            yield_pct = min(1.0, (day - 75) / 15)
            crops = _select_crops(profile)
            total_yield_kg = sum(
                CROP_PROFILES.get(c, {}).get("profit_per_acre", 20000) / 30 * acres
                for c in crops
            )
            yield_today = round(total_yield_kg * yield_pct, 1)

        # Water use (litres/day) — declines in dry months, reduced by drip
        month_water_factor = _month_water_factor(day)
        water_today = round(
            WATER_BASE_LITRES_PER_ACRE_DAY * acres * month_water_factor * water_multiplier,
            0,
        )

        # Confidence: high at start, dips at monsoon uncertainty, recovers at harvest
        confidence = _day_confidence(day, profile.mode)

        forecast.append(ForecastDataPoint(
            day=day,
            profit=round(daily_profit, 2),
            yield_kg=yield_today,
            water_use_liters=water_today,
            confidence=confidence,
            cumulative_cost=round(cum_cost, 2),
            cumulative_revenue=round(cum_revenue, 2),
        ))

    return forecast


def _build_cost_profile() -> List[float]:
    """90-element list: cumulative cost fraction at end of each day."""
    checkpoints = {
        1: 0.03,   # soil testing
        7: 0.07,
        15: 0.25,  # water infra + inputs
        20: 0.40,  # land prep + sowing
        30: 0.52,  # fertilizer 1
        45: 0.62,
        55: 0.72,  # fertilizer 2 + pest
        70: 0.82,
        80: 0.91,  # harvest labour
        90: 1.00,  # final misc
    }
    profile = []
    prev_day, prev_val = 0, 0.0
    for day in range(1, 91):
        if day in checkpoints:
            target = checkpoints[day]
        else:
            # interpolate
            next_cp = next((d for d in sorted(checkpoints) if d >= day), 90)
            prev_cp = max((d for d in sorted(checkpoints) if d < day), default=0)
            prev_val_cp = checkpoints.get(prev_cp, 0)
            next_val_cp = checkpoints.get(next_cp, 1)
            frac = (day - prev_cp) / max(1, next_cp - prev_cp)
            target = prev_val_cp + frac * (next_val_cp - prev_val_cp)
        profile.append(target)
    return profile


def _build_revenue_profile() -> List[float]:
    """Revenue starts flowing at day 75, peaks at 90."""
    profile = []
    for day in range(1, 91):
        if day < 75:
            profile.append(0.0)
        elif day < 83:
            profile.append(0.15 * (day - 75) / 8)  # early sale partial
        else:
            profile.append(0.15 + 0.85 * ((day - 83) / 7))
    return profile


def _month_water_factor(day: int) -> float:
    """Water demand varies by monsoon month."""
    if day <= 15:
        return 0.8   # pre-monsoon
    elif day <= 30:
        return 0.5   # onset rains reduce irrigation
    elif day <= 60:
        return 0.3   # peak monsoon — little irrigation needed
    elif day <= 75:
        return 0.6   # post-monsoon
    else:
        return 0.9   # dry grain-fill, pre-harvest


def _day_confidence(day: int, mode: SeasonMode) -> float:
    """Confidence score: high early, drops at weather uncertainty, recovers."""
    base = {SeasonMode.optimistic: 88, SeasonMode.conservative: 82, SeasonMode.climate_resilient: 85}[mode]
    # Mid-season weather uncertainty dip
    if 40 <= day <= 60:
        uncertainty = 8 * math.sin(math.pi * (day - 40) / 20)
        return round(max(70, base - uncertainty), 1)
    return round(base + (day / 90) * 5, 1)  # slightly increases toward harvest
