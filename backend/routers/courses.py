from datetime import datetime, timedelta, timezone
import traceback
from typing import Any, Union

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import inspect
from sqlalchemy.orm import Session

from backend.database import get_db
from backend.models import AsistenciaSemanal, Calificacion

router = APIRouter()

ECUADOR_TZ = timezone(timedelta(hours=-5))

DAY_ALIASES: dict[str, tuple[str, ...]] = {
    "lunes": ("lun", "lunes", "mon", "monday", "0"),
    "martes": ("mar", "martes", "tue", "tuesday", "1"),
    "miercoles": ("mie", "mié", "miercoles", "miércoles", "wed", "wednesday", "2"),
    "jueves": ("jue", "jueves", "thu", "thursday", "3"),
    "viernes": ("vie", "viernes", "fri", "friday", "4"),
}


def _get_live_columns(db: Session, model_cls: Any) -> set[str]:
    mapper = inspect(model_cls)
    orm_cols = {col.key for col in mapper.columns if hasattr(model_cls, col.key)}
    bind = db.get_bind()
    if bind is None:
        return orm_cols
    db_cols = {
        col["name"]
        for col in inspect(bind).get_columns(mapper.local_table.name)

    }
    return orm_cols & db_cols if db_cols else orm_cols


def _extract_payload(
    payload: Union[dict[str, Any], list[dict[str, Any]]],
) -> tuple[str, list[dict[str, Any]]]:
    if isinstance(payload, list):
        return "", [x for x in payload if isinstance(x, dict)]
    if not isinstance(payload, dict):
        return "", []

    raw_course = (
        payload.get("course_id")
        or payload.get("course")
        or payload.get("curso")
        or ""
    )
    course_str = str(raw_course).strip()
    course_id = course_str.split(" (")[0].strip() if "(" in course_str else course_str

    students = (
        payload.get("students")
        or payload.get("grades")
        or payload.get("calificaciones")
        or []
    )
    if not isinstance(students, list):
        return course_id, []
    return course_id, [x for x in students if isinstance(x, dict)]


def _parse_attendance_days(item: dict[str, Any]) -> dict[str, bool] | None:
    raw_att = item.get("asistencia")
    if raw_att is None:
        raw_att = item.get("attendance")

    if isinstance(raw_att, dict):
        normalized = {str(k).strip().lower(): bool(v) for k, v in raw_att.items()}
        parsed: dict[str, bool] = {}
        matched = False
        for db_day, aliases in DAY_ALIASES.items():
            for alias in aliases:
                if alias in normalized:
                    parsed[db_day] = normalized[alias]
                    matched = True
                    break
            if db_day not in parsed:
                parsed[db_day] = False
        return parsed if matched else None

    if isinstance(raw_att, list) and len(raw_att) > 0:
        day_keys = ("lunes", "martes", "miercoles", "jueves", "viernes")
        if all(isinstance(x, bool) for x in raw_att):
            return {
                day_keys[idx]: bool(raw_att[idx]) if idx < len(raw_att) else False
                for idx in range(5)
            }
        lowered_items = {str(x).strip().lower() for x in raw_att}
        return {
            db_day: any(alias in lowered_items for alias in aliases)
            for db_day, aliases in DAY_ALIASES.items()
        }

    direct_matches: dict[str, bool] = {}
    for db_day, aliases in DAY_ALIASES.items():
        for alias in aliases:
            if alias in item and item[alias] is not None:
                direct_matches[db_day] = bool(item[alias])
                break
            upper_alias = alias.upper()
            if upper_alias in item and item[upper_alias] is not None:
                direct_matches[db_day] = bool(item[upper_alias])
                break
    if direct_matches:
        return {
            db_day: direct_matches.get(db_day, False)
            for db_day in ("lunes", "martes", "miercoles", "jueves", "viernes")
        }

    return None


@router.put("/api/v1/courses/update-grades")
async def update_grades(
    payload: Union[dict[str, Any], list[dict[str, Any]]],
    db: Session = Depends(get_db),
):
    try:
        course_id, students = _extract_payload(payload)
        cal_cols = _get_live_columns(db, Calificacion)
        att_cols = _get_live_columns(db, AsistenciaSemanal)

        updated_count = 0
        attendance_count = 0
        now = datetime.now(ECUADOR_TZ)

        for item in students:
            student_code = str(
                item.get("student_id")
                or item.get("codigo")
                or item.get("id")
                or ""
            ).strip()
            if not student_code:
                continue

            item_course = str(item.get("course_id") or course_id or "").strip()

            raw_grade = (
                item.get("grade")
                if item.get("grade") is not None
                else item.get("calificacion")
                if item.get("calificacion") is not None
                else item.get("score")
                if item.get("score") is not None
                else item.get("nota")
            )
            if raw_grade is not None:
                grade_val = float(raw_grade)
                cal_query = db.query(Calificacion).filter(
                    Calificacion.student_id == student_code
                )
                if item_course and "course_id" in cal_cols:
                    cal_query = cal_query.filter(Calificacion.course_id == item_course)

                cal_record = cal_query.first()
                if cal_record is not None:
                    if "grade" in cal_cols:
                        cal_record.grade = grade_val
                    if "updated_at" in cal_cols:
                        cal_record.updated_at = now
                    if "codigo" in cal_cols and item.get("codigo"):
                        cal_record.codigo = str(item["codigo"]).strip()
                else:
                    new_cal: dict[str, Any] = {"student_id": student_code}
                    if "course_id" in cal_cols and item_course:
                        new_cal["course_id"] = item_course
                    if "grade" in cal_cols:
                        new_cal["grade"] = grade_val
                    if "updated_at" in cal_cols:
                        new_cal["updated_at"] = now
                    if "codigo" in cal_cols and item.get("codigo"):
                        new_cal["codigo"] = str(item["codigo"]).strip()
                    db.add(Calificacion(**new_cal))
                updated_count += 1

            parsed_days = _parse_attendance_days(item)
            if parsed_days is not None and att_cols:
                att_query = db.query(AsistenciaSemanal).filter(
                    AsistenciaSemanal.student_id == student_code
                )
                if item_course and "course_id" in att_cols:
                    att_query = att_query.filter(
                        AsistenciaSemanal.course_id == item_course
                    )

                att_record = att_query.first()
                if att_record is not None:
                    for day_name, day_val in parsed_days.items():
                        if day_name in att_cols:
                            setattr(att_record, day_name, day_val)
                    if "updated_at" in att_cols:
                        att_record.updated_at = now
                else:
                    new_att: dict[str, Any] = {"student_id": student_code}
                    if "course_id" in att_cols and item_course:
                        new_att["course_id"] = item_course
                    for day_name, day_val in parsed_days.items():
                        if day_name in att_cols:
                            new_att[day_name] = day_val
                    if "updated_at" in att_cols:
                        new_att["updated_at"] = now
                    db.add(AsistenciaSemanal(**new_att))
                attendance_count += 1

        db.commit()
        return {
            "status": "success",
            "course_id": course_id,
            "updated_count": updated_count,
            "attendance_count": attendance_count,
        }
    except Exception as exc:
        db.rollback()
        print("=== UPDATE_GRADES TRACEBACK ===", flush=True)
        print(traceback.format_exc(), flush=True)
        raise HTTPException(status_code=500, detail=f"{type(exc).__name__}: {exc}")

@router.put("/api/v1/courses/update-attendance")
async def update_attendance(
    payload: Union[dict[str, Any], list[dict[str, Any]]],
    db: Session = Depends(get_db),
):
    try:
        course_id, students = _extract_payload(payload)
        att_cols = _get_live_columns(db, AsistenciaSemanal)

        attendance_count = 0
        now = datetime.now(ECUADOR_TZ)

        for item in students:
            student_code = str(
                item.get("student_id")
                or item.get("codigo")
                or item.get("id")
                or ""
            ).strip()
            if not student_code:
                continue

            item_course = str(item.get("course_id") or course_id or "").strip()
            parsed_days = _parse_attendance_days(item)

            if parsed_days is not None and att_cols:
                att_query = db.query(AsistenciaSemanal).filter(
                    AsistenciaSemanal.student_id == student_code
                )
                if item_course and "course_id" in att_cols:
                    att_query = att_query.filter(
                        AsistenciaSemanal.course_id == item_course
                    )

                att_record = att_query.first()
                if att_record is not None:
                    for day_name, day_val in parsed_days.items():
                        if day_name in att_cols:
                            setattr(att_record, day_name, day_val)
                    if "updated_at" in att_cols:
                        att_record.updated_at = now
                else:
                    new_att: dict[str, Any] = {"student_id": student_code}
                    if "course_id" in att_cols and item_course:
                        new_att["course_id"] = item_course
                    for day_name, day_val in parsed_days.items():
                        if day_name in att_cols:
                            new_att[day_name] = day_val
                    if "updated_at" in att_cols:
                        new_att["updated_at"] = now
                    db.add(AsistenciaSemanal(**new_att))
                attendance_count += 1

        db.commit()
        return {
            "status": "success",
            "course_id": course_id,
            "attendance_count": attendance_count,
        }
    except Exception as exc:
        db.rollback()
        print("=== UPDATE_ATTENDANCE TRACEBACK ===", flush=True)
        print(traceback.format_exc(), flush=True)
        raise HTTPException(status_code=500, detail=f"{type(exc).__name__}: {exc}")
