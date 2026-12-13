from datetime import datetime
from typing import Optional

import pytz
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session

from backend.database import get_db
from backend.models import ComunicacionDECEModel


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
    try:
        # receptor_rol is required by PostgreSQL.
        # The frontend sends the destination as "destino".
        receptor_rol = (
            payload.receptor_rol
            or payload.destino
            or "DECE"
        )

        ahora = datetime.now(
            pytz.timezone("America/Guayaquil")
        )

        nuevo_mensaje = ComunicacionDECEModel(
            codigo_expediente=(
                payload.codigo_expediente
                or "REPORTE-GENERAL"
            ),
            materia=payload.materia or "General",
            curso=payload.curso or "General",
            emisor_rol=payload.emisor_rol or "DOCENTE",
            emisor_id=payload.emisor_id or "SISTEMA-001",
            receptor_rol=receptor_rol,
            comunicado=payload.comunicado,
            archivo_url=payload.archivo_url,
            estado="ENVIADO",
            sincronizado_en=ahora,
        )

        db.add(nuevo_mensaje)
        db.commit()
        db.refresh(nuevo_mensaje)

        return {
            "status": "success",
            "message": "Comunicado guardado correctamente",
            "data": {
                "id": nuevo_mensaje.id,
                "codigo_expediente": (
                    nuevo_mensaje.codigo_expediente
                ),
                "materia": nuevo_mensaje.materia,
                "curso": nuevo_mensaje.curso,
                "emisor_rol": nuevo_mensaje.emisor_rol,
                "receptor_rol": nuevo_mensaje.receptor_rol,
                "comunicado": nuevo_mensaje.comunicado,
                "estado": nuevo_mensaje.estado,
                "sincronizado_en": (
                    nuevo_mensaje.sincronizado_en
                ),
            },
        }

    except Exception as error:
        db.rollback()

        print(
            f"ERROR guardando comunicación DECE: {error}"
        )

        raise HTTPException(
            status_code=500,
            detail=f"Error PostgreSQL: {error}",
        )


@router.get("/api/dece/comunicaciones/{curso}")
def obtener_historial_curso(
    curso: str,
    db: Session = Depends(get_db),
):
    return (
        db.query(ComunicacionDECEModel)
        .filter(
            ComunicacionDECEModel.curso == curso
        )
        .order_by(
            ComunicacionDECEModel.sincronizado_en.desc()
        )
        .all()
    )
