from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from backend.database import get_db
from backend.models import AsistenciaSemanal, Calificacion
from backend.schemas import GradesUpdatePayload, AttendanceUpdatePayload

router = APIRouter()


@router.put("/api/v1/courses/update-grades")
def update_grades(
    payload: GradesUpdatePayload,
    db: Session = Depends(get_db),
):
    inserted = 0
    updated = 0
    now = datetime.now(timezone.utc)

    try:
        for student in payload.students:
            existing = (
                db.query(Calificacion)
                .filter(
                    Calificacion.course_id == payload.course_id,
                    Calificacion.student_id == student.id,
                    Calificacion.subject == payload.subject,
                    Calificacion.academic_year == payload.academic_year,
                )
                .first()
            )

            q1 = student.grades.quimestre1
            q2 = student.grades.quimestre2

            values = {
                "codigo": student.id,
                "student_name": student.name,
                "subject": payload.subject,
                "teacher_username": payload.teacher_username,
                "academic_year": payload.academic_year,
                "grade": student.grades.promedioFinal,
                "q1_parcial1": q1.parcial1,
                "q1_parcial2": q1.parcial2,
                "q1_examen": q1.examen,
                "q1_final": q1.final,
                "q2_parcial1": q2.parcial1,
                "q2_parcial2": q2.parcial2,
                "q2_examen": q2.examen,
                "q2_final": q2.final,
                "promedio_final": student.grades.promedioFinal,
                "updated_at": now,
            }

            if existing:
                for field, value in values.items():
                    setattr(existing, field, value)
                updated += 1
            else:
                db.add(
                    Calificacion(
                        course_id=payload.course_id,
                        student_id=student.id,
                        **values,
                    )
                )
                inserted += 1

        db.commit()

        return {
            "status": "success",
            "received": len(payload.students),
            "inserted": inserted,
            "updated": updated,
            "failed": 0,
        }

    except Exception as exc:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail=f"Could not save grades: {type(exc).__name__}: {exc}",
        )


@router.put("/api/v1/courses/update-attendance")
def update_attendance(
    payload: AttendanceUpdatePayload,
    db: Session = Depends(get_db),
):
    inserted = 0
    updated = 0
    now = datetime.now(timezone.utc)

    try:
        for student in payload.students:
            existing = (
                db.query(AsistenciaSemanal)
                .filter(
                    AsistenciaSemanal.course_id == payload.course_id,
                    AsistenciaSemanal.student_id == student.codigo,
                    AsistenciaSemanal.subject == payload.subject,
                    AsistenciaSemanal.academic_year == payload.academic_year,
                    AsistenciaSemanal.week_start == payload.week_start,
                )
                .first()
            )

            values = {
                "codigo": student.codigo,
                "student_name": student.estudiante,
                "subject": payload.subject,
                "teacher_username": payload.teacher_username,
                "academic_year": payload.academic_year,
                "week_start": payload.week_start,
                "lunes": student.asistencia.LUN,
                "martes": student.asistencia.MAR,
                "miercoles": student.asistencia.MIE,
                "jueves": student.asistencia.JUE,
                "viernes": student.asistencia.VIE,
                "updated_at": now,
            }

            if existing:
                for field, value in values.items():
                    setattr(existing, field, value)
                updated += 1
            else:
                db.add(
                    AsistenciaSemanal(
                        course_id=payload.course_id,
                        student_id=student.codigo,
                        **values,
                    )
                )
                inserted += 1

        db.commit()

        return {
            "status": "success",
            "received": len(payload.students),
            "inserted": inserted,
            "updated": updated,
            "failed": 0,
        }

    except Exception as exc:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail=f"Could not save attendance: {type(exc).__name__}: {exc}",
        )
