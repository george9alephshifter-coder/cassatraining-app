from sqlalchemy import (
    Column, Integer, String, Float, Boolean, ForeignKey, DateTime
)
from sqlalchemy.orm import relationship
from backend.database import Base
from datetime import datetime, timezone


class Role(Base):
    __tablename__ = "roles"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(50), unique=True, nullable=False)
    description = Column(String(255), nullable=True)
    users = relationship("User", back_populates="role")


class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(100), unique=True, nullable=False, index=True)
    hashed_password = Column(String(255), nullable=False)
    first_name = Column(String(100), nullable=False)
    last_name = Column(String(100), nullable=False)
    role_id = Column(Integer, ForeignKey("roles.id"), nullable=False)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    role = relationship("Role", back_populates="users")


class Calificacion(Base):
    __tablename__ = "calificaciones"
    id = Column(Integer, primary_key=True, index=True)
    course_id = Column(String, nullable=True)
    student_id = Column(String, nullable=True)
    grade = Column(Float, nullable=True)
    updated_at = Column(DateTime, nullable=True)
    codigo = Column(String, nullable=True)


class Asistencia(Base):
    __tablename__ = "asistencias"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    fecha = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    estado = Column(String(50), nullable=False)
    user = relationship("User")



class AsistenciaSemanal(Base):
    __tablename__ = "asistencia"
    id = Column(Integer, primary_key=True, index=True)
    course_id = Column(String, nullable=True)
    student_id = Column(String, nullable=True)
    lunes = Column(Boolean, default=False)
    martes = Column(Boolean, default=False)
    miercoles = Column(Boolean, default=False)
    jueves = Column(Boolean, default=False)
    viernes = Column(Boolean, default=False)
    updated_at = Column(DateTime, nullable=True)
    codigo = Column(String, nullable=True)


class DECEReport(Base):
    __tablename__ = "dece_reports"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    descripcion = Column(String(255), nullable=False)
    fecha = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    user = relationship("User")


class VicerrectoradoReport(Base):
    __tablename__ = "vicerrectorado_reports"
    id = Column(Integer, primary_key=True, index=True)
    titulo = Column(String(100), nullable=False)
    contenido = Column(String(255), nullable=True)
    fecha = Column(DateTime, default=lambda: datetime.now(timezone.utc))


class RectoradoReport(Base):
    __tablename__ = "rectorado_reports"
    id = Column(Integer, primary_key=True, index=True)
    titulo = Column(String(100), nullable=False)
    contenido = Column(String(255), nullable=True)
    fecha = Column(DateTime, default=lambda: datetime.now(timezone.utc))



class ReporteDespacho(Base):
    __tablename__ = "reportes_despacho"
    id = Column(Integer, primary_key=True, index=True)
    titulo = Column(String(100), nullable=False)
    contenido = Column(String(255), nullable=True)
    fecha = Column(DateTime, default=lambda: datetime.now(timezone.utc))


class ComunicacionDECEModel(Base):
    __tablename__ = "comunicaciones_dece"
    id = Column(Integer, primary_key=True, index=True)
    codigo_expediente = Column(String(100), nullable=True)
    materia = Column(String(100), nullable=True)
    curso = Column(String(100), nullable=True)
    emisor_rol = Column(String(100), nullable=True)
    emisor_id = Column(String(100), nullable=True)
    receptor_rol = Column(String(100), nullable=True)
    comunicado = Column(String(500), nullable=True)
    archivo_url = Column(String(255), nullable=True)
    estado = Column(String(50), nullable=True)
    sincronizado_en = Column(DateTime, default=lambda: datetime.now(timezone.utc))
