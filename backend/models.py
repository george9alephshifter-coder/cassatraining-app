from sqlalchemy import Column, Integer, String, Float, Boolean, ForeignKey, DateTime, Text, Date
from sqlalchemy.orm import relationship
from sqlalchemy.dialects.postgresql import UUID
import uuid
from datetime import datetime, timezone, date
from backend.database import Base
from backend.models import User



class Role(Base):
    __tablename__ = "roles"
    __table_args__ = {"extend_existing": True}

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(50), unique=True, nullable=False)
    description = Column(String(255), nullable=True)
    users = relationship("User", back_populates="role")


class User(Base):
    __tablename__ = "users"
    __table_args__ = {"extend_existing": True}

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(100), unique=True, nullable=False, index=True)
    hashed_password = Column(String(255), nullable=False)
    first_name = Column(String(100), nullable=False)
    last_name = Column(String(100), nullable=False)
    role_id = Column(Integer, ForeignKey("roles.id"), nullable=False)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    role = relationship(Role, back_populates="users")
    evaluations_created = relationship(
        "Evaluation",
        foreign_keys="[Evaluation.teacher_id]",
        back_populates="teacher",
    )
    evaluations_received = relationship(
        "Evaluation",
        foreign_keys="[Evaluation.student_id]",
        back_populates="student",
    )
    asistencias = relationship("Asistencia", back_populates="student")


class Evaluation(Base):
    __tablename__ = "evaluations"
    __table_args__ = {"extend_existing": True}

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(150), nullable=False)
    comments = Column(Text, nullable=True)
    score = Column(String(10), nullable=True)

    teacher_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    student_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    teacher = relationship(
        User, foreign_keys=[teacher_id], back_populates="evaluations_created"
    )
    student = relationship(
        User, foreign_keys=[student_id], back_populates="evaluations_received"
    )


class Calificacion(Base):
    __tablename__ = "calificaciones"
    __table_args__ = {"extend_existing": True}

    id = Column(Integer, primary_key=True, index=True)
    course_id = Column(String, nullable=True, index=True)
    student_id = Column(String, nullable=False, index=True)
    grade = Column(Float, nullable=True)
    updated_at = Column(
        DateTime,
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
    )
    codigo = Column(String, nullable=True)

    @property
    def score(self):
        return self.grade

    @score.setter
    def score(self, value):
        self.grade = value

    @property
    def calificacion(self):
        return self.grade

    @calificacion.setter
    def calificacion(self, value):
        self.grade = value

class AsistenciaSemanal(Base):
    __tablename__ = "asistencia"
    __table_args__ = {"extend_existing": True}

    id = Column(Integer, primary_key=True, index=True)
    course_id = Column(String, nullable=True, index=True)
    student_id = Column(String, nullable=False, index=True)
    lunes = Column(Boolean, nullable=True, default=False)
    martes = Column(Boolean, nullable=True, default=False)
    miercoles = Column(Boolean, nullable=True, default=False)
    jueves = Column(Boolean, nullable=True, default=False)
    viernes = Column(Boolean, nullable=True, default=False)
    updated_at = Column(
        DateTime,
        default=lambda: datetime.now(timezone(timedelta(hours=-5))),
        onupdate=lambda: datetime.now(timezone(timedelta(hours=-5))),
    )


class Asistencia(Base):
    __tablename__ = "asistencias"
    __table_args__ = {"extend_existing": True}

    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    date = Column(Date, default=date.today, nullable=False)
    status = Column(String(20), nullable=False)
    justification = Column(Text, nullable=True)

    student = relationship(User, back_populates="asistencias")


class ComunicacionDECEModel(Base):
    __tablename__ = "comunicaciones_dece"
    __table_args__ = {"extend_existing": True}

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, index=True)
    titulo = Column(String, nullable=False)
    contenido = Column(Text, nullable=False)
    destinatario = Column(String, nullable=True)
    fecha_creacion = Column(DateTime, default=datetime.utcnow)


class DeceRecord(Base):
    __tablename__ = "dece_records"
    __table_args__ = {"extend_existing": True}

    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    case_notes = Column(Text, nullable=False)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))


class ReporteDespacho(Base):
    __tablename__ = "reportes_despacho"
    __table_args__ = {"extend_existing": True}

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(150), nullable=False)
    content = Column(Text, nullable=False)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))


class VicerrectoradoReport(Base):
    __tablename__ = "vicerrectorado_reports"
    __table_args__ = {"extend_existing": True}

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(150), nullable=False)
    content = Column(Text, nullable=False)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))


class RectoradoReport(Base):
    __tablename__ = "rectorado_reports"
    __table_args__ = {"extend_existing": True}

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(150), nullable=False)
    content = Column(Text, nullable=False)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))


# Alias finales necesarios
ComunicacionDECE = ComunicacionDECEModel
DECEReport = DeceRecord