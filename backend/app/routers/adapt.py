"""POST /api/adapt — trigger replanning with a weather or market event."""
import json
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.models import AdaptRequest, FarmPlan, FarmProfile, Subtask, ForecastDataPoint, AdaptationEvent
from app.database import get_db, PlanRecord
from app.agent.adapter import handle_event

router = APIRouter()


def _load_plan(record: PlanRecord) -> FarmPlan:
    """Reconstruct FarmPlan from DB record."""
    profile = FarmProfile.model_validate_json(record.profile_json)
    subtasks = [Subtask.model_validate(s) for s in json.loads(record.subtasks_json)]
    forecast = [ForecastDataPoint.model_validate(f) for f in json.loads(record.forecast_json)]
    adaptations = [AdaptationEvent.model_validate(a) for a in json.loads(record.adaptations_json)]
    return FarmPlan(
        id=record.id,
        profile=profile,
        subtasks=subtasks,
        forecast=forecast,
        adaptations=adaptations,
        status=record.status,
        overall_confidence=float(record.overall_confidence),
        total_cost=float(record.total_cost),
        projected_revenue=float(record.projected_revenue),
        projected_profit=float(record.projected_profit),
        water_savings_pct=float(record.water_savings_pct),
        days_elapsed=int(record.days_elapsed),
        created_at=str(record.created_at),
        updated_at=str(record.updated_at),
    )


@router.post("/adapt", response_model=FarmPlan)
def adapt_plan(req: AdaptRequest, db: Session = Depends(get_db)):
    record = db.query(PlanRecord).filter(PlanRecord.id == req.plan_id).first()
    if not record:
        raise HTTPException(status_code=404, detail="Plan not found")

    plan = _load_plan(record)
    updated_plan = handle_event(plan, req.event_type, req.severity, req.day)

    # Persist updated plan
    record.subtasks_json = json.dumps([s.model_dump() for s in updated_plan.subtasks])
    record.forecast_json = json.dumps([f.model_dump() for f in updated_plan.forecast])
    record.adaptations_json = json.dumps([a.model_dump() for a in updated_plan.adaptations])
    record.overall_confidence = str(updated_plan.overall_confidence)
    record.projected_profit = str(updated_plan.projected_profit)
    record.water_savings_pct = str(updated_plan.water_savings_pct)
    record.days_elapsed = str(req.day)
    db.commit()

    return updated_plan
