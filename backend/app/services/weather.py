"""
Mock Weather Service — realistic Karnataka Kharif weather data (SW Monsoon).
Simulates OpenWeatherMap / Tomorrow.io agricultural API responses.
"""
from datetime import datetime, timedelta
import random
import math


# Karnataka SW Monsoon seasonal rainfall pattern (% of monthly total by day of month)
KHARIF_RAINFALL_PROFILE = {
    # Month index → average mm/day
    1: 2.1,   # June (onset)
    2: 8.5,   # July (peak monsoon)
    3: 7.2,   # August
    4: 5.8,   # September
    5: 2.4,   # October (retreat)
    6: 0.8,   # November
}

HUMIDITY_BASE = {1: 72, 2: 85, 3: 83, 4: 80, 5: 75, 6: 68}
TEMP_BASE = {1: 28, 2: 26, 3: 26, 4: 27, 5: 29, 6: 28}


def get_weather_for_day(day: int, lat: float = 13.34, lng: float = 77.10) -> dict:
    """Return simulated weather for a given plan day (1-90)."""
    month_idx = min(6, max(1, math.ceil(day / 15)))
    rainfall_mm = max(0, KHARIF_RAINFALL_PROFILE[month_idx] + random.uniform(-2, 3))
    humidity = min(98, HUMIDITY_BASE[month_idx] + random.uniform(-5, 5))
    temp = TEMP_BASE[month_idx] + random.uniform(-2, 2)
    evapotranspiration = round(3.5 - (rainfall_mm * 0.1) + random.uniform(-0.3, 0.3), 2)

    return {
        "day": day,
        "date": (datetime(2026, 6, 1) + timedelta(days=day - 1)).strftime("%Y-%m-%d"),
        "lat": lat,
        "lng": lng,
        "rainfall_mm": round(rainfall_mm, 1),
        "humidity_pct": round(humidity, 1),
        "temp_max_c": round(temp + 3, 1),
        "temp_min_c": round(temp - 3, 1),
        "temp_avg_c": round(temp, 1),
        "evapotranspiration_mm": max(0, evapotranspiration),
        "wind_speed_kmh": round(12 + random.uniform(-5, 8), 1),
        "cloud_cover_pct": round(min(100, (rainfall_mm / 10) * 70 + random.uniform(-10, 10)), 0),
        "uv_index": round(max(1, 8 - (rainfall_mm / 5)), 1),
        "water_stress_index": round(max(0, 1 - (rainfall_mm / 8)), 2),
        "soil_moisture_pct": round(min(95, 30 + rainfall_mm * 3), 1),
        "forecast_source": "AgriForge Mock (Karnataka IMD pattern)",
    }


def get_weather_forecast(days: int = 7, start_day: int = 1) -> list:
    """Return multi-day forecast."""
    return [get_weather_for_day(start_day + i) for i in range(days)]


def get_drought_event() -> dict:
    """Simulate sudden drought conditions."""
    return {
        "event": "drought",
        "severity": 0.75,
        "description": "Prolonged dry spell forecast — 12 consecutive days with < 2mm rainfall",
        "rainfall_mm": 0.8,
        "humidity_pct": 45,
        "temp_avg_c": 32,
        "water_stress_index": 0.85,
        "soil_moisture_pct": 18,
        "evapotranspiration_mm": 6.2,
        "recommendation": "Activate drip irrigation at 80% FC; defer fertilizer application",
    }


def get_heavy_rain_event() -> dict:
    """Simulate heavy rain / cyclone warning."""
    return {
        "event": "heavy_rain",
        "severity": 0.80,
        "description": "Cyclonic circulation — 150–200mm rain expected over 3 days",
        "rainfall_mm": 65,
        "humidity_pct": 97,
        "temp_avg_c": 24,
        "water_stress_index": 0.0,
        "soil_moisture_pct": 95,
        "evapotranspiration_mm": 1.0,
        "recommendation": "Open drainage channels; spray fungicide prophylactically",
    }


def get_cyclone_event() -> dict:
    """Simulate severe cyclone warning."""
    return {
        "event": "cyclone",
        "severity": 0.95,
        "description": "Severe cyclonic storm — wind 80–100 km/h, 200mm+ rainfall expected",
        "rainfall_mm": 110,
        "humidity_pct": 99,
        "temp_avg_c": 22,
        "water_stress_index": 0.0,
        "soil_moisture_pct": 99,
        "evapotranspiration_mm": 0.5,
        "recommendation": "Emergency field drainage; harvest mature crops immediately",
    }
