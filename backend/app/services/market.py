"""
Mock Indian Crop Market Prices — simulates Agmarknet / eNAM data for Karnataka mandis.
Prices in ₹ per quintal (100 kg).
"""
import random
from datetime import datetime, timedelta

# Base MSP and mandi prices (₹/qtl) — Karnataka 2026 estimates
CROP_PRICES = {
    "ragi":     {"msp": 3578, "mandi_avg": 3200, "mandi_min": 2800, "mandi_max": 3800, "unit": "qtl"},
    "maize":    {"msp": 2225, "mandi_avg": 1950, "mandi_min": 1600, "mandi_max": 2400, "unit": "qtl"},
    "tomato":   {"msp": None, "mandi_avg": 1200, "mandi_min": 400,  "mandi_max": 3500, "unit": "qtl"},
    "soybean":  {"msp": 4892, "mandi_avg": 4600, "mandi_min": 4000, "mandi_max": 5200, "unit": "qtl"},
    "sunflower":{"msp": 7280, "mandi_avg": 6800, "mandi_min": 5500, "mandi_max": 7500, "unit": "qtl"},
    "onion":    {"msp": None, "mandi_avg": 1800, "mandi_min": 500,  "mandi_max": 6000, "unit": "qtl"},
    "cotton":   {"msp": 7121, "mandi_avg": 6800, "mandi_min": 5800, "mandi_max": 7500, "unit": "qtl"},
    "arhar":    {"msp": 7550, "mandi_avg": 7200, "mandi_min": 6000, "mandi_max": 8500, "unit": "qtl"},
}

# Seasonal price trend modifiers (Kharif harvest season glut effect)
# Day 1–60 = pre-harvest (higher prices), Day 60–90 = harvest glut (lower prices)
def _seasonal_modifier(day: int) -> float:
    if day < 60:
        return 1.0 + (60 - day) / 200  # slight premium before harvest
    else:
        return 1.0 - (day - 60) / 300  # glut discount


def get_prices(day: int = 1) -> dict:
    """Return current mandi prices for all tracked crops on a given plan day."""
    modifier = _seasonal_modifier(day)
    result = {}
    for crop, info in CROP_PRICES.items():
        noise = random.uniform(-0.03, 0.04)
        current = round(info["mandi_avg"] * (modifier + noise), 0)
        current = max(info["mandi_min"], min(info["mandi_max"], current))
        msp = info["msp"]
        result[crop] = {
            "crop": crop.capitalize(),
            "price_per_qtl": current,
            "msp": msp,
            "below_msp": (msp is not None and current < msp),
            "mandi": "Tumkur APMC",
            "unit": info["unit"],
            "trend": "↑" if modifier > 1.0 else "↓",
            "price_date": (datetime(2026, 6, 1) + timedelta(days=day - 1)).strftime("%Y-%m-%d"),
        }
    return result


def get_price_crash_event(crop: str = "tomato") -> dict:
    """Simulate sudden mandi price crash (e.g., market glut, transport strike)."""
    original = CROP_PRICES.get(crop, CROP_PRICES["ragi"])
    crash_price = round(original["mandi_min"] * random.uniform(0.5, 0.8), 0)
    pct_drop = round((1 - crash_price / original["mandi_avg"]) * 100, 1)
    return {
        "event": "price_crash",
        "crop": crop.capitalize(),
        "original_price": original["mandi_avg"],
        "crash_price": crash_price,
        "pct_drop": pct_drop,
        "cause": f"Market glut at Bengaluru APMC — {crop.capitalize()} supply 3× normal",
        "recommendation": f"Delay sale by 10–14 days, explore direct buyer or FPO contract",
        "msp": original["msp"],
        "below_msp": original["msp"] is not None and crash_price < original["msp"],
    }

def get_good_market_event(crop: str = "ragi") -> dict:
    """Simulate favourable price surge (export demand, low supply elsewhere)."""
    original = CROP_PRICES.get(crop, CROP_PRICES["ragi"])
    surge_price = round(original["mandi_avg"] * random.uniform(1.2, 1.45), 0)
    pct_gain = round((surge_price / original["mandi_avg"] - 1) * 100, 1)
    return {
        "event": "price_surge",
        "crop": crop.capitalize(),
        "original_price": original["mandi_avg"],
        "surge_price": surge_price,
        "pct_gain": pct_gain,
        "cause": f"Export demand spike — {crop.capitalize()} shortage in Maharashtra, Tamil Nadu",
        "recommendation": "Move harvest forward if maturity allows; book truck now",
    }
