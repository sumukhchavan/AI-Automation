"""POST /api/simulate — what-if scenario (does NOT save to DB)."""
import json
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.models import SimulateRequest, FarmPlan
from app.database import get_db, PlanRecord
from app.agent.adapter import handle_event
from app.routers.adapt import _load_plan

router = APIRouter()


@router.post("/simulate", response_model=FarmPlan)
def simulate_scenario(req: SimulateRequest, db: Session = Depends(get_db)):
    """
    Run a what-if simulation — returns the hypothetical plan
    WITHOUT persisting changes to the database.
    """
    record = db.query(PlanRecord).filter(PlanRecord.id == req.plan_id).first()
    if not record:
        raise HTTPException(status_code=404, detail="Plan not found")

    plan = _load_plan(record)
    simulated = handle_event(plan, req.scenario, req.severity, req.day)
    simulated.status = "simulated"

    return simulated
