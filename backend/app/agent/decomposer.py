"""
Task Decomposition Engine — decomposes a farm goal into 10-14 ordered subtasks
with dependencies, tailored to Karnataka's Kharif season and soil type.
"""
from typing import List
from app.models import FarmProfile, Subtask, SubtaskStatus, SeasonMode
import math


# ─── Crop library (Karnataka context) ─────────────────────────────────────────
CROP_PROFILES = {
    "ragi": {
        "water_need": "low",
        "profit_per_acre": 22000,
        "drought_tolerance": "high",
        "days_to_harvest": 120,
        "cost_per_acre": 8000,
        "description": "Finger millet — drought-hardy, high local demand",
    },
    "maize": {
        "water_need": "medium",
        "profit_per_acre": 28000,
        "drought_tolerance": "medium",
        "days_to_harvest": 95,
        "cost_per_acre": 12000,
        "description": "High-yield, good export market via APMC",
    },
    "tomato": {
        "water_need": "high",
        "profit_per_acre": 48000,
        "drought_tolerance": "low",
        "days_to_harvest": 75,
        "cost_per_acre": 18000,
        "description": "High value, perishable — requires drip irrigation",
    },
    "soybean": {
        "water_need": "low",
        "profit_per_acre": 18000,
        "drought_tolerance": "medium",
        "days_to_harvest": 100,
        "cost_per_acre": 7000,
        "description": "Nitrogen fixing — improves soil fertility",
    },
    "sunflower": {
        "water_need": "low",
        "profit_per_acre": 20000,
        "drought_tolerance": "high",
        "days_to_harvest": 90,
        "cost_per_acre": 6500,
        "description": "Water-efficient oilseed crop",
    },
}


def _select_crops(profile: FarmProfile) -> List[str]:
    """Select optimal crop mix based on goal, mode, and soil type."""
    goal_lower = profile.goal.lower()
    prefs = profile.crops_preference or []

    if prefs:
        return [c for c in prefs if c in CROP_PROFILES]

    if profile.mode == SeasonMode.climate_resilient:
        # Prioritize drought-tolerant, water-efficient crops
        return ["ragi", "soybean", "sunflower"]
    elif profile.mode == SeasonMode.optimistic:
        # Maximize profit — include high-value tomato
        return ["tomato", "maize", "ragi"]
    else:  # conservative
        return ["ragi", "maize", "soybean"]


def _confidence(mode: SeasonMode, base: float) -> float:
    multipliers = {
        SeasonMode.optimistic: 0.95,
        SeasonMode.conservative: 1.05,
        SeasonMode.climate_resilient: 1.0,
    }
    return min(98.0, base * multipliers[mode])


def decompose(profile: FarmProfile) -> List[Subtask]:
    """
    Main decomposition function.
    Returns a dependency-ordered list of Subtask objects for a 90-day Kharif plan.
    """
    acres = profile.size_acres
    mode = profile.mode
    crops = _select_crops(profile)
    primary_crop = crops[0] if crops else "ragi"

    # Scale costs/revenues by farm size
    def scale(base_per_acre: float) -> float:
        return round(base_per_acre * acres, 2)

    subtasks: List[Subtask] = []

    # ── 1. Soil Testing & Assessment ──────────────────────────────────────────
    subtasks.append(Subtask(
        id="soil_assessment",
        name="Soil Testing & Assessment",
        category="soil",
        day_start=1,
        day_end=7,
        confidence=_confidence(mode, 95.0),
        dependencies=[],
        description=(
            f"Collect soil samples from {profile.location} farm plot. "
            "Send to KSDA lab or use Soil Health Card portal. "
            "Test for pH, NPK, organic carbon, and moisture retention."
        ),
        actions=[
            "Collect 5 soil samples (top 15 cm) from different corners",
            "Send to Karnataka Soil Testing Laboratory, Bengaluru",
            "Check online portal: soilhealth.dac.gov.in",
            f"Record baseline pH (expected 5.5–6.5 for red laterite soil at {profile.location})",
        ],
        cost_estimate=scale(800),
        assigned_to="Farm Owner + Agri-extension officer",
        location_hint=profile.location,
    ))

    # ── 2. Crop Selection & Budget Planning ────────────────────────────────────
    crop_list_str = ", ".join([c.capitalize() for c in crops])
    subtasks.append(Subtask(
        id="crop_selection",
        name="Crop Selection & Budget Planning",
        category="crop",
        day_start=3,
        day_end=10,
        confidence=_confidence(mode, 90.0),
        dependencies=["soil_assessment"],
        description=(
            f"Based on soil report and goal '{profile.goal}', finalize crop mix: {crop_list_str}. "
            "Calculate input budgets, expected yields, and market prices."
        ),
        actions=[
            f"Shortlist crops: {crop_list_str}",
            "Check Agmarknet for current mandi prices (Tumkur APMC)",
            f"Allocate acreage: {_crop_allocation_str(crops, acres)}",
            "Create season budget with 15% contingency buffer",
            f"Confirm seed varieties from GKVK Bengaluru or local dealer",
        ],
        cost_estimate=scale(200),
        revenue_estimate=0,
        assigned_to="Farm Owner",
        location_hint="Tumkur APMC / local agri dealer",
    ))

    # ── 3. Water Infrastructure Setup ─────────────────────────────────────────
    water_subtask_name = (
        "Drip Irrigation System Design & Install"
        if "30%" in profile.goal.lower() or "water" in profile.goal.lower()
        else "Irrigation Channel Mapping"
    )
    subtasks.append(Subtask(
        id="water_infra",
        name=water_subtask_name,
        category="water",
        day_start=5,
        day_end=18,
        confidence=_confidence(mode, 88.0),
        dependencies=["crop_selection"],
        description=(
            "Install drip/sprinkler system targeting 30% water reduction. "
            "Map existing water sources, bore-well yield, and design irrigation schedule."
        ),
        actions=[
            f"Survey bore-well yield at {profile.location} (target: ≥1.5 inch/hour)",
            f"Procure drip laterals for {acres} acres from Netafim/Jain Irrigation dealer",
            "Install main header pipe + drip laterals row-by-row",
            "Set up fertigation unit for liquid fertilizer delivery",
            "Configure timer for early-morning irrigation (5–7 AM) to minimize evaporation",
        ],
        cost_estimate=scale(4500),
        assigned_to="Drip contractor + Farm Owner",
        location_hint=profile.location,
    ))

    # ── 4. Input Procurement ───────────────────────────────────────────────────
    primary_info = CROP_PROFILES.get(primary_crop, {})
    subtasks.append(Subtask(
        id="input_procurement",
        name="Seed & Input Procurement",
        category="input",
        day_start=8,
        day_end=18,
        confidence=_confidence(mode, 92.0),
        dependencies=["crop_selection"],
        description=(
            f"Procure certified seeds for {crop_list_str}, fertilizers (DAP, Urea, MOP), "
            "bio-inputs (Trichoderma, PSB), and crop protection chemicals."
        ),
        actions=[
            f"Buy certified {primary_crop.capitalize()} seeds: GPU-28 or MG-422 variety",
            "Procure DAP (18:46:0) — 2 bags/acre for basal dose",
            "Procure Urea (46% N) — 1.5 bags/acre for top dressing",
            "Buy Trichoderma viride (bio-fungicide) — 1 kg/acre",
            "Source MOP (60% K2O) — 1 bag/acre",
            "Keep 10% extra stock for gap filling",
        ],
        cost_estimate=scale(6000),
        assigned_to="Farm Owner",
        location_hint="Tumkur town agri-input shop",
    ))

    # ── 5. Land Preparation ────────────────────────────────────────────────────
    subtasks.append(Subtask(
        id="land_preparation",
        name="Land Preparation & Soil Amendment",
        category="soil",
        day_start=10,
        day_end=20,
        confidence=_confidence(mode, 93.0),
        dependencies=["soil_assessment", "input_procurement"],
        description=(
            "Deep ploughing, harrowing, and incorporation of FYM and lime (if pH < 6.0). "
            "Create raised beds for water-sensitive crops."
        ),
        actions=[
            "Deep plough to 20 cm depth using tractor (hire: ₹700/acre)",
            "Apply FYM @ 5 tonnes/acre — incorporate with disc harrow",
            "If pH < 6.0: apply agricultural lime @ 500 kg/acre",
            "Create raised beds (30 cm) for tomato rows",
            "Prepare bunds and channels for rainwater harvesting",
            "Mark plot boundaries and irrigation zones",
        ],
        cost_estimate=scale(3500),
        assigned_to="Farm Owner + hired labour (2 persons)",
        location_hint=profile.location,
    ))

    # ── 6. Sowing & Transplanting ──────────────────────────────────────────────
    subtasks.append(Subtask(
        id="sowing",
        name="Sowing & Transplanting",
        category="crop",
        day_start=20,
        day_end=30,
        confidence=_confidence(mode, 91.0),
        dependencies=["land_preparation", "input_procurement"],
        description=(
            f"Sow {crop_list_str} following recommended spacing and depth. "
            "Apply basal fertilizer dose. Ensure seed-to-soil contact."
        ),
        actions=[
            f"Sow {crops[0].capitalize()} seeds @ 8–10 kg/acre; spacing 30×10 cm",
            f"Transplant {crops[1].capitalize() if len(crops) > 1 else ''} seedlings if applicable",
            "Apply DAP basal dose at sowing time (2 bags/acre)",
            "First light irrigation immediately post-sowing",
            "Record sowing date for phenology tracking",
            "Install germination monitoring flags in 5 spots",
        ],
        cost_estimate=scale(2000),
        assigned_to="Farm Owner + 3 labourers",
        location_hint=profile.location,
    ))

    # ── 7. Irrigation Scheduling ───────────────────────────────────────────────
    subtasks.append(Subtask(
        id="irrigation_schedule",
        name="Irrigation Scheduling (Smart Water Plan)",
        category="water",
        day_start=20,
        day_end=85,
        confidence=_confidence(mode, 86.0),
        dependencies=["water_infra", "sowing"],
        description=(
            "Execute the 90-day adaptive irrigation schedule using soil moisture sensors "
            "and weather-adjusted thresholds. Target: 30% water reduction vs. flood irrigation."
        ),
        actions=[
            "Install soil moisture sensor at 15 cm depth (critical field plots)",
            "Irrigate at 50% field capacity depletion (not by fixed schedule)",
            "Critical stages: germination (day 20–30), tillering (day 35–45), flowering (day 55–65)",
            "Withhold irrigation 15 days before harvest for quality enhancement",
            "Log daily water use in AgriForge dashboard",
        ],
        cost_estimate=scale(800),
        assigned_to="Farm Owner (daily monitoring)",
        location_hint=profile.location,
    ))

    # ── 8. Fertilizer Phase 1 — Basal + Early Top Dress ───────────────────────
    subtasks.append(Subtask(
        id="fertilizer_phase1",
        name="Fertilizer Application — Phase 1",
        category="input",
        day_start=28,
        day_end=35,
        confidence=_confidence(mode, 90.0),
        dependencies=["sowing"],
        description=(
            "First top-dressing of nitrogen (Urea) at 3 weeks after sowing. "
            "Foliar spray of micronutrients (Zinc 0.5%, Boron 0.1%)."
        ),
        actions=[
            "Apply Urea @ 30 kg/acre as top dressing (3 WAP)",
            "Spray Zinc Sulphate 0.5% solution (2 litres water/plant)",
            "Check for any deficiency symptoms (yellowing, stunted growth)",
            "Update soil moisture log",
        ],
        cost_estimate=scale(1500),
        assigned_to="Farm Owner",
        location_hint=profile.location,
    ))

    # ── 9. Pest & Disease Monitoring ──────────────────────────────────────────
    subtasks.append(Subtask(
        id="pest_monitoring",
        name="Pest & Disease Monitoring Calendar",
        category="pest",
        day_start=30,
        day_end=85,
        confidence=_confidence(mode, 83.0),
        dependencies=["sowing"],
        description=(
            "Regular scouting for key pests: stem borer, aphids, leaf blast (Ragi), "
            "fall armyworm (Maize). Use IPM approach — chemical as last resort."
        ),
        actions=[
            "Scout every 5 days — check both sides of leaves",
            "Install pheromone traps for stem borer (1 trap/acre)",
            "If aphid count > 20/leaf: spray Profenofos 1 ml/litre",
            "At flowering: watch for head smut in Ragi (dust with Sulphur WP)",
            "Maintain pest diary — record incidence, action taken, cost",
            "Alert: if leaf blast appears → spray Tricyclazole 0.6 g/litre immediately",
        ],
        cost_estimate=scale(3000),
        assigned_to="Farm Owner + village extension officer",
        location_hint=profile.location,
    ))

    # ── 10. Market Research & Price Timing ────────────────────────────────────
    subtasks.append(Subtask(
        id="market_research",
        name="Market Research & Sale Timing",
        category="market",
        day_start=45,
        day_end=70,
        confidence=_confidence(mode, 78.0),
        dependencies=["crop_selection"],
        description=(
            "Monitor Agmarknet mandi prices for Tumkur, Bengaluru. "
            "Identify best time to sell — avoid glut periods. "
            "Explore FPO aggregation and direct restaurant/processor contracts."
        ),
        actions=[
            "Track mandi prices weekly via Agmarknet / eNAM portal",
            "Contact Tumkur APMC for current demand forecast",
            "Explore FPO (Farmer Producer Organisation) registration for premium pricing",
            "Approach 2–3 direct buyers: local hotels, food processors, export agents",
            "Book transportation (truck) in advance for harvest week",
            "Check PM-AASHA scheme for MSP purchase if market price falls",
        ],
        cost_estimate=scale(200),
        revenue_estimate=0,
        assigned_to="Farm Owner",
        location_hint="Tumkur APMC / eNAM portal",
    ))

    # ── 11. Fertilizer Phase 2 — Pre-flowering ────────────────────────────────
    subtasks.append(Subtask(
        id="fertilizer_phase2",
        name="Fertilizer Application — Phase 2",
        category="input",
        day_start=48,
        day_end=55,
        confidence=_confidence(mode, 88.0),
        dependencies=["fertilizer_phase1"],
        description=(
            "Second top-dressing before flowering. "
            "Potassium (MOP) for grain filling and disease resistance."
        ),
        actions=[
            "Apply MOP @ 20 kg/acre (7-8 WAP)",
            "Foliar spray of 13:00:45 (Potassium Nitrate) @ 1% for grain filling",
            "Stop nitrogen application to avoid lodging",
            "Weather check: avoid spray if rain forecast within 6 hours",
        ],
        cost_estimate=scale(1200),
        assigned_to="Farm Owner",
        location_hint=profile.location,
    ))

    # ── 12. Harvest Planning & Logistics ──────────────────────────────────────
    subtasks.append(Subtask(
        id="harvest_planning",
        name="Harvest Planning & Logistics",
        category="harvest",
        day_start=72,
        day_end=82,
        confidence=_confidence(mode, 85.0),
        dependencies=["market_research", "pest_monitoring"],
        description=(
            "Plan harvest sequence, threshing logistics, storage, and quality grading. "
            "Identify optimal harvest window (physiological maturity = maximum price)."
        ),
        actions=[
            "Test grain moisture: harvest at < 14% moisture for safe storage",
            "Book threshing machine (custom hiring) 10 days in advance",
            "Arrange gunny bags (50 kg) — calculate quantity from expected yield",
            "Identify nearest cold storage or warehouse (if tomato)",
            "Arrange 2 trucks for market transport",
            "Prepare weighing scale and moisture meter for own QC",
        ],
        cost_estimate=scale(2500),
        assigned_to="Farm Owner + logistics partner",
        location_hint="Tumkur town / nearest APMC",
    ))

    # ── 13. Harvest Execution ──────────────────────────────────────────────────
    crop_revenues = _crop_revenues(crops, acres, mode)
    total_revenue = sum(crop_revenues.values())

    subtasks.append(Subtask(
        id="harvest",
        name="Harvest Execution & Threshing",
        category="harvest",
        day_start=82,
        day_end=88,
        confidence=_confidence(mode, 87.0),
        dependencies=["harvest_planning"],
        description=(
            "Execute harvest, threshing, cleaning, and bagging operations. "
            "Track yield actual vs. forecast."
        ),
        actions=[
            "Harvest at physiological maturity — avoid field drying losses",
            "Use combine harvester or manual cutting (hire 6 labourers/acre)",
            "Thresh same day to reduce moisture re-absorption",
            "Grade and bag produce: Grade A (premium), Grade B (domestic)",
            "Record actual yield per plot — compare with forecast",
        ],
        cost_estimate=scale(4000),
        revenue_estimate=total_revenue * 0.4,  # 40% realized at harvest
        assigned_to="Farm Owner + 8 hired labourers",
        location_hint=profile.location,
    ))

    # ── 14. Sale & Market Dispatch ─────────────────────────────────────────────
    subtasks.append(Subtask(
        id="sale_dispatch",
        name="Market Sale & Dispatch",
        category="market",
        day_start=87,
        day_end=90,
        confidence=_confidence(mode, 80.0),
        dependencies=["harvest"],
        description=(
            "Transport produce to Tumkur APMC or direct buyers. "
            "Negotiate price, complete weighment, receive payment."
        ),
        actions=[
            "Transport produce to Tumkur APMC or pre-booked buyer",
            "Register lot at APMC weighing centre",
            "Accept best bid or invoke PM-AASHA if below MSP",
            "Collect payment within 24–72 hours (eNAM digital payment)",
            "Document sale receipt for subsidy/insurance claims",
            "Transfer net profit to bank account",
        ],
        cost_estimate=scale(500),
        revenue_estimate=total_revenue * 0.6,  # 60% realized at final sale
        assigned_to="Farm Owner",
        location_hint="Tumkur APMC",
    ))

    return subtasks


# ─── Helpers ──────────────────────────────────────────────────────────────────

def _crop_allocation_str(crops: List[str], total_acres: float) -> str:
    if not crops:
        return f"{total_acres} acres mixed"
    n = len(crops)
    weights = [0.5, 0.3, 0.2][:n]
    parts = []
    for i, crop in enumerate(crops):
        allocated = round(total_acres * weights[i] if i < len(weights) else total_acres / n, 2)
        parts.append(f"{allocated} ac {crop.capitalize()}")
    return " | ".join(parts)


def _crop_revenues(crops: List[str], total_acres: float, mode: SeasonMode) -> dict:
    n = len(crops)
    weights = [0.5, 0.3, 0.2][:n]
    mode_multiplier = {
        SeasonMode.optimistic: 1.15,
        SeasonMode.conservative: 0.85,
        SeasonMode.climate_resilient: 0.95,
    }[mode]
    rev = {}
    for i, crop in enumerate(crops):
        profile_data = CROP_PROFILES.get(crop, {})
        acres_for_crop = total_acres * (weights[i] if i < len(weights) else 1 / n)
        rev[crop] = round(
            acres_for_crop * profile_data.get("profit_per_acre", 20000) * mode_multiplier, 2
        )
    return rev


def get_crop_allocation(crops: List[str], total_acres: float) -> dict:
    """Public helper — returns {crop: acres} dict."""
    n = len(crops)
    weights = [0.5, 0.3, 0.2][:n]
    return {
        crop: round(total_acres * (weights[i] if i < len(weights) else 1 / n), 2)
        for i, crop in enumerate(crops)
    }
