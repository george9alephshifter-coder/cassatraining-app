from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

from backend.database import get_db
from backend.models import DECEReport, ComunicacionDECEModel

router = APIRouter(prefix="/api/dece", tags=["DECE Reports"])


class ComunicacionSchema(BaseModel):
    codigo_expediente: Optional[str] = None
    materia: Optional[str] = None
    curso: Optional[str] = None
    emisor_rol: str
    emisor_id: str
    receptor_rol: Optional[str] = None
    comunicado: str


@router.post("/comunicaciones")
def crear_comunicacion(data: ComunicacionSchema, db: Session = Depends(get_db)):
    nuevo_mensaje = ComunicacionDECEModel(
        codigo_expediente=data.codigo_expediente,
        materia=data.materia,
        curso=data.curso,
        emisor_rol=data.emisor_rol,
        emisor_id=data.emisor_id,
        receptor_rol=data.receptor_rol,
        comunicado=data.comunicado,
    )
    db.add(nuevo_mensaje)
    db.commit()
    db.refresh(nuevo_mensaje)
    return nuevo_mensaje
