from fastapi import APIRouter, Depends, status
from sqlalchemy import or_
from sqlalchemy.orm import Session
from sqlalchemy import or_


from backend.database import get_db
from backend.models import ComunicacionDECEModel
from backend.schemas import ComunicacionCreate, ComunicacionOut

router = APIRouter(
    prefix="/api/v1/comunicaciones",
    tags=["Communications"],
)


def normalizar_rol(rol: str | None) -> str:
    if not rol:
        return ""

    equivalencias = {
        "DOCENTE": "DOCENTES",
        "DOCENTES": "DOCENTES",
        "DECE": "DECE",
        "VICERRECTORA": "VICERRECTORADO",
        "VICERRECTORADO": "VICERRECTORADO",
        "RECTORA": "RECTORADO",
        "RECTORADO": "RECTORADO",
    }

    rol_limpio = rol.strip().upper()
    return equivalencias.get(rol_limpio, rol_limpio)



@router.post(
    "",
    response_model=ComunicacionOut,
    status_code=status.HTTP_201_CREATED,
)
def create_comunicacion(
    payload: ComunicacionCreate,
    db: Session = Depends(get_db),
):
    
nueva = ComunicacionDECEModel(
    codigo_expediente=(
        payload.codigo_expediente or "Sin Expediente Asignado"
    ),
    materia=payload.materia,
    curso=payload.curso,

    emisor_rol=normalizar_rol(payload.emisor_rol),
    emisor_id=payload.emisor_id,

    receptor_rol=normalizar_rol(payload.destino),
    receptor_username=payload.receptor_username,
    receptor_nombre=payload.receptor_nombre,
    receptor_materia=payload.receptor_materia,

    comunicado=payload.comunicado,
    estado="ENVIADO",
)



# Panel general: muestra absolutamente todas las comunicaciones.
# Esta ruta debe estar antes de /{destino}.
@router.get("/panel/todas", response_model=list[ComunicacionOut])
def obtener_panel_general(db: Session = Depends(get_db)):
    return (
        db.query(ComunicacionDECEModel)
        .order_by(ComunicacionDECEModel.sincronizado_en.desc())
        .all()
    )


# Bandeja completa de un rol: mensajes enviados y recibidos.
@router.get("/panel/rol/{rol}", response_model=list[ComunicacionOut])
def obtener_panel_por_rol(
    rol: str,
    db: Session = Depends(get_db),
):
    rol_normalizado = normalizar_rol(rol)

    return (
        db.query(ComunicacionDECEModel)
        .filter(
            or_(
                ComunicacionDECEModel.receptor_rol == rol_normalizado,
                ComunicacionDECEModel.emisor_rol == rol_normalizado,
            )
        )
        .order_by(ComunicacionDECEModel.sincronizado_en.desc())
        .all()
    )

@router.get(
    "/panel/docente/{username}",
    response_model=list[ComunicacionOut],
)
def obtener_panel_docente(
    username: str,
    db: Session = Depends(get_db),
):
    return (
        db.query(ComunicacionDECEModel)
        .filter(
            or_(
                ComunicacionDECEModel.emisor_id == username,
                ComunicacionDECEModel.receptor_username == username,
                ComunicacionDECEModel.receptor_rol == "DOCENTES",
            )
        )
        .order_by(
            ComunicacionDECEModel.sincronizado_en.desc()
        )
        .all()
    )


# Solo mensajes recibidos por un destino.
@router.get("/{destino}", response_model=list[ComunicacionOut])
def obtener_comunicaciones(
    destino: str,
    db: Session = Depends(get_db),
):
    destino_normalizado = normalizar_rol(destino)

    return (
        db.query(ComunicacionDECEModel)
        .filter(
            ComunicacionDECEModel.receptor_rol == destino_normalizado
        )
        .order_by(ComunicacionDECEModel.sincronizado_en.desc())
        .all()
    )
