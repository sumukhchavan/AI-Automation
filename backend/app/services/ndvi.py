"""
Mock Satellite NDVI & Soil Moisture Service.
Simulates EOSDA / Sentinel-2 data for Karnataka agricultural fields.
NDVI range: 0 (bare soil) → 1 (dense vegetation)
"""
import random
import math


def get_ndvi_for_day(day: int, lat: float = 13.34, lng: float = 77.10) -> dict:
    """Return simulated NDVI and soil moisture for a plan day."""
    # Crop growth sigmoid: starts low, peaks at day 55-65, declines at harvest
    growth_phase = math.sin(math.pi * max(0, day - 20) / 75) if day >= 20 else 0.1
    ndvi = max(0.05, min(0.92, 0.18 + 0.72 * growth_phase + random.uniform(-0.04, 0.04)))

    # Soil moisture follows rainfall pattern
    month_idx = min(6, max(1, math.ceil(day / 15)))
    base_moisture = [0, 35, 75, 70, 65, 55, 40][month_idx]
    soil_moisture = max(10, min(95, base_moisture + random.uniform(-8, 8)))

    # Crop health index (composite)
    health_index = round((ndvi * 0.6 + (soil_moisture / 100) * 0.4) * 100, 1)

    return {
        "day": day,
        "lat": lat,
        "lng": lng,
        "ndvi": round(ndvi, 3),
        "ndvi_category": _ndvi_category(ndvi),
        "soil_moisture_pct": round(soil_moisture, 1),
        "crop_health_index": health_index,
        "evi": round(ndvi * 0.85 + random.uniform(-0.02, 0.02), 3),  # Enhanced VI
        "lai": round(ndvi * 4.5, 2),  # Leaf Area Index estimate
        "chlorophyll_index": round(health_index * 0.45, 1),
        "stress_detected": health_index < 45,
        "stress_type": _detect_stress(ndvi, soil_moisture, day),
        "satellite_pass": "Sentinel-2 (simulated)",
        "resolution_m": 10,
    }


def _ndvi_category(ndvi: float) -> str:
    if ndvi < 0.2:
        return "Bare/Sparse"
    elif ndvi < 0.4:
        return "Low Vegetation"
    elif ndvi < 0.6:
        return "Moderate"
    elif ndvi < 0.75:
        return "Good"
    else:
        return "Excellent"


def _detect_stress(ndvi: float, soil_moisture: float, day: int) -> str:
    if day < 20:
        return "none"
    if soil_moisture < 20:
        return "water_stress"
    if ndvi < 0.3 and day > 30:
        return "nutrient_deficiency"
    if soil_moisture > 90:
        return "waterlogging_risk"
    return "none"


def get_ndvi_series(start_day: int = 1, end_day: int = 90, lat: float = 13.34, lng: float = 77.10) -> list:
    """Return NDVI series for the full season (every 5 days — simulates satellite passes)."""
    result = []
    day = start_day
    while day <= end_day:
        result.append(get_ndvi_for_day(day, lat, lng))
        day += 5
    return result
