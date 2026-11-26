from datetime import datetime
from typing import Optional
from uuid import UUID
from pydantic import BaseModel, ConfigDict, Field



class ComunicadoCreate(BaseModel):
    titulo: Optional[str] = None
    contenido: Optional[str] = None
    destinatario: Optional[str] = None


class ComunicadoOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    titulo: str
    contenido: str
    destinatario: Optional[str] = None
    fecha_creacion: Optional[datetime] = None


ComunicacionCreate = ComunicadoCreate
ComunicacionOut = ComunicadoOut

class CalificacionUpdate(BaseModel):
    estudiante_id: UUID
    materia_id: UUID
    periodo_evaluacion: str
    nota: float = Field(..., ge=0.0, le=10.0, description="Nota debe estar entre 0.00 y 10.00")
    docente_id: Optional[UUID] = None

class CalificacionResponse(BaseModel):
    mensaje: str
    estudiante_id: UUID
    materia_id: UUID
    nota_actualizada: float