from datetime import date, datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict, Field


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


class ComunicacionCreate(BaseModel):
    codigo_expediente: Optional[str] = "Sin Expediente Asignado"
    materia: Optional[str] = None
    curso: Optional[str] = None

    emisor_rol: str = Field(..., min_length=1)
    emisor_id: str = Field(..., min_length=1)

    comunicado: str = Field(..., min_length=1)
    destino: str = Field(..., min_length=1)

    # Identifica a uno de los 12 docentes cuando sea necesario.
    receptor_username: Optional[str] = None
    receptor_nombre: Optional[str] = None
    receptor_materia: Optional[str] = None


class ComunicacionOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    codigo_expediente: Optional[str] = None
    materia: Optional[str] = None
    curso: Optional[str] = None

    emisor_rol: Optional[str] = None
    emisor_id: Optional[str] = None

    receptor_rol: Optional[str] = None
    receptor_username: Optional[str] = None
    receptor_nombre: Optional[str] = None
    receptor_materia: Optional[str] = None

    comunicado: Optional[str] = None
    archivo_url: Optional[str] = None
    estado: Optional[str] = None

    creado_en: Optional[datetime] = None
    sincronizado_en: Optional[datetime] = None




class QuimestreGrades(BaseModel):
    parcial1: float = Field(..., ge=0, le=10)
    parcial2: float = Field(..., ge=0, le=10)
    examen: float = Field(..., ge=0, le=10)
    final: float = Field(..., ge=0, le=10)


class StudentGrades(BaseModel):
    quimestre1: QuimestreGrades
    quimestre2: QuimestreGrades
    promedioFinal: float = Field(..., ge=0, le=10)


class GradeStudentPayload(BaseModel):
    id: str = Field(..., min_length=1)
    name: str = Field(..., min_length=1)
    grades: StudentGrades


class GradesUpdatePayload(BaseModel):
    course_id: str = Field(..., min_length=1)
    teacher_username: str = Field(..., min_length=1)
    subject: str = Field(..., min_length=1)
    academic_year: str = Field(..., min_length=1)
    students: list[GradeStudentPayload]


class AttendanceDaysPayload(BaseModel):
    LUN: bool
    MAR: bool
    MIE: bool
    JUE: bool
    VIE: bool


class AttendanceStudentPayload(BaseModel):
    codigo: str = Field(..., min_length=1)
    estudiante: str = Field(..., min_length=1)
    asistencia: AttendanceDaysPayload


class AttendanceUpdatePayload(BaseModel):
    course_id: str = Field(..., min_length=1)
    teacher_username: str = Field(..., min_length=1)
    subject: str = Field(..., min_length=1)
    academic_year: str = Field(..., min_length=1)
    week_start: date
    students: list[AttendanceStudentPayload]


class SaveRecordsPayload(BaseModel):
    course_id: str
    records: list
