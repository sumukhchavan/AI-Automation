"""POST /api/plan — create initial 90-day farm plan."""
import json
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.models import PlanRequest, FarmPlan
from app.database import get_db, PlanRecord
from app.agent.executor import create_plan

router = APIRouter()


@router.post("/plan", response_model=FarmPlan)
def create_farm_plan(req: PlanRequest, db: Session = Depends(get_db)):
    plan = create_plan(req.profile)

    # Persist to SQLite
    record = PlanRecord(
        id=plan.id,
        profile_json=plan.profile.model_dump_json(),
        subtasks_json=json.dumps([s.model_dump() for s in plan.subtasks]),
        forecast_json=json.dumps([f.model_dump() for f in plan.forecast]),
        adaptations_json="[]",
        status=plan.status,
        overall_confidence=str(plan.overall_confidence),
        total_cost=str(plan.total_cost),
        projected_revenue=str(plan.projected_revenue),
        projected_profit=str(plan.projected_profit),
        water_savings_pct=str(plan.water_savings_pct),
        days_elapsed="0",
    )
    db.add(record)
    db.commit()

    return plan
