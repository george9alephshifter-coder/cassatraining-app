from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from backend.database import get_db
from backend import models
from backend.schemas import ComunicacionCreate, ComunicacionOut

router = APIRouter(prefix="/comunicaciones", tags=["Communications"])


@router.post("", response_model=ComunicacionOut, status_code=status.HTTP_201_CREATED)
def crear_comunicado(payload: ComunicacionCreate, db: Session = Depends(get_db)):
    try:
        nueva_comunicacion = models.ComunicacionDECEModel(
            codigo_expediente=payload.codigo_expediente,
            materia=payload.materia,
            curso=payload.curso,
            emisor_rol=payload.emisor_rol,
            emisor_id=payload.emisor_id,
            receptor_rol=(payload.destino.upper() if payload.destino else None),
            comunicado=payload.comunicado,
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
        db.query(models.ComunicacionDECEModel)
        .filter(models.ComunicacionDECEModel.receptor_rol == destino.upper())
        .order_by(models.ComunicacionDECEModel.sincronizado_en.desc())
        .all()
    )
