from pydantic import BaseModel, ConfigDict, Field


class SaveRecordsPayload(BaseModel):
    course_id: str
    records: list

from datetime import datetime
from typing import Optional
from uuid import UUID


class DispatchPayload(BaseModel):
    destination: Optional[str] = None
    sender_role: Optional[str] = None
    case_code: Optional[str] = None
    observations: Optional[str] = None
    file_name: Optional[str] = None


class LessonPlanRequest(BaseModel):
    subject: str
    grade_level: str
    topic: str
    duration_minutes: int
    learning_objectives: str


class SaveRecordsPayload(BaseModel):
    course_id: str
    records: list


class ComunicacionCreate(BaseModel):
    codigo_expediente: Optional[str] = None
    materia: Optional[str] = None
    curso: Optional[str] = None
    emisor_rol: Optional[str] = None
    emisor_id: Optional[str] = None
    comunicado: Optional[str] = None
    destino: Optional[str] = None


class ComunicacionOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    codigo_expediente: Optional[str] = None
    materia: Optional[str] = None
    curso: Optional[str] = None
    emisor_rol: Optional[str] = None
    emisor_id: Optional[str] = None
    receptor_rol: Optional[str] = None
    comunicado: Optional[str] = None
    sincronizado_en: Optional[datetime] = None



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
