from datetime import datetime
from typing import Optional

import pytz
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy import text
from sqlalchemy.orm import Session

from backend.database import get_db


router = APIRouter()


class ComunicacionCreate(BaseModel):
    codigo_expediente: Optional[str] = None
    materia: Optional[str] = None
    curso: Optional[str] = None
    emisor_rol: Optional[str] = None
    emisor_id: Optional[str] = None
    receptor_rol: Optional[str] = None
    destino: Optional[str] = None
    comunicado: str
    archivo_url: Optional[str] = None


@router.post("/api/dece/comunicaciones")
def crear_comunicacion(
    payload: ComunicacionCreate,
    db: Session = Depends(get_db),
):
    receptor_rol = (
        payload.receptor_rol
        or payload.destino
        or "DECE"
    )

    ahora = datetime.now(
        pytz.timezone("America/Guayaquil")
    )

    query = text("""
        INSERT INTO comunicaciones_dece (
            codigo_expediente,
            materia,
            curso,
            emisor_rol,
            emisor_id,
            receptor_rol,
            comunicado,
            archivo_url,
            estado,
            sincronizado_en
        )
        VALUES (
            :codigo_expediente,
            :materia,
            :curso,
            :emisor_rol,
            :emisor_id,
            :receptor_rol,
            :comunicado,
            :archivo_url,
            :estado,
            :sincronizado_en
        )
        RETURNING
            id,
            codigo_expediente,
            materia,
            curso,
            emisor_rol,
            emisor_id,
            receptor_rol,
            comunicado,
            archivo_url,
            estado,
            sincronizado_en
    """)

    parameters = {
        "codigo_expediente": (
            payload.codigo_expediente
            or "REPORTE-GENERAL"
        ),
        "materia": payload.materia or "General",
        "curso": payload.curso or "General",
        "emisor_rol": payload.emisor_rol or "DOCENTE",
        "emisor_id": payload.emisor_id or "SISTEMA-001",
        "receptor_rol": receptor_rol,
        "comunicado": payload.comunicado,
        "archivo_url": payload.archivo_url,
        "estado": "ENVIADO",
        "sincronizado_en": ahora,
    }

    try:
        result = db.execute(query, parameters)
        saved = result.mappings().one()
        db.commit()

        return {
            "status": "success",
            "message": "Comunicado guardado correctamente",
            "data": dict(saved),
        }

    except Exception as error:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail=f"Error PostgreSQL: {error}",
        )


@router.get("/api/dece/comunicaciones/{curso}")
def obtener_historial_curso(
    curso: str,
    db: Session = Depends(get_db),
):
    query = text("""
        SELECT
            id,
            codigo_expediente,
            materia,
            curso,
            emisor_rol,
            emisor_id,
            receptor_rol,
            comunicado,
            archivo_url,
            estado,
            sincronizado_en
        FROM comunicaciones_dece
        WHERE curso = :curso
        ORDER BY sincronizado_en DESC
    """)

    result = db.execute(query, {"curso": curso})
    return [dict(row) for row in result.mappings().all()]

# DECE communication database fix applied
