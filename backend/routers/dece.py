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
    destino: Optional[str] = None

    receptor_username: Optional[str] = None
    receptor_nombre: Optional[str] = None
    receptor_materia: Optional[str] = None

    comunicado: str
    archivo_url: Optional[str] = None


@router.post("/api/dece/comunicaciones")
def crear_comunicacion(
    payload: ComunicacionCreate,
    db: Session = Depends(get_db),
):
    receptor_rol = "DOCENTE" if payload.receptor_username else (
        payload.destino or "DECE"
    )

    query = text("""
        INSERT INTO public.comunicaciones_dece (
            codigo_expediente, materia, curso,
            emisor_rol, emisor_id, receptor_rol,
            receptor_username, receptor_nombre, receptor_materia,
            comunicado, archivo_url, estado, sincronizado_en
        )
        VALUES (
            :codigo_expediente, :materia, :curso,
            :emisor_rol, :emisor_id, :receptor_rol,
            :receptor_username, :receptor_nombre, :receptor_materia,
            :comunicado, :archivo_url, 'ENVIADO', :sincronizado_en
        )
        RETURNING *;
    """)

    try:
        result = db.execute(query, {
            "codigo_expediente": payload.codigo_expediente or "REPORTE-GENERAL",
            "materia": payload.materia or "General",
            "curso": payload.curso or "General",
            "emisor_rol": payload.emisor_rol or "DECE",
            "emisor_id": payload.emisor_id or "DECE-001",
            "receptor_rol": receptor_rol,
            "receptor_username": payload.receptor_username,
            "receptor_nombre": payload.receptor_nombre,
            "receptor_materia": payload.receptor_materia,
            "comunicado": payload.comunicado,
            "archivo_url": payload.archivo_url,
            "sincronizado_en": datetime.now(
                pytz.timezone("America/Guayaquil")
            ),
        })
        saved = result.mappings().one()
        db.commit()
        return {"status": "success", "data": dict(saved)}

    except Exception as error:
        db.rollback()
        raise HTTPException(500, f"Error PostgreSQL: {error}")


@router.get("/api/dece/comunicaciones/{curso}")
def obtener_historial_curso(curso: str, db: Session = Depends(get_db)):
    result = db.execute(
        text("""
            SELECT *
            FROM public.comunicaciones_dece
            WHERE curso = :curso
            ORDER BY sincronizado_en DESC
        """),
        {"curso": curso},
    )
    return [dict(row) for row in result.mappings().all()]
