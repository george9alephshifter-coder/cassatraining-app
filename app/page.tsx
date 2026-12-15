'use client';

import React, { useEffect, useState } from 'react';
import { defaultHeaders } from '@/lib/api';

const getApiUrl = (): string =>
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, '') ||
  'http://127.0.0.1:8000';

export type UserRole =
  | 'DOCENTE'
  | 'DECE'
  | 'VICERRECTORADO'
  | 'RECTORADO';

interface UserRecord {
  password: string;
  role: string;
  name: string;
  subject: string;
}

interface UserProfile {
  username: string;
  name: string;
  role: string;
  subject: string;
}

interface AttendanceDays {
  lunes: boolean;
  martes: boolean;
  miercoles: boolean;
  jueves: boolean;
  viernes: boolean;
}

interface QuimestreGrades {
  parcial1: number;
  parcial2: number;
  examen: number;
  final: number;
}

interface StudentGrades {
  quimestre1: QuimestreGrades;
  quimestre2: QuimestreGrades;
  promedioFinal: number;
}

interface StudentData {
  id: string;
  name: string;
  grades: StudentGrades;
  attendance: AttendanceDays;
}

interface HistorialItem {
  id: number | string;
  codigo_expediente: string;
  comunicado: string;
  destino?: string | null;
  emisor_rol?: string | null;
  created_at?: string | null;
}

type GradePeriod = 'quimestre1' | 'quimestre2';

type GradeField = 'parcial1' | 'parcial2' | 'examen';

const DAYS_OF_WEEK: (keyof AttendanceDays)[] = [
  'lunes',
  'martes',
  'miercoles',
  'jueves',
  'viernes',
];

const TEACHER_COURSES: Record<string, string[]> = {
  teacher_math: [
    '8vo EGB - Paralelo A',
    '8vo EGB - Paralelo B',
    '9no EGB - Paralelo A',
  ],
  teacher_fis: [
    '9no EGB - Paralelo B',
    '10mo EGB - Paralelo A',
    '10mo EGB - Paralelo B',
  ],
  teacher_qui: [
    '10mo EGB - Paralelo C',
    '1ro BGU - Paralelo A',
    '1ro BGU - Paralelo B',
  ],
  teacher_len: [
    '1ro BGU - Paralelo C',
    '2do BGU - Paralelo A',
    '2do BGU - Paralelo B',
  ],
  teacher_his: [
    '2do BGU - Paralelo C',
    '3ro BGU - Paralelo A',
    '3ro BGU - Paralelo B',
  ],
  teacher_ing: [
    '3ro BGU - Paralelo C',
    '8vo EGB - Paralelo C',
    '9no EGB - Paralelo C',
  ],
};

const USER_DATABASE: Record<string, UserRecord> = {
  teacher_math: {
    password: 'math2026',
    role: 'Docente de Matemáticas',
    name: 'Hugo Peña Ortiz',
    subject: 'Matemáticas',
  },
  teacher_fis: {
    password: 'fis2026',
    role: 'Docente de Física',
    name: 'Diego Castro Romero',
    subject: 'Física',
  },
  teacher_qui: {
    password: 'qui2026',
    role: 'Docente de Química',
    name: 'Carolina Zambrano Pérez',
    subject: 'Química',
  },
  teacher_len: {
    password: 'len2026',
    role: 'Docente de Lengua y Literatura',
    name: 'María Cevallos Paredes',
    subject: 'Lengua y Literatura',
  },
  teacher_his: {
    password: 'his2026',
    role: 'Docente de Historia',
    name: 'Pedro Martínez Suárez',
    subject: 'Historia',
  },
  teacher_ing: {
    password: 'ing2026',
    role: 'Docente de Inglés',
    name: 'María López Paredes',
    subject: 'Inglés',
  },
  dece_user: {
    password: 'dece2026',
    role: 'DECE',
    name: 'Psic. DECE Institucional',
    subject: 'DECE',
  },
  vicerrectora_user: {
    password: 'vice2026',
    role: 'Vicerrectora',
    name: 'Msc. Vicerrectora Académica',
    subject: 'Vicerrectorado',
  },
  rectora_user: {
    password: 'rectora2026',
    role: 'Rectora',
    name: 'Msc. Rectora Institucional',
    subject: 'Dirección',
  },
};

const calculateQuimestre = (
  parcial1: number,
  parcial2: number,
  examen: number
): number => {
  const parciales = (parcial1 + parcial2) / 2;
  return Number((parciales * 0.8 + examen * 0.2).toFixed(2));
};

const createGrades = (base: number): StudentGrades => {
  const createPeriod = (): QuimestreGrades => ({
    parcial1: base,
    parcial2: base,
    examen: base,
    final: calculateQuimestre(base, base, base),
  });

  const quimestre1 = createPeriod();
  const quimestre2 = createPeriod();

  return {
    quimestre1,
    quimestre2,
    promedioFinal: Number(
      ((quimestre1.final + quimestre2.final) / 2).toFixed(2)
    ),
  };
};

const ALL_COURSES = [
  '8vo EGB - Paralelo A',
  '8vo EGB - Paralelo B',
  '8vo EGB - Paralelo C',
  '9no EGB - Paralelo A',
  '9no EGB - Paralelo B',
  '9no EGB - Paralelo C',
  '10mo EGB - Paralelo A',
  '10mo EGB - Paralelo B',
  '10mo EGB - Paralelo C',
  '1ro BGU - Paralelo A',
  '1ro BGU - Paralelo B',
  '1ro BGU - Paralelo C',
  '2do BGU - Paralelo A',
  '2do BGU - Paralelo B',
  '2do BGU - Paralelo C',
  '3ro BGU - Paralelo A',
  '3ro BGU - Paralelo B',
  '3ro BGU - Paralelo C',
];

const STUDENT_NAMES = [
  'Ariel Santillán Vega',
  'Camila Esperanza Ríos',
  'Dylan Javier Mendieta',
  'Bruno Alejandro Díaz',
  'Elena Sofía Cisneros',
  'Ignacio Javier Paredes',
  'Mateo Sebastián Lasso',
  'Valeria Nicole Gómez',
  'Isaac Daniel Altamirano',
  'Alan Josué Barahona',
  'Bianca Estefanía Loza',
  'Carlos Andrés Morán',
  'Daniela Belén Proaño',
  'Emilio Rafael Andrade',
  'Fiorella María Solís',
  'Gonzalo Xavier Ortega',
  'Hanna Valentina Vaca',
  'Ian Stefano Burbano',
  'Lucas Gabriel Mendoza',
  'Doménica Paz Miño',
];

const getCourseCode = (course: string): string => {
  const match = course.match(/^(\d+)(?:ro|to|mo|vo|no|do)/i);
  const parallel = course.match(/Paralelo ([A-C])/i)?.[1] || 'A';

  return `${match?.[1] || 'X'}${parallel.toUpperCase()}`;
};

const createAttendance = (index: number): AttendanceDays => ({
  lunes: index % 7 !== 0,
  martes: index % 5 !== 0,
  miercoles: index % 6 !== 0,
  jueves: index % 8 !== 0,
  viernes: index % 4 !== 0,
});

const createStudentsForCourse = (
  course: string
): StudentData[] => {
  const courseCode = getCourseCode(course);

  return Array.from({ length: 20 }, (_, index) => {
    const number = index + 1;
    const grade = Number(
      (6 + ((index * 7) % 40) / 10).toFixed(1)
    );

    return {
      id: `${courseCode}-${String(number).padStart(3, '0')}`,
      name: STUDENT_NAMES[index],
      grades: createGrades(grade),
      attendance: createAttendance(number),
    };
  });
};

const INITIAL_STUDENTS_BY_COURSE: Record<
  string,
  StudentData[]
> = Object.fromEntries(
  ALL_COURSES.map((course) => [
    course,
    createStudentsForCourse(course),
  ])
);

const parseGrade = (value: string): number => {
  const number = Number(value.replace(',', '.'));

  if (Number.isNaN(number)) return 0;

  return Math.min(10, Math.max(0, number));
};

const downloadCSVFile = (
  filename: string,
  content: string
): void => {
  const blob = new Blob(['\uFEFF' + content], {
    type: 'text/csv;charset=utf-8;',
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');

  link.href = url;
  link.download = filename;
  link.click();

  URL.revokeObjectURL(url);
};

const getTeacherCourses = (username?: string): string[] => {
  return TEACHER_COURSES[username || ''] || [];
};

const getNormalizedRole = (role?: string): UserRole => {
  const value = (role || '').toUpperCase();

  if (value.includes('RECTOR') && !value.includes('VICE')) {
    return 'RECTORADO';
  }

  if (value.includes('VICE')) return 'VICERRECTORADO';
  if (value.includes('DECE')) return 'DECE';

  return 'DOCENTE';
};

function ModuloDespachoDECE({
  cursoActual,
  materiaActual,
  emisorRol = 'Docente',
  inboxDestino = 'DECE',
}: {
  cursoActual: string;
  materiaActual: string;
  emisorRol?: string;
  inboxDestino?: string;
}) {
  const [comunicado, setComunicado] = useState('');
  const [destino, setDestino] = useState('DECE');
  const [expediente, setExpediente] = useState('');
  const [historial, setHistorial] = useState<HistorialItem[]>([]);
  const [loading, setLoading] = useState(false);

  const cargarHistorial = async () => {
    try {
      const response = await fetch(
        `${getApiUrl()}/api/dece/comunicaciones/${encodeURIComponent(
          cursoActual
        )}`,
        {
          headers: {
            ...defaultHeaders,
            Accept: 'application/json',
          },
        }
      );

      if (!response.ok) throw new Error(`Error ${response.status}`);

      const data = await response.json();
      setHistorial(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error cargando historial:', error);
      setHistorial([]);
    }
  };

  useEffect(() => {
    cargarHistorial();
  }, [cursoActual]);

  const enviarComunicado = async () => {
    if (!comunicado.trim()) {
      alert('Escribe un comunicado antes de enviarlo.');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        `${getApiUrl()}/api/dece/comunicaciones`,
        {
          method: 'POST',
          headers: {
            ...defaultHeaders,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            codigo_expediente:
              expediente.trim() || 'Sin Expediente Asignado',
            materia: materiaActual,
            curso: cursoActual,
            emisor_rol: emisorRol,
            emisor_id: `${emisorRol}-001`,
            comunicado: comunicado.trim(),
            destino,
          }),
        }
      );

      if (!response.ok) {
        throw new Error(`Error ${response.status}`);
      }

      setComunicado('');
      setExpediente('');
      await cargarHistorial();

      alert('Comunicado enviado correctamente.');
    } catch (error) {
      console.error('Error enviando comunicado:', error);
      alert('No se pudo enviar el comunicado.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="bg-slate-900 text-slate-100 p-6 rounded-xl border border-slate-800 mt-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold text-blue-400">
          Módulo {emisorRol}
        </h2>

        <span className="text-xs text-slate-400">
          Buzón:{' '}
          <strong className="text-white">{inboxDestino}</strong>
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <input
            value={expediente}
            onChange={(event) => setExpediente(event.target.value)}
            placeholder="Código de expediente"
            className="w-full bg-slate-950 border border-slate-800 rounded p-2 mb-3"
          />

          <select
            value={destino}
            onChange={(event) => setDestino(event.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded p-2 mb-3"
          >
            <option value="DECE">DECE</option>
            <option value="VICERRECTORADO">VICERRECTORADO</option>
            <option value="RECTORADO">RECTORADO</option>
            <option value="DOCENTES">DOCENTES</option>
          </select>

          <textarea
            rows={4}
            value={comunicado}
            onChange={(event) => setComunicado(event.target.value)}
            placeholder="Escribe el comunicado..."
            className="w-full bg-slate-950 border border-slate-800 rounded p-2 mb-3"
          />

          <button
            onClick={enviarComunicado}
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-500 p-2 rounded font-bold disabled:opacity-50"
          >
            {loading ? 'Sincronizando...' : 'Enviar y sincronizar'}
          </button>
        </div>

        <div className="bg-slate-950 border border-slate-800 rounded p-4">
          <h3 className="font-bold mb-3">
            Registro de sincronización
          </h3>

          <div className="space-y-3 max-h-64 overflow-y-auto">
            {historial.length === 0 ? (
              <p className="text-sm text-slate-500">
                No hay registros.
              </p>
            ) : (
              historial.map((item) => (
                <div
                  key={item.id}
                  className="border-b border-slate-800 pb-3"
                >
                  <p className="text-blue-300 font-bold">
                    {item.codigo_expediente}
                  </p>
                  <p className="text-sm">{item.comunicado}</p>
                  <p className="text-xs text-slate-400">
                    Destino: {item.destino || 'No especificado'}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function TeacherDashboard({
  userProfile,
}: {
  userProfile: UserProfile | null;
}) {
  const availableCourses = getTeacherCourses(userProfile?.username);

  const [selectedCourse, setSelectedCourse] = useState(
    availableCourses[0] || ALL_COURSES[0]
  );

  const [activeView, setActiveView] = useState<
    'calificaciones' | 'asistencia'
  >('calificaciones');

  const [studentsByCourse, setStudentsByCourse] =
    useState<Record<string, StudentData[]>>(
      INITIAL_STUDENTS_BY_COURSE
    );

  const [isSaving, setIsSaving] = useState(false);

  const currentStudents =
    studentsByCourse[selectedCourse] || [];

  const updateGrade = (
    studentId: string,
    period: GradePeriod,
    field: GradeField,
    value: string
  ) => {
    const numericValue = parseGrade(value);

    setStudentsByCourse((previous) => ({
      ...previous,
      [selectedCourse]: currentStudents.map((student) => {
        if (student.id !== studentId) return student;

        const oldPeriod = student.grades[period];

        const updatedPeriod: QuimestreGrades = {
          ...oldPeriod,
          [field]: numericValue,
          final: calculateQuimestre(
            field === 'parcial1'
              ? numericValue
              : oldPeriod.parcial1,
            field === 'parcial2'
              ? numericValue
              : oldPeriod.parcial2,
            field === 'examen'
              ? numericValue
              : oldPeriod.examen
          ),
        };

        const updatedGrades: StudentGrades = {
          ...student.grades,
          [period]: updatedPeriod,
        };

        updatedGrades.promedioFinal = Number(
          (
            (updatedGrades.quimestre1.final +
              updatedGrades.quimestre2.final) /
            2
          ).toFixed(2)
        );

        return {
          ...student,
          grades: updatedGrades,
        };
      }),
    }));
  };

  const updateAttendance = (
    studentId: string,
    day: keyof AttendanceDays,
    checked: boolean
  ) => {
    setStudentsByCourse((previous) => ({
      ...previous,
      [selectedCourse]: currentStudents.map((student) =>
        student.id === studentId
          ? {
              ...student,
              attendance: {
                ...student.attendance,
                [day]: checked,
              },
            }
          : student
      ),
    }));
  };

  const saveCourseData = async () => {
    setIsSaving(true);

    const API_URL = getApiUrl();

    try {
      const payloadGrades = {
        course_id: selectedCourse,
        teacher_username: userProfile?.username || 'teacher_math',
        students: currentStudents.map((student) => ({
          id: student.id,
          name: student.name,
          grades: student.grades,
        })),
      };

      const payloadAttendance = {
        course_id: selectedCourse,
        teacher_username: userProfile?.username || 'teacher_math',
        students: currentStudents.map((student) => ({
          codigo: student.id,
          estudiante: student.name,
          asistencia: {
            LUN: student.attendance.lunes,
            MAR: student.attendance.martes,
            MIE: student.attendance.miercoles,
            JUE: student.attendance.jueves,
            VIE: student.attendance.viernes,
          },
        })),
      };

      const headers = {
        ...defaultHeaders,
        'Content-Type': 'application/json',
        'ngrok-skip-browser-warning': 'true',
      };

      const [gradesResponse, attendanceResponse] =
        await Promise.all([
          fetch(
            `${API_URL}/api/v1/courses/update-grades`,
            {
              method: 'PUT',
              headers,
              body: JSON.stringify(payloadGrades),
            }
          ),

          fetch(
            `${API_URL}/api/v1/courses/update-attendance`,
            {
              method: 'PUT',
              headers,
              body: JSON.stringify(payloadAttendance),
            }
          ),
        ]);

      if (
        !gradesResponse.ok ||
        !attendanceResponse.ok
      ) {
        throw new Error(
          `Servidor: ${gradesResponse.status} / ${attendanceResponse.status}`
        );
      }

      alert('Calificaciones y asistencia guardadas correctamente.');
    } catch (error) {
      console.error('Error al guardar:', error);

      const message =
        error instanceof Error
          ? error.message
          : 'Error desconocido';

      alert(`No se pudieron guardar los cambios.\n${message}`);
    } finally {
      setIsSaving(false);
    }
  };

  const exportGradesCSV = () => {
    let csv =
      'CODIGO,ESTUDIANTE,Q1-P1,Q1-P2,EXAMEN-Q1,FINAL-Q1,Q2-P1,Q2-P2,EXAMEN-Q2,FINAL-Q2,PROMEDIO-FINAL\n';

    currentStudents.forEach((student) => {
      const q1 = student.grades.quimestre1;
      const q2 = student.grades.quimestre2;

      csv += [
        student.id,
        student.name,
        q1.parcial1,
        q1.parcial2,
        q1.examen,
        q1.final,
        q2.parcial1,
        q2.parcial2,
        q2.examen,
        q2.final,
        student.grades.promedioFinal,
      ]
        .map((value) => `"${value}"`)
        .join(',');

      csv += '\n';
    });

    downloadCSVFile(
      `Calificaciones_${selectedCourse.replace(/\s+/g, '_')}.csv`,
      csv
    );
  };

  const exportAttendanceCSV = () => {
    let csv = 'CODIGO,ESTUDIANTE,LUN,MAR,MIE,JUE,VIE\n';

    currentStudents.forEach((student) => {
      csv += [
        student.id,
        student.name,
        student.attendance.lunes ? 'P' : 'A',
        student.attendance.martes ? 'P' : 'A',
        student.attendance.miercoles ? 'P' : 'A',
        student.attendance.jueves ? 'P' : 'A',
        student.attendance.viernes ? 'P' : 'A',
      ]
        .map((value) => `"${value}"`)
        .join(',');

      csv += '\n';
    });

    downloadCSVFile(
      `Asistencia_${selectedCourse.replace(/\s+/g, '_')}.csv`,
      csv
    );
  };

  const gradeInput = (
    studentId: string,
    period: GradePeriod,
    field: GradeField,
    value: number
  ) => (
    <input
      type="number"
      min="0"
      max="10"
      step="0.01"
      value={value}
      onChange={(event) =>
        updateGrade(
          studentId,
          period,
          field,
          event.target.value
        )
      }
      className="w-20 bg-slate-950 border border-slate-700 rounded px-2 py-1 text-center text-blue-300 focus:border-blue-500 focus:outline-none"
    />
  );

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <section className="bg-[#0b1329] border border-slate-800 rounded-xl p-5 space-y-4">
          <h2 className="text-xl font-bold text-blue-400">
            Panel del Docente
          </h2>

          <p className="text-sm text-slate-400">
            Materia:{' '}
            <span className="font-bold text-white">
              {userProfile?.subject}
            </span>
          </p>

          <select
            value={selectedCourse}
            onChange={(event) =>
              setSelectedCourse(event.target.value)
            }
            className="w-full bg-[#070b19] border border-slate-700 text-white rounded-lg p-2.5 text-sm"
          >
            {availableCourses.map((course) => (
              <option key={course} value={course}>
                {course}
              </option>
            ))}
          </select>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setActiveView('calificaciones')}
              className={`px-4 py-2 rounded-lg text-sm font-medium ${
                activeView === 'calificaciones'
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-800 text-slate-300'
              }`}
            >
              Calificaciones
            </button>

            <button
              type="button"
              onClick={() => setActiveView('asistencia')}
              className={`px-4 py-2 rounded-lg text-sm font-medium ${
                activeView === 'asistencia'
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-800 text-slate-300'
              }`}
            >
              Asistencia
            </button>
          </div>
        </section>

        <section className="bg-[#0b1329] border border-slate-800 rounded-xl p-5">
          <p className="text-xs uppercase text-slate-400">
            Estado del aula
          </p>

          <p className="mt-2 text-base">
            Alumnos en {selectedCourse}:{' '}
            <span className="font-bold text-emerald-400">
              {currentStudents.length} registrados
            </span>
          </p>

          <div className="flex flex-wrap gap-2 mt-5">
            <button
              type="button"
              onClick={saveCourseData}
              disabled={isSaving}
              className="bg-emerald-600 hover:bg-emerald-500 px-3 py-2 rounded text-xs font-bold disabled:opacity-50"
            >
              {isSaving ? 'Guardando...' : 'Guardar cambios'}
            </button>

            <button
              type="button"
              onClick={exportGradesCSV}
              className="bg-blue-600 hover:bg-blue-500 px-3 py-2 rounded text-xs font-bold"
            >
              Descargar calificaciones
            </button>

            <button
              type="button"
              onClick={exportAttendanceCSV}
              className="bg-indigo-600 hover:bg-indigo-500 px-3 py-2 rounded text-xs font-bold"
            >
              Descargar asistencia
            </button>
          </div>
        </section>
      </div>

      {activeView === 'calificaciones' && (
        <section className="bg-[#0b1329] border border-blue-500/30 rounded-2xl p-5">
          <h3 className="text-lg font-bold text-white mb-4">
            Calificaciones por quimestre — {selectedCourse}
          </h3>

          <div className="overflow-x-auto rounded-xl">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-900 text-slate-300">
                <tr>
                  <th className="p-3">Código</th>
                  <th className="p-3 min-w-[190px]">Estudiante</th>
                  <th className="p-3">Q1-P1</th>
                  <th className="p-3">Q1-P2</th>
                  <th className="p-3">Examen Q1</th>
                  <th className="p-3">Final Q1</th>
                  <th className="p-3">Q2-P1</th>
                  <th className="p-3">Q2-P2</th>
                  <th className="p-3">Examen Q2</th>
                  <th className="p-3">Final Q2</th>
                  <th className="p-3">Promedio</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-800">
                {currentStudents.map((student) => {
                  const q1 = student.grades.quimestre1;
                  const q2 = student.grades.quimestre2;

                  return (
                    <tr
                      key={student.id}
                      className="hover:bg-slate-900/60"
                    >
                      <td className="p-3 text-slate-400">
                        {student.id}
                      </td>

                      <td className="p-3 text-white">
                        {student.name}
                      </td>

                      <td className="p-2">
                        {gradeInput(
                          student.id,
                          'quimestre1',
                          'parcial1',
                          q1.parcial1
                        )}
                      </td>

                      <td className="p-2">
                        {gradeInput(
                          student.id,
                          'quimestre1',
                          'parcial2',
                          q1.parcial2
                        )}
                      </td>

                      <td className="p-2">
                        {gradeInput(
                          student.id,
                          'quimestre1',
                          'examen',
                          q1.examen
                        )}
                      </td>

                      <td className="p-3 font-bold text-emerald-400">
                        {q1.final.toFixed(2)}
                      </td>

                      <td className="p-2">
                        {gradeInput(
                          student.id,
                          'quimestre2',
                          'parcial1',
                          q2.parcial1
                        )}
                      </td>

                      <td className="p-2">
                        {gradeInput(
                          student.id,
                          'quimestre2',
                          'parcial2',
                          q2.parcial2
                        )}
                      </td>

                      <td className="p-2">
                        {gradeInput(
                          student.id,
                          'quimestre2',
                          'examen',
                          q2.examen
                        )}
                      </td>

                      <td className="p-3 font-bold text-emerald-400">
                        {q2.final.toFixed(2)}
                      </td>

                      <td className="p-3 font-bold text-yellow-400">
                        {student.grades.promedioFinal.toFixed(2)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {activeView === 'asistencia' && (
        <section className="bg-[#0b1329] border border-indigo-500/30 rounded-2xl p-5">
          <h3 className="text-lg font-bold text-white mb-4">
            Registro de asistencia — {selectedCourse}
          </h3>

          <div className="overflow-x-auto rounded-xl">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-900 text-slate-300">
                <tr>
                  <th className="p-3">Código</th>
                  <th className="p-3 min-w-[190px]">Estudiante</th>

                  {DAYS_OF_WEEK.map((day) => (
                    <th
                      key={day}
                      className="p-3 text-center uppercase"
                    >
                      {day.slice(0, 3)}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-800">
                {currentStudents.map((student) => (
                  <tr
                    key={student.id}
                    className="hover:bg-slate-900/60"
                  >
                    <td className="p-3 text-slate-400">
                      {student.id}
                    </td>

                    <td className="p-3 text-white">
                      {student.name}
                    </td>

                    {DAYS_OF_WEEK.map((day) => (
                      <td
                        key={day}
                        className="p-3 text-center"
                      >
                        <label className="inline-flex flex-col items-center gap-1">
                          <span
                            className={
                              student.attendance[day]
                                ? 'text-emerald-400'
                                : 'text-rose-400'
                            }
                          >
                            {student.attendance[day] ? 'P' : 'A'}
                          </span>

                          <input
                            type="checkbox"
                            checked={student.attendance[day]}
                            onChange={(event) =>
                              updateAttendance(
                                student.id,
                                day,
                                event.target.checked
                              )
                            }
                            className="h-4 w-4 accent-emerald-500"
                          />
                        </label>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <ModuloDespachoDECE
        cursoActual={selectedCourse}
        materiaActual={userProfile?.subject || 'General'}
        emisorRol="Docente"
        inboxDestino="DECE"
      />
    </div>
  );
}

function InstitutionalDashboard({
  title,
  titleColor,
  course,
  subject,
  senderRole,
  inbox,
}: {
  title: string;
  titleColor: string;
  course: string;
  subject: string;
  senderRole: string;
  inbox: string;
}) {
  return (
    <div className="space-y-6">
      <h2 className={`text-xl font-bold ${titleColor}`}>
        {title}
      </h2>

      <ModuloDespachoDECE
        cursoActual={course}
        materiaActual={subject}
        emisorRol={senderRole}
        inboxDestino={inbox}
      />
    </div>
  );
}

function DECEDashboard() {
  return (
    <InstitutionalDashboard
      title="Panel DECE — Consejería Estudiantil"
      titleColor="text-purple-400"
      course="General / DECE"
      subject="Seguimiento Psicopedagógico"
      senderRole="DECE"
      inbox="DECE"
    />
  );
}

function VicerrectoradoDashboard() {
  return (
    <InstitutionalDashboard
      title="Panel Vicerrectorado Académico"
      titleColor="text-indigo-400"
      course="General / Vicerrectorado"
      subject="Dirección Académica"
      senderRole="Vicerrectora"
      inbox="VICERRECTORADO"
    />
  );
}

function RectoradoDashboard() {
  return (
    <InstitutionalDashboard
      title="Panel Rectorado"
      titleColor="text-emerald-400"
      course="General / Rectorado"
      subject="Dirección General"
      senderRole="Rectora"
      inbox="RECTORADO"
    />
  );
}

export default function DashboardPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userProfile, setUserProfile] =
    useState<UserProfile | null>(null);

  const activeRole = getNormalizedRole(userProfile?.role);

  const handleLogin = () => {
    const normalizedUsername = username.trim().toLowerCase();
    const user = USER_DATABASE[normalizedUsername];

    if (!user || user.password !== password) {
      setError('Usuario o contraseña incorrectos.');
      return;
    }

    setError('');

    setUserProfile({
      username: normalizedUsername,
      name: user.name,
      role: user.role,
      subject: user.subject,
    });

    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setUserProfile(null);
    setUsername('');
    setPassword('');
    setError('');
  };

  if (!isAuthenticated) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-slate-950 p-6">
        <section className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-2xl">
          <div className="text-center mb-6">
            <h1 className="text-3xl font-bold text-blue-400">
              Sistema CTS
            </h1>

            <p className="text-sm text-slate-400 mt-2">
              Control Institucional Homologado
            </p>
          </div>

          {error && (
            <div className="bg-rose-500/10 border border-rose-500/30 text-rose-400 text-sm rounded-lg p-3 mb-4 text-center">
              {error}
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label className="block text-xs uppercase font-semibold text-slate-400 mb-1">
                Usuario
              </label>

              <input
                type="text"
                value={username}
                onChange={(event) =>
                  setUsername(event.target.value)
                }
                onKeyDown={(event) => {
                  if (event.key === 'Enter') handleLogin();
                }}
                placeholder="teacher_math"
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-white focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs uppercase font-semibold text-slate-400 mb-1">
                Contraseña
              </label>

              <input
                type="password"
                value={password}
                onChange={(event) =>
                  setPassword(event.target.value)
                }
                onKeyDown={(event) => {
                  if (event.key === 'Enter') handleLogin();
                }}
                placeholder="********"
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-white focus:outline-none focus:border-blue-500"
              />
            </div>

            <button
              type="button"
              onClick={handleLogin}
              className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 rounded-lg transition"
            >
              Iniciar sesión
            </button>
          </div>

          <div className="mt-6 border-t border-slate-800 pt-4 text-xs text-slate-500">
            <p>Docente de Matemáticas: teacher_math</p>
            <p>Docente de Física: teacher_fis</p>
            <p>DECE: dece_user</p>
          </div>
        </section>
      </main>
    );
  }


  return (
    <div className="min-h-screen bg-[#070b19] text-slate-100 p-6 font-sans">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4 mb-6">
        <div>
          <h1 className="text-3xl font-bold text-blue-400">
            Sistema CTS
          </h1>

          <p className="text-sm text-slate-400 mt-1">
            Control Institucional Homologado
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="bg-[#0b1329] border border-slate-800 rounded-lg p-3">
            <span className="block text-[10px] uppercase text-slate-400">
              Usuario activo
            </span>

            <span className="block font-bold text-slate-200">
              {userProfile?.name}
            </span>

            <span className="block text-xs text-blue-400">
              {userProfile?.role}
            </span>

            <span className="block text-xs text-slate-400">
              {userProfile?.subject}
            </span>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="bg-slate-800 hover:bg-rose-700 border border-slate-700 rounded-lg px-4 py-3 text-sm transition"
          >
            Salir
          </button>
        </div>
      </header>

      <main>
        {activeRole === 'DOCENTE' && (
          <TeacherDashboard userProfile={userProfile} />
        )}

        {activeRole === 'DECE' && <DECEDashboard />}

        {activeRole === 'VICERRECTORADO' && (
          <VicerrectoradoDashboard />
        )}

        {activeRole === 'RECTORADO' && <RectoradoDashboard />}
      </main>
    </div>
  );
}

