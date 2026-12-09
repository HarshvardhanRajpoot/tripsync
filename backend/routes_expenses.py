"""
Trip expenses. Any member can add what they paid; every member can see all of them.

POST   /api/trips/{id}/expenses               -> add an expense (paid by the logged-in user)
GET    /api/trips/{id}/expenses               -> all expenses of the trip, newest first
DELETE /api/trips/{id}/expenses/{expense_id}  -> remove one (only the person who added it)
"""
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

import auth
import models
from database import get_db
from routes_optimizer import _require_member

router = APIRouter()

CATEGORIES = {"travel", "stay", "food", "activities", "other"}


class ExpenseCreate(BaseModel):
    description: str = Field(..., min_length=1, max_length=80)
    amount: float = Field(..., gt=0, le=10_000_000)
    category: Optional[str] = "other"


def _out(e: models.Expense, names: dict[int, str]) -> dict:
    return {
        "id": e.id,
        "description": e.description or "",
        "amount": e.amount,
        "category": e.category or "other",
        "paid_by": e.paid_by,
        "paid_by_name": names.get(e.paid_by, "Unknown"),
        "created_at": e.created_at.isoformat() if e.created_at else None,
    }


def _names(trip_id: int, db: Session) -> dict[int, str]:
    rows = (db.query(models.User.id, models.User.name)
            .join(models.TripMember, models.TripMember.user_id == models.User.id)
            .filter(models.TripMember.trip_id == trip_id).all())
    return {uid: name for uid, name in rows}


@router.post("/api/trips/{trip_id}/expenses")
def add_expense(trip_id: int, body: ExpenseCreate, db: Session = Depends(get_db),
                current_user: models.User = Depends(auth.get_current_user)):
    _require_member(trip_id, current_user.id, db)
    category = body.category if body.category in CATEGORIES else "other"
    exp = models.Expense(trip_id=trip_id, paid_by=current_user.id, amount=round(body.amount, 2),
                         description=body.description.strip(), category=category)
    db.add(exp)
    db.commit()
    db.refresh(exp)
    return _out(exp, _names(trip_id, db))


@router.get("/api/trips/{trip_id}/expenses")
def list_expenses(trip_id: int, db: Session = Depends(get_db),
                  current_user: models.User = Depends(auth.get_current_user)):
    _require_member(trip_id, current_user.id, db)
    names = _names(trip_id, db)
    rows = (db.query(models.Expense).filter(models.Expense.trip_id == trip_id)
            .order_by(models.Expense.created_at.desc(), models.Expense.id.desc()).all())
    return [_out(e, names) for e in rows]


@router.delete("/api/trips/{trip_id}/expenses/{expense_id}")
def delete_expense(trip_id: int, expense_id: int, db: Session = Depends(get_db),
                   current_user: models.User = Depends(auth.get_current_user)):
    _require_member(trip_id, current_user.id, db)
    exp = (db.query(models.Expense)
           .filter(models.Expense.id == expense_id, models.Expense.trip_id == trip_id).first())
    if not exp:
        raise HTTPException(status_code=404, detail="Expense not found")
    if exp.paid_by != current_user.id:
        raise HTTPException(status_code=403, detail="Only the person who added an expense can delete it")
    db.delete(exp)
    db.commit()
    return {"ok": True}
