"""GET /api/dashboard/{plan_id} — full current plan state + extras."""
import json
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.models import FarmPlan, FarmProfile, Subtask, ForecastDataPoint, AdaptationEvent, AdvisoryRequest, AdvisoryResponse
from app.database import get_db, PlanRecord
from app.agent.executor import get_dashboard_extras, generate_advisory
from app.routers.adapt import _load_plan

router = APIRouter()


@router.get("/dashboard/{plan_id}")
def get_dashboard(plan_id: str, db: Session = Depends(get_db)):
    record = db.query(PlanRecord).filter(PlanRecord.id == plan_id).first()
    if not record:
        raise HTTPException(status_code=404, detail="Plan not found")

    plan = _load_plan(record)
    extras = get_dashboard_extras(plan)

    return {
        "plan": plan.model_dump(),
        "ndvi_series": extras["ndvi_series"],
        "current_weather": extras["current_weather"],
        "market_prices": extras["market_prices"],
        "latest_ndvi": extras["latest_ndvi"],
    }


@router.post("/advisory", response_model=AdvisoryResponse)
def get_advisory(req: AdvisoryRequest, db: Session = Depends(get_db)):
    record = db.query(PlanRecord).filter(PlanRecord.id == req.plan_id).first()
    if not record:
        raise HTTPException(status_code=404, detail="Plan not found")
    plan = _load_plan(record)
    return generate_advisory(plan, req.channel)


@router.get("/plans")
def list_plans(db: Session = Depends(get_db)):
    records = db.query(PlanRecord).order_by(PlanRecord.created_at.desc()).limit(20).all()
    return [
        {
            "id": r.id,
            "profile": json.loads(r.profile_json),
            "status": r.status,
            "overall_confidence": float(r.overall_confidence),
            "projected_profit": float(r.projected_profit),
            "created_at": str(r.created_at),
        }
        for r in records
    ]
