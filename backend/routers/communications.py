from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from backend.database import get_db
from backend.models import ComunicacionDECEModel
from backend.schemas import ComunicacionCreate, ComunicacionOut

router = APIRouter(prefix="/api/v1/comunicaciones", tags=["Communications"])


@router.post("", response_model=ComunicacionOut, status_code=status.HTTP_201_CREATED)
def create_comunicacion(payload: ComunicacionCreate, db: Session = Depends(get_db)):
    nueva = ComunicacionDECEModel(
        codigo_expediente=payload.codigo_expediente,
        materia=payload.materia,
        curso=payload.curso,
        emisor_rol=payload.emisor_rol,
        emisor_id=payload.emisor_id,
        comunicado=payload.comunicado,
        receptor_rol=payload.destino,
        estado="ENVIADO",
    )
    db.add(nueva)
    db.commit()
    db.refresh(nueva)
    return nueva


@router.get("/{destino}", response_model=list[ComunicacionOut])
def obtener_comunicaciones(destino: str, db: Session = Depends(get_db)):
    return (
        db.query(ComunicacionDECEModel)
        .filter(ComunicacionDECEModel.receptor_rol == destino)
        .order_by(ComunicacionDECEModel.sincronizado_en.desc())
        .all()
    )
