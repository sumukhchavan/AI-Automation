from pydantic import BaseModel, Field
from typing import Optional, List
from enum import Enum
from datetime import datetime
import uuid


class SeasonMode(str, Enum):
    optimistic = "optimistic"
    conservative = "conservative"
    climate_resilient = "climate_resilient"


class SubtaskStatus(str, Enum):
    pending = "pending"
    in_progress = "in_progress"
    completed = "completed"
    replanned = "replanned"
    blocked = "blocked"


class FarmProfile(BaseModel):
    name: str = "My Farm"
    size_acres: float = 2.0
    location: str = "Tumkur, Karnataka"
    lat: float = 13.3409
    lng: float = 77.1000
    soil_type: str = "Red Laterite"
    season: str = "Kharif 2026"
    goal: str = "Maximize profit while reducing water use by 30%"
    mode: SeasonMode = SeasonMode.climate_resilient
    crops_preference: Optional[List[str]] = None


class Subtask(BaseModel):
    id: str
    name: str
    category: str  # soil | crop | water | pest | market | input | harvest
    day_start: int
    day_end: int
    status: SubtaskStatus = SubtaskStatus.pending
    confidence: float = 85.0
    dependencies: List[str] = []
    description: str = ""
    actions: List[str] = []
    cost_estimate: float = 0.0
    revenue_estimate: float = 0.0
    assigned_to: str = "Farm Owner"
    location_hint: str = ""


class ForecastDataPoint(BaseModel):
    day: int
    profit: float
    yield_kg: float
    water_use_liters: float
    confidence: float
    cumulative_cost: float
    cumulative_revenue: float


class AdaptationEvent(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4())[:8])
    trigger: str
    description: str
    affected_tasks: List[str] = []
    timestamp: str = Field(default_factory=lambda: datetime.utcnow().isoformat())
    before_summary: str = ""
    after_summary: str = ""
    profit_delta: float = 0.0
    water_delta_pct: float = 0.0
    severity: str = "medium"  # low | medium | high | critical


class FarmPlan(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    profile: FarmProfile
    subtasks: List[Subtask]
    forecast: List[ForecastDataPoint]
    adaptations: List[AdaptationEvent] = []
    overall_confidence: float = 80.0
    total_cost: float = 0.0
    projected_revenue: float = 0.0
    projected_profit: float = 0.0
    water_savings_pct: float = 0.0
    season_start_day: int = 1
    status: str = "active"
    days_elapsed: int = 0
    created_at: str = Field(default_factory=lambda: datetime.utcnow().isoformat())
    updated_at: str = Field(default_factory=lambda: datetime.utcnow().isoformat())


# ─── Request / Response schemas ───────────────────────────────────────────────

class PlanRequest(BaseModel):
    profile: FarmProfile


class AdaptRequest(BaseModel):
    plan_id: str
    event_type: str  # drought | heavy_rain | price_crash | pest_outbreak | cyclone
    severity: float = 0.5   # 0.0 – 1.0
    day: int = 15


class SimulateRequest(BaseModel):
    plan_id: str
    scenario: str  # drought | cyclone | price_crash | good_rain | pest_outbreak
    severity: float = 0.7
    day: int = 20


class AdvisoryRequest(BaseModel):
    plan_id: str
    channel: str = "whatsapp"  # whatsapp | sms | pdf


class AdvisoryResponse(BaseModel):
    plan_id: str
    channel: str
    message: str
    generated_at: str = Field(default_factory=lambda: datetime.utcnow().isoformat())
