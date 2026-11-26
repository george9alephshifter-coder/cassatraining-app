from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from backend import models
from backend.database import get_db
from backend.schemas import (
    ComunicadoCreate,
    ComunicadoOut,
    ComunicacionCreate,
    ComunicacionOut,
)

router = APIRouter(prefix="/comunicaciones", tags=["Communications"])


@router.post("", response_model=ComunicacionOut, status_code=status.HTTP_201_CREATED)
def crear_comunicado(payload: ComunicadoCreate, db: Session = Depends(get_db)):
    try:
        nueva_comunicacion = models.ComunicacionDECModel(
            titulo=payload.titulo or "Sin título",
            contenido=payload.contenido or "",
            destinatario=payload.destinatario.upper() if payload.destinatario else None,
            fecha_creacion=datetime.utcnow(),
        )
        db.add(nueva_comunicacion)
        db.commit()
        db.refresh(nueva_comunicacion)
        return nueva_comunicacion
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e),
        )


@router.get("/{destino}", response_model=list[ComunicacionOut])
def obtener_comunicaciones(destino: str, db: Session = Depends(get_db)):
    return (
        db.query(models.ComunicacionDECModel)
        .filter(models.ComunicacionDECModel.destinatario == destino.upper())
        .order_by(models.ComunicacionDECModel.fecha_creacion.desc())
        .all()
    )