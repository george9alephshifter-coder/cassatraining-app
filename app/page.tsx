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
  id: number;
  codigo_expediente?: string | null;
  comunicado?: string | null;

  emisor_rol?: string | null;
  emisor_id?: string | null;

  receptor_rol?: string | null;
  receptor_username?: string | null;
  receptor_nombre?: string | null;
  receptor_materia?: string | null;

  materia?: string | null;
  curso?: string | null;
  archivo_url?: string | null;
  estado?: string | null;
  creado_en?: string | null;
  sincronizado_en?: string | null;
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
  ],

  teacher_edf: [
    '8vo EGB - Paralelo C',
    '8vo EGB - Paralelo D',
  ],

  teacher_ing: [
    '9no EGB - Paralelo A',
    '9no EGB - Paralelo B',
  ],

  teacher_fis: [
    '9no EGB - Paralelo C',
    '9no EGB - Paralelo D',
  ],

  teacher_bio: [
    '10mo EGB - Paralelo A',
    '10mo EGB - Paralelo B',
  ],

  teacher_fil: [
    '10mo EGB - Paralelo C',
    '10mo EGB - Paralelo D',
  ],

  teacher_his: [
    '1ro BGU - Paralelo A',
    '1ro BGU - Paralelo B',
  ],

  teacher_qui: [
    '1ro BGU - Paralelo C',
    '1ro BGU - Paralelo D',
  ],

  teacher_art: [
    '2do BGU - Paralelo A',
    '2do BGU - Paralelo B',
  ],

  teacher_emp: [
    '2do BGU - Paralelo C',
    '2do BGU - Paralelo D',
  ],

  teacher_len: [
    '3ro BGU - Paralelo A',
    '3ro BGU - Paralelo B',
  ],

  teacher_soc: [
    '3ro BGU - Paralelo C',
    '3ro BGU - Paralelo D',
  ],
};

const USER_DATABASE: Record<string, UserRecord> = {
  teacher_math: {
    password: 'math2026',
    role: 'Docente de Matemáticas',
    name: 'Hugo Peña Ortiz',
    subject: 'Matemáticas',
  },

  teacher_edf: {
    password: 'edf2026',
    role: 'Docente de Educación Física',
    name: 'Miguel Cárdenas Torres',
    subject: 'Educación Física',
  },

  teacher_ing: {
    password: 'ing2026',
    role: 'Docente de Inglés',
    name: 'María López Paredes',
    subject: 'Inglés',
  },

  teacher_fis: {
    password: 'fis2026',
    role: 'Docente de Física',
    name: 'Diego Castro Romero',
    subject: 'Física',
  },

  teacher_bio: {
    password: 'bio2026',
    role: 'Docente de Biología',
    name: 'Gabriela Salazar Benítez',
    subject: 'Biología',
  },

  teacher_fil: {
    password: 'fil2026',
    role: 'Docente de Filosofía',
    name: 'Ricardo Mendoza Castillo',
    subject: 'Filosofía',
  },

  teacher_his: {
    password: 'his2026',
    role: 'Docente de Historia',
    name: 'Pedro Martínez Suárez',
    subject: 'Historia',
  },

  teacher_qui: {
    password: 'qui2026',
    role: 'Docente de Química',
    name: 'Carolina Zambrano Pérez',
    subject: 'Química',
  },

  teacher_art: {
    password: 'art2026',
    role: 'Docente de Arte',
    name: 'Gabriela Guamote Flores',
    subject: 'Educación Cultural y Artística',
  },

  teacher_emp: {
    password: 'emp2026',
    role: 'Docente de Emprendimiento',
    name: 'Sebastián Herrera Vega',
    subject: 'Emprendimiento y Gestión',
  },

  teacher_len: {
    password: 'len2026',
    role: 'Docente de Lengua',
    name: 'María Cevallos Paredes',
    subject: 'Lengua y Literatura',
  },

  teacher_soc: {
    password: 'soc2026',
    role: 'Docente de Ciencias Sociales',
    name: 'Patricia Cárdenas Molina',
    subject: 'Ciencias Sociales',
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

const TEACHER_RECIPIENTS = [
  { username: 'teacher_math', name: 'Hugo Peña Ortiz', subject: 'Matemáticas' },
  { username: 'teacher_edf', name: 'Miguel Cárdenas Torres', subject: 'Educación Física' },
  { username: 'teacher_ing', name: 'María López Paredes', subject: 'Inglés' },
  { username: 'teacher_fis', name: 'Diego Castro Romero', subject: 'Física' },
  { username: 'teacher_bio', name: 'Gabriela Salazar Benítez', subject: 'Biología' },
  { username: 'teacher_fil', name: 'Ricardo Mendoza Castillo', subject: 'Filosofía' },
  { username: 'teacher_his', name: 'Pedro Martínez Suárez', subject: 'Historia' },
  { username: 'teacher_qui', name: 'Carolina Zambrano Pérez', subject: 'Química' },
  { username: 'teacher_art', name: 'Gabriela Guamote Flores', subject: 'Educación Cultural y Artística' },
  { username: 'teacher_emp', name: 'Sebastián Herrera Vega', subject: 'Emprendimiento y Gestión' },
  { username: 'teacher_len', name: 'María Cevallos Paredes', subject: 'Lengua y Literatura' },
  { username: 'teacher_soc', name: 'Patricia Cárdenas Molina', subject: 'Ciencias Sociales' },
];


const INITIAL_STUDENTS_BY_COURSE: Record<string, StudentData[]> = {
  '8vo EGB - Paralelo A': [
    {
      id: '8A-001',
      name: 'Ariel Santillán Vega',
      grades: {
        quimestre1: {
          parcial1: 8.8,
          parcial2: 9.0,
          examen: 8.5,
          final: 8.82,
        },
        quimestre2: {
          parcial1: 9.1,
          parcial2: 8.7,
          examen: 9.0,
          final: 8.88,
        },
        promedioFinal: 8.85,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '8A-002',
      name: 'Camila Esperanza Ríos',
      grades: {
        quimestre1: {
          parcial1: 9.2,
          parcial2: 9.0,
          examen: 9.1,
          final: 9.08,
        },
        quimestre2: {
          parcial1: 9.3,
          parcial2: 9.0,
          examen: 9.2,
          final: 9.12,
        },
        promedioFinal: 9.10,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '8A-003',
      name: 'Dylan Javier Mendieta',
      grades: {
        quimestre1: {
          parcial1: 7.0,
          parcial2: 7.2,
          examen: 6.8,
          final: 7.08,
        },
        quimestre2: {
          parcial1: 7.4,
          parcial2: 7.0,
          examen: 7.2,
          final: 7.20,
        },
        promedioFinal: 7.14,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '8A-004',
      name: 'Valentina Sofía Cedeño',
      grades: {
        quimestre1: {
          parcial1: 8.4,
          parcial2: 8.7,
          examen: 8.5,
          final: 8.66,
        },
        quimestre2: {
          parcial1: 8.8,
          parcial2: 8.6,
          examen: 8.9,
          final: 8.74,
        },
        promedioFinal: 8.70,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '8A-005',
      name: 'Mateo Alejandro Ponce',
      grades: {
        quimestre1: {
          parcial1: 7.8,
          parcial2: 8.0,
          examen: 7.5,
          final: 7.82,
        },
        quimestre2: {
          parcial1: 8.1,
          parcial2: 7.9,
          examen: 8.0,
          final: 8.00,
        },
        promedioFinal: 7.91,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '8A-006',
      name: 'Sofía Emilia Andrade',
      grades: {
        quimestre1: {
          parcial1: 9.0,
          parcial2: 8.8,
          examen: 9.2,
          final: 8.98,
        },
        quimestre2: {
          parcial1: 9.1,
          parcial2: 9.3,
          examen: 9.0,
          final: 9.18,
        },
        promedioFinal: 9.08,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '8A-007',
      name: 'Sebastián Andrés Mera',
      grades: {
        quimestre1: {
          parcial1: 6.8,
          parcial2: 7.1,
          examen: 6.5,
          final: 6.94,
        },
        quimestre2: {
          parcial1: 7.0,
          parcial2: 7.3,
          examen: 6.9,
          final: 7.12,
        },
        promedioFinal: 7.03,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '8A-008',
      name: 'Isabella Nicole Ruiz',
      grades: {
        quimestre1: {
          parcial1: 8.9,
          parcial2: 9.1,
          examen: 8.8,
          final: 8.98,
        },
        quimestre2: {
          parcial1: 9.2,
          parcial2: 9.0,
          examen: 9.1,
          final: 9.08,
        },
        promedioFinal: 9.03,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '8A-009',
      name: 'Nicolás Javier León',
      grades: {
        quimestre1: {
          parcial1: 7.5,
          parcial2: 7.8,
          examen: 7.2,
          final: 7.55,
        },
        quimestre2: {
          parcial1: 7.9,
          parcial2: 8.0,
          examen: 7.6,
          final: 7.88,
        },
        promedioFinal: 7.72,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '8A-010',
      name: 'María José Zambrano',
      grades: {
        quimestre1: {
          parcial1: 9.4,
          parcial2: 9.2,
          examen: 9.5,
          final: 9.34,
        },
        quimestre2: {
          parcial1: 9.6,
          parcial2: 9.3,
          examen: 9.4,
          final: 9.44,
        },
        promedioFinal: 9.39,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

        {
      id: '8A-011',
      name: 'Juan David Herrera',
      grades: {
        quimestre1: {
          parcial1: 8.2,
          parcial2: 8.4,
          examen: 8.0,
          final: 8.24,
        },
        quimestre2: {
          parcial1: 8.5,
          parcial2: 8.3,
          examen: 8.6,
          final: 8.44,
        },
        promedioFinal: 8.34,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '8A-012',
      name: 'Ana Paula Guerrero',
      grades: {
        quimestre1: {
          parcial1: 7.6,
          parcial2: 7.9,
          examen: 7.5,
          final: 7.70,
        },
        quimestre2: {
          parcial1: 7.8,
          parcial2: 8.1,
          examen: 7.9,
          final: 7.94,
        },
        promedioFinal: 7.82,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '8A-013',
      name: 'Martín Alejandro Vera',
      grades: {
        quimestre1: {
          parcial1: 9.1,
          parcial2: 8.9,
          examen: 9.0,
          final: 9.00,
        },
        quimestre2: {
          parcial1: 9.2,
          parcial2: 9.1,
          examen: 9.3,
          final: 9.18,
        },
        promedioFinal: 9.09,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '8A-014',
      name: 'Gabriela Fernanda Cárdenas',
      grades: {
        quimestre1: {
          parcial1: 8.0,
          parcial2: 8.2,
          examen: 7.8,
          final: 8.04,
        },
        quimestre2: {
          parcial1: 8.3,
          parcial2: 8.0,
          examen: 8.1,
          final: 8.14,
        },
        promedioFinal: 8.09,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '8A-015',
      name: 'Luis Fernando Molina',
      grades: {
        quimestre1: {
          parcial1: 6.9,
          parcial2: 7.2,
          examen: 7.0,
          final: 7.04,
        },
        quimestre2: {
          parcial1: 7.3,
          parcial2: 7.1,
          examen: 7.2,
          final: 7.20,
        },
        promedioFinal: 7.12,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '8A-016',
      name: 'Daniela Alejandra Torres',
      grades: {
        quimestre1: {
          parcial1: 8.7,
          parcial2: 8.5,
          examen: 8.9,
          final: 8.66,
        },
        quimestre2: {
          parcial1: 8.9,
          parcial2: 8.8,
          examen: 8.7,
          final: 8.82,
        },
        promedioFinal: 8.74,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '8A-017',
      name: 'Andrés Sebastián Vaca',
      grades: {
        quimestre1: {
          parcial1: 7.2,
          parcial2: 7.5,
          examen: 7.0,
          final: 7.28,
        },
        quimestre2: {
          parcial1: 7.6,
          parcial2: 7.4,
          examen: 7.8,
          final: 7.56,
        },
        promedioFinal: 7.42,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '8A-018',
      name: 'Renata Isabel Paredes',
      grades: {
        quimestre1: {
          parcial1: 9.5,
          parcial2: 9.3,
          examen: 9.6,
          final: 9.44,
        },
        quimestre2: {
          parcial1: 9.4,
          parcial2: 9.6,
          examen: 9.5,
          final: 9.50,
        },
        promedioFinal: 9.47,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '8A-019',
      name: 'Cristóbal Nicolás Salazar',
      grades: {
        quimestre1: {
          parcial1: 8.1,
          parcial2: 8.3,
          examen: 8.0,
          final: 8.16,
        },
        quimestre2: {
          parcial1: 8.2,
          parcial2: 8.4,
          examen: 8.3,
          final: 8.30,
        },
        promedioFinal: 8.23,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '8A-020',
      name: 'Alejandra Nicole Méndez',
      grades: {
        quimestre1: {
          parcial1: 7.7,
          parcial2: 7.9,
          examen: 7.6,
          final: 7.76,
        },
        quimestre2: {
          parcial1: 8.0,
          parcial2: 7.8,
          examen: 8.1,
          final: 7.94,
        },
        promedioFinal: 7.85,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '8A-021',
      name: 'José Miguel Espinoza',
      grades: {
        quimestre1: {
          parcial1: 8.6,
          parcial2: 8.8,
          examen: 8.4,
          final: 8.64,
        },
        quimestre2: {
          parcial1: 8.9,
          parcial2: 8.7,
          examen: 8.8,
          final: 8.80,
        },
        promedioFinal: 8.72,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

        {
      id: '8A-022',
      name: 'Paula Andrea Castillo',
      grades: {
        quimestre1: {
          parcial1: 8.3,
          parcial2: 8.1,
          examen: 8.2,
          final: 8.20,
        },
        quimestre2: {
          parcial1: 8.5,
          parcial2: 8.4,
          examen: 8.6,
          final: 8.48,
        },
        promedioFinal: 8.34,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '8A-023',
      name: 'Jorge Luis Acosta',
      grades: {
        quimestre1: {
          parcial1: 7.4,
          parcial2: 7.6,
          examen: 7.2,
          final: 7.44,
        },
        quimestre2: {
          parcial1: 7.7,
          parcial2: 7.5,
          examen: 7.6,
          final: 7.60,
        },
        promedioFinal: 7.52,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '8A-024',
      name: 'Micaela Fernanda Ortiz',
      grades: {
        quimestre1: {
          parcial1: 9.0,
          parcial2: 9.2,
          examen: 8.9,
          final: 9.06,
        },
        quimestre2: {
          parcial1: 9.1,
          parcial2: 9.3,
          examen: 9.0,
          final: 9.16,
        },
        promedioFinal: 9.11,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '8A-025',
      name: 'Diego Esteban Lema',
      grades: {
        quimestre1: {
          parcial1: 8.5,
          parcial2: 8.3,
          examen: 8.4,
          final: 8.42,
        },
        quimestre2: {
          parcial1: 8.6,
          parcial2: 8.8,
          examen: 8.5,
          final: 8.66,
        },
        promedioFinal: 8.54,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '8A-026',
      name: 'Carolina Belén Rojas',
      grades: {
        quimestre1: {
          parcial1: 6.7,
          parcial2: 6.9,
          examen: 6.5,
          final: 6.74,
        },
        quimestre2: {
          parcial1: 7.0,
          parcial2: 6.8,
          examen: 7.1,
          final: 6.94,
        },
        promedioFinal: 6.84,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

        {
      id: '8A-027',
      name: 'Fernando Javier Rosero',
      grades: {
        quimestre1: {
          parcial1: 8.7,
          parcial2: 8.9,
          examen: 8.6,
          final: 8.76,
        },
        quimestre2: {
          parcial1: 8.8,
          parcial2: 8.7,
          examen: 8.9,
          final: 8.78,
        },
        promedioFinal: 8.77,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '8A-028',
      name: 'Luciana Sofía Paredes',
      grades: {
        quimestre1: {
          parcial1: 9.3,
          parcial2: 9.1,
          examen: 9.2,
          final: 9.20,
        },
        quimestre2: {
          parcial1: 9.4,
          parcial2: 9.2,
          examen: 9.3,
          final: 9.30,
        },
        promedioFinal: 9.25,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '8A-029',
      name: 'Ricardo Andrés Yánez',
      grades: {
        quimestre1: {
          parcial1: 7.9,
          parcial2: 8.1,
          examen: 7.8,
          final: 8.00,
        },
        quimestre2: {
          parcial1: 8.2,
          parcial2: 8.0,
          examen: 8.1,
          final: 8.08,
        },
        promedioFinal: 8.04,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '8A-030',
      name: 'Natalia Elizabeth Viteri',
      grades: {
        quimestre1: {
          parcial1: 8.8,
          parcial2: 8.6,
          examen: 8.7,
          final: 8.70,
        },
        quimestre2: {
          parcial1: 8.9,
          parcial2: 9.0,
          examen: 8.8,
          final: 8.92,
        },
        promedioFinal: 8.81,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '8A-031',
      name: 'Emmanuel David Cárdenas',
      grades: {
        quimestre1: {
          parcial1: 6.8,
          parcial2: 7.0,
          examen: 6.7,
          final: 6.86,
        },
        quimestre2: {
          parcial1: 7.2,
          parcial2: 7.0,
          examen: 7.1,
          final: 7.10,
        },
        promedioFinal: 6.98,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '8A-032',
      name: 'Victoria Alejandra Núñez',
      grades: {
        quimestre1: {
          parcial1: 9.6,
          parcial2: 9.4,
          examen: 9.5,
          final: 9.50,
        },
        quimestre2: {
          parcial1: 9.7,
          parcial2: 9.5,
          examen: 9.6,
          final: 9.60,
        },
        promedioFinal: 9.55,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

        {
      id: '8A-033',
      name: 'Mateo Sebastián Hidalgo',
      grades: {
        quimestre1: {
          parcial1: 8.1,
          parcial2: 8.4,
          examen: 8.2,
          final: 8.24,
        },
        quimestre2: {
          parcial1: 8.5,
          parcial2: 8.3,
          examen: 8.4,
          final: 8.40,
        },
        promedioFinal: 8.32,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '8A-034',
      name: 'Daniela Sofía Cabrera',
      grades: {
        quimestre1: {
          parcial1: 7.3,
          parcial2: 7.5,
          examen: 7.2,
          final: 7.36,
        },
        quimestre2: {
          parcial1: 7.6,
          parcial2: 7.8,
          examen: 7.5,
          final: 7.66,
        },
        promedioFinal: 7.51,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '8A-035',
      name: 'Alejandro José Villacís',
      grades: {
        quimestre1: {
          parcial1: 8.9,
          parcial2: 9.0,
          examen: 8.8,
          final: 8.92,
        },
        quimestre2: {
          parcial1: 9.0,
          parcial2: 8.8,
          examen: 9.1,
          final: 8.94,
        },
        promedioFinal: 8.93,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '8A-036',
      name: 'Emilia Fernanda Ponce',
      grades: {
        quimestre1: {
          parcial1: 7.7,
          parcial2: 7.9,
          examen: 7.6,
          final: 7.76,
        },
        quimestre2: {
          parcial1: 8.0,
          parcial2: 7.8,
          examen: 7.9,
          final: 7.90,
        },
        promedioFinal: 7.83,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '8A-037',
      name: 'Gabriel Andrés Salinas',
      grades: {
        quimestre1: {
          parcial1: 8.4,
          parcial2: 8.2,
          examen: 8.3,
          final: 8.30,
        },
        quimestre2: {
          parcial1: 8.6,
          parcial2: 8.5,
          examen: 8.4,
          final: 8.52,
        },
        promedioFinal: 8.41,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '8A-038',
      name: 'Isabel Cristina Mora',
      grades: {
        quimestre1: {
          parcial1: 9.1,
          parcial2: 9.3,
          examen: 9.0,
          final: 9.16,
        },
        quimestre2: {
          parcial1: 9.2,
          parcial2: 9.4,
          examen: 9.3,
          final: 9.30,
        },
        promedioFinal: 9.23,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '8A-039',
      name: 'Kevin Alexander Guamán',
      grades: {
        quimestre1: {
          parcial1: 6.5,
          parcial2: 6.8,
          examen: 6.4,
          final: 6.60,
        },
        quimestre2: {
          parcial1: 6.9,
          parcial2: 6.7,
          examen: 6.8,
          final: 6.80,
        },
        promedioFinal: 6.70,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '8A-040',
      name: 'Mónica Valentina Cobo',
      grades: {
        quimestre1: {
          parcial1: 8.6,
          parcial2: 8.8,
          examen: 8.7,
          final: 8.70,
        },
        quimestre2: {
          parcial1: 8.9,
          parcial2: 8.7,
          examen: 8.8,
          final: 8.80,
        },
        promedioFinal: 8.75,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },
  ],

    '8vo EGB - Paralelo B': [
    {
      id: '8B-001',
      name: 'Bruno Alejandro Díaz',
      grades: {
        quimestre1: {
          parcial1: 8.1,
          parcial2: 8.3,
          examen: 8.0,
          final: 8.18,
        },
        quimestre2: {
          parcial1: 8.4,
          parcial2: 8.2,
          examen: 8.3,
          final: 8.28,
        },
        promedioFinal: 8.23,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '8B-002',
      name: 'Elena Sofía Cisneros',
      grades: {
        quimestre1: {
          parcial1: 6.5,
          parcial2: 6.8,
          examen: 6.4,
          final: 6.62,
        },
        quimestre2: {
          parcial1: 6.9,
          parcial2: 6.7,
          examen: 6.8,
          final: 6.80,
        },
        promedioFinal: 6.71,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '8B-003',
      name: 'Ignacio Javier Paredes',
      grades: {
        quimestre1: {
          parcial1: 9.4,
          parcial2: 9.2,
          examen: 9.3,
          final: 9.28,
        },
        quimestre2: {
          parcial1: 9.5,
          parcial2: 9.3,
          examen: 9.4,
          final: 9.40,
        },
        promedioFinal: 9.34,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '8B-004',
      name: 'Mariana Belén Tapia',
      grades: {
        quimestre1: {
          parcial1: 8.7,
          parcial2: 8.5,
          examen: 8.6,
          final: 8.60,
        },
        quimestre2: {
          parcial1: 8.8,
          parcial2: 8.6,
          examen: 8.7,
          final: 8.68,
        },
        promedioFinal: 8.64,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '8B-005',
      name: 'Tomás Alejandro Lara',
      grades: {
        quimestre1: {
          parcial1: 7.6,
          parcial2: 7.8,
          examen: 7.5,
          final: 7.70,
        },
        quimestre2: {
          parcial1: 7.9,
          parcial2: 8.0,
          examen: 7.7,
          final: 7.88,
        },
        promedioFinal: 7.79,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '8B-006',
      name: 'Paula Andrea Villamar',
      grades: {
        quimestre1: {
          parcial1: 9.0,
          parcial2: 9.2,
          examen: 9.1,
          final: 9.12,
        },
        quimestre2: {
          parcial1: 9.1,
          parcial2: 9.3,
          examen: 9.2,
          final: 9.24,
        },
        promedioFinal: 9.18,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '8B-007',
      name: 'Samuel Esteban Ortiz',
      grades: {
        quimestre1: {
          parcial1: 7.1,
          parcial2: 7.3,
          examen: 7.0,
          final: 7.20,
        },
        quimestre2: {
          parcial1: 7.5,
          parcial2: 7.2,
          examen: 7.4,
          final: 7.36,
        },
        promedioFinal: 7.28,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '8B-008',
      name: 'Renata Nicole Flores',
      grades: {
        quimestre1: {
          parcial1: 8.8,
          parcial2: 8.9,
          examen: 8.7,
          final: 8.82,
        },
        quimestre2: {
          parcial1: 9.0,
          parcial2: 8.8,
          examen: 8.9,
          final: 8.90,
        },
        promedioFinal: 8.86,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '8B-009',
      name: 'David Andrés Cárdenas',
      grades: {
        quimestre1: {
          parcial1: 8.0,
          parcial2: 7.8,
          examen: 7.9,
          final: 7.90,
        },
        quimestre2: {
          parcial1: 8.2,
          parcial2: 8.0,
          examen: 8.1,
          final: 8.10,
        },
        promedioFinal: 8.00,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '8B-010',
      name: 'Valeria Isabel Molina',
      grades: {
        quimestre1: {
          parcial1: 9.3,
          parcial2: 9.1,
          examen: 9.2,
          final: 9.18,
        },
        quimestre2: {
          parcial1: 9.4,
          parcial2: 9.2,
          examen: 9.3,
          final: 9.30,
        },
        promedioFinal: 9.24,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

        {
      id: '8B-011',
      name: 'Joaquín Andrés Salazar',
      grades: {
        quimestre1: {
          parcial1: 8.2,
          parcial2: 8.4,
          examen: 8.0,
          final: 8.24,
        },
        quimestre2: {
          parcial1: 8.5,
          parcial2: 8.3,
          examen: 8.4,
          final: 8.42,
        },
        promedioFinal: 8.33,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '8B-012',
      name: 'Isabella Doménica Paredes',
      grades: {
        quimestre1: {
          parcial1: 9.1,
          parcial2: 9.3,
          examen: 9.0,
          final: 9.18,
        },
        quimestre2: {
          parcial1: 9.2,
          parcial2: 9.4,
          examen: 9.3,
          final: 9.32,
        },
        promedioFinal: 9.25,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '8B-013',
      name: 'Andrés Felipe Mora',
      grades: {
        quimestre1: {
          parcial1: 7.3,
          parcial2: 7.5,
          examen: 7.1,
          final: 7.36,
        },
        quimestre2: {
          parcial1: 7.6,
          parcial2: 7.4,
          examen: 7.5,
          final: 7.50,
        },
        promedioFinal: 7.43,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '8B-014',
      name: 'Gabriela Fernanda León',
      grades: {
        quimestre1: {
          parcial1: 8.6,
          parcial2: 8.8,
          examen: 8.5,
          final: 8.68,
        },
        quimestre2: {
          parcial1: 8.9,
          parcial2: 8.7,
          examen: 8.8,
          final: 8.80,
        },
        promedioFinal: 8.74,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

     {
      id: '8B-015',
      name: 'Ariel Santillán Vega',
      grades: {
        quimestre1: {
          parcial1: 8.8,
          parcial2: 9.0,
          examen: 8.5,
          final: 8.82,
        },
        quimestre2: {
          parcial1: 9.1,
          parcial2: 8.7,
          examen: 9.0,
          final: 8.88,
        },
        promedioFinal: 8.85,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '8B-016',
      name: 'Camila Esperanza Ríos',
      grades: {
        quimestre1: {
          parcial1: 9.2,
          parcial2: 9.0,
          examen: 9.1,
          final: 9.08,
        },
        quimestre2: {
          parcial1: 9.3,
          parcial2: 9.0,
          examen: 9.2,
          final: 9.12,
        },
        promedioFinal: 9.10,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '8B-017',
      name: 'Dylan Javier Mendieta',
      grades: {
        quimestre1: {
          parcial1: 7.0,
          parcial2: 7.2,
          examen: 6.8,
          final: 7.08,
        },
        quimestre2: {
          parcial1: 7.4,
          parcial2: 7.0,
          examen: 7.2,
          final: 7.20,
        },
        promedioFinal: 7.14,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '8B-018',
      name: 'Valentina Sofía Cedeño',
      grades: {
        quimestre1: {
          parcial1: 8.4,
          parcial2: 8.7,
          examen: 8.5,
          final: 8.66,
        },
        quimestre2: {
          parcial1: 8.8,
          parcial2: 8.6,
          examen: 8.9,
          final: 8.74,
        },
        promedioFinal: 8.70,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '8B-019',
      name: 'Mateo Alejandro Ponce',
      grades: {
        quimestre1: {
          parcial1: 7.8,
          parcial2: 8.0,
          examen: 7.5,
          final: 7.82,
        },
        quimestre2: {
          parcial1: 8.1,
          parcial2: 7.9,
          examen: 8.0,
          final: 8.00,
        },
        promedioFinal: 7.91,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '8B-020',
      name: 'Sofía Emilia Andrade',
      grades: {
        quimestre1: {
          parcial1: 9.0,
          parcial2: 8.8,
          examen: 9.2,
          final: 8.98,
        },
        quimestre2: {
          parcial1: 9.1,
          parcial2: 9.3,
          examen: 9.0,
          final: 9.18,
        },
        promedioFinal: 9.08,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '8B-021',
      name: 'Sebastián Andrés Mera',
      grades: {
        quimestre1: {
          parcial1: 6.8,
          parcial2: 7.1,
          examen: 6.5,
          final: 6.94,
        },
        quimestre2: {
          parcial1: 7.0,
          parcial2: 7.3,
          examen: 6.9,
          final: 7.12,
        },
        promedioFinal: 7.03,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '8B-022',
      name: 'Isabella Nicole Ruiz',
      grades: {
        quimestre1: {
          parcial1: 8.9,
          parcial2: 9.1,
          examen: 8.8,
          final: 8.98,
        },
        quimestre2: {
          parcial1: 9.2,
          parcial2: 9.0,
          examen: 9.1,
          final: 9.08,
        },
        promedioFinal: 9.03,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '8B-023',
      name: 'Nicolás Javier León',
      grades: {
        quimestre1: {
          parcial1: 7.5,
          parcial2: 7.8,
          examen: 7.2,
          final: 7.55,
        },
        quimestre2: {
          parcial1: 7.9,
          parcial2: 8.0,
          examen: 7.6,
          final: 7.88,
        },
        promedioFinal: 7.72,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '8B-024',
      name: 'María José Zambrano',
      grades: {
        quimestre1: {
          parcial1: 9.4,
          parcial2: 9.2,
          examen: 9.5,
          final: 9.34,
        },
        quimestre2: {
          parcial1: 9.6,
          parcial2: 9.3,
          examen: 9.4,
          final: 9.44,
        },
        promedioFinal: 9.39,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

        {
      id: '8B-025',
      name: 'Juan David Herrera',
      grades: {
        quimestre1: {
          parcial1: 8.2,
          parcial2: 8.4,
          examen: 8.0,
          final: 8.24,
        },
        quimestre2: {
          parcial1: 8.5,
          parcial2: 8.3,
          examen: 8.6,
          final: 8.44,
        },
        promedioFinal: 8.34,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '8B-026',
      name: 'Ana Paula Guerrero',
      grades: {
        quimestre1: {
          parcial1: 7.6,
          parcial2: 7.9,
          examen: 7.5,
          final: 7.70,
        },
        quimestre2: {
          parcial1: 7.8,
          parcial2: 8.1,
          examen: 7.9,
          final: 7.94,
        },
        promedioFinal: 7.82,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '8B-027',
      name: 'Martín Alejandro Vera',
      grades: {
        quimestre1: {
          parcial1: 9.1,
          parcial2: 8.9,
          examen: 9.0,
          final: 9.00,
        },
        quimestre2: {
          parcial1: 9.2,
          parcial2: 9.1,
          examen: 9.3,
          final: 9.18,
        },
        promedioFinal: 9.09,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '8B-028',
      name: 'Gabriela Fernanda Cárdenas',
      grades: {
        quimestre1: {
          parcial1: 8.0,
          parcial2: 8.2,
          examen: 7.8,
          final: 8.04,
        },
        quimestre2: {
          parcial1: 8.3,
          parcial2: 8.0,
          examen: 8.1,
          final: 8.14,
        },
        promedioFinal: 8.09,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '8B-029',
      name: 'Luis Fernando Molina',
      grades: {
        quimestre1: {
          parcial1: 6.9,
          parcial2: 7.2,
          examen: 7.0,
          final: 7.04,
        },
        quimestre2: {
          parcial1: 7.3,
          parcial2: 7.1,
          examen: 7.2,
          final: 7.20,
        },
        promedioFinal: 7.12,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '8B-030',
      name: 'Daniela Alejandra Torres',
      grades: {
        quimestre1: {
          parcial1: 8.7,
          parcial2: 8.5,
          examen: 8.9,
          final: 8.66,
        },
        quimestre2: {
          parcial1: 8.9,
          parcial2: 8.8,
          examen: 8.7,
          final: 8.82,
        },
        promedioFinal: 8.74,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '8B-031',
      name: 'Andrés Sebastián Vaca',
      grades: {
        quimestre1: {
          parcial1: 7.2,
          parcial2: 7.5,
          examen: 7.0,
          final: 7.28,
        },
        quimestre2: {
          parcial1: 7.6,
          parcial2: 7.4,
          examen: 7.8,
          final: 7.56,
        },
        promedioFinal: 7.42,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '8B-032',
      name: 'Renata Isabel Paredes',
      grades: {
        quimestre1: {
          parcial1: 9.5,
          parcial2: 9.3,
          examen: 9.6,
          final: 9.44,
        },
        quimestre2: {
          parcial1: 9.4,
          parcial2: 9.6,
          examen: 9.5,
          final: 9.50,
        },
        promedioFinal: 9.47,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '8B-033',
      name: 'Cristóbal Nicolás Salazar',
      grades: {
        quimestre1: {
          parcial1: 8.1,
          parcial2: 8.3,
          examen: 8.0,
          final: 8.16,
        },
        quimestre2: {
          parcial1: 8.2,
          parcial2: 8.4,
          examen: 8.3,
          final: 8.30,
        },
        promedioFinal: 8.23,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '8B-034',
      name: 'Alejandra Nicole Méndez',
      grades: {
        quimestre1: {
          parcial1: 7.7,
          parcial2: 7.9,
          examen: 7.6,
          final: 7.76,
        },
        quimestre2: {
          parcial1: 8.0,
          parcial2: 7.8,
          examen: 8.1,
          final: 7.94,
        },
        promedioFinal: 7.85,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '8B-035',
      name: 'José Miguel Espinoza',
      grades: {
        quimestre1: {
          parcial1: 8.6,
          parcial2: 8.8,
          examen: 8.4,
          final: 8.64,
        },
        quimestre2: {
          parcial1: 8.9,
          parcial2: 8.7,
          examen: 8.8,
          final: 8.80,
        },
        promedioFinal: 8.72,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

        {
      id: '8B-036',
      name: 'Paula Andrea Castillo',
      grades: {
        quimestre1: {
          parcial1: 8.3,
          parcial2: 8.1,
          examen: 8.2,
          final: 8.20,
        },
        quimestre2: {
          parcial1: 8.5,
          parcial2: 8.4,
          examen: 8.6,
          final: 8.48,
        },
        promedioFinal: 8.34,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '8B-037',
      name: 'Jorge Luis Acosta',
      grades: {
        quimestre1: {
          parcial1: 7.4,
          parcial2: 7.6,
          examen: 7.2,
          final: 7.44,
        },
        quimestre2: {
          parcial1: 7.7,
          parcial2: 7.5,
          examen: 7.6,
          final: 7.60,
        },
        promedioFinal: 7.52,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '8B-038',
      name: 'Micaela Fernanda Ortiz',
      grades: {
        quimestre1: {
          parcial1: 9.0,
          parcial2: 9.2,
          examen: 8.9,
          final: 9.06,
        },
        quimestre2: {
          parcial1: 9.1,
          parcial2: 9.3,
          examen: 9.0,
          final: 9.16,
        },
        promedioFinal: 9.11,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '8B-039',
      name: 'Diego Esteban Lema',
      grades: {
        quimestre1: {
          parcial1: 8.5,
          parcial2: 8.3,
          examen: 8.4,
          final: 8.42,
        },
        quimestre2: {
          parcial1: 8.6,
          parcial2: 8.8,
          examen: 8.5,
          final: 8.66,
        },
        promedioFinal: 8.54,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '8B-040',
      name: 'Carolina Belén Rojas',
      grades: {
        quimestre1: {
          parcial1: 6.7,
          parcial2: 6.9,
          examen: 6.5,
          final: 6.74,
        },
        quimestre2: {
          parcial1: 7.0,
          parcial2: 6.8,
          examen: 7.1,
          final: 6.94,
        },
        promedioFinal: 6.84,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

  ], 
    '8vo EGB - Paralelo C': [
    {
      id: '8C-001',
      name: 'Ariel Santillán Vega',
      grades: {
        quimestre1: {
          parcial1: 8.8,
          parcial2: 9.0,
          examen: 8.5,
          final: 8.82,
        },
        quimestre2: {
          parcial1: 9.1,
          parcial2: 8.7,
          examen: 9.0,
          final: 8.88,
        },
        promedioFinal: 8.85,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '8C-002',
      name: 'Camila Esperanza Ríos',
      grades: {
        quimestre1: {
          parcial1: 9.2,
          parcial2: 9.0,
          examen: 9.1,
          final: 9.08,
        },
        quimestre2: {
          parcial1: 9.3,
          parcial2: 9.0,
          examen: 9.2,
          final: 9.12,
        },
        promedioFinal: 9.10,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '8C-003',
      name: 'Dylan Javier Mendieta',
      grades: {
        quimestre1: {
          parcial1: 7.0,
          parcial2: 7.2,
          examen: 6.8,
          final: 7.08,
        },
        quimestre2: {
          parcial1: 7.4,
          parcial2: 7.0,
          examen: 7.2,
          final: 7.20,
        },
        promedioFinal: 7.14,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '8C-004',
      name: 'Valentina Sofía Cedeño',
      grades: {
        quimestre1: {
          parcial1: 8.4,
          parcial2: 8.7,
          examen: 8.5,
          final: 8.66,
        },
        quimestre2: {
          parcial1: 8.8,
          parcial2: 8.6,
          examen: 8.9,
          final: 8.74,
        },
        promedioFinal: 8.70,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '8C-005',
      name: 'Mateo Alejandro Ponce',
      grades: {
        quimestre1: {
          parcial1: 7.8,
          parcial2: 8.0,
          examen: 7.5,
          final: 7.82,
        },
        quimestre2: {
          parcial1: 8.1,
          parcial2: 7.9,
          examen: 8.0,
          final: 8.00,
        },
        promedioFinal: 7.91,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '8C-006',
      name: 'Sofía Emilia Andrade',
      grades: {
        quimestre1: {
          parcial1: 9.0,
          parcial2: 8.8,
          examen: 9.2,
          final: 8.98,
        },
        quimestre2: {
          parcial1: 9.1,
          parcial2: 9.3,
          examen: 9.0,
          final: 9.18,
        },
        promedioFinal: 9.08,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '8C-007',
      name: 'Sebastián Andrés Mera',
      grades: {
        quimestre1: {
          parcial1: 6.8,
          parcial2: 7.1,
          examen: 6.5,
          final: 6.94,
        },
        quimestre2: {
          parcial1: 7.0,
          parcial2: 7.3,
          examen: 6.9,
          final: 7.12,
        },
        promedioFinal: 7.03,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '8C-008',
      name: 'Isabella Nicole Ruiz',
      grades: {
        quimestre1: {
          parcial1: 8.9,
          parcial2: 9.1,
          examen: 8.8,
          final: 8.98,
        },
        quimestre2: {
          parcial1: 9.2,
          parcial2: 9.0,
          examen: 9.1,
          final: 9.08,
        },
        promedioFinal: 9.03,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '8C-009',
      name: 'Nicolás Javier León',
      grades: {
        quimestre1: {
          parcial1: 7.5,
          parcial2: 7.8,
          examen: 7.2,
          final: 7.55,
        },
        quimestre2: {
          parcial1: 7.9,
          parcial2: 8.0,
          examen: 7.6,
          final: 7.88,
        },
        promedioFinal: 7.72,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '8C-010',
      name: 'María José Zambrano',
      grades: {
        quimestre1: {
          parcial1: 9.4,
          parcial2: 9.2,
          examen: 9.5,
          final: 9.34,
        },
        quimestre2: {
          parcial1: 9.6,
          parcial2: 9.3,
          examen: 9.4,
          final: 9.44,
        },
        promedioFinal: 9.39,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

        {
      id: '8C-011',
      name: 'Juan David Herrera',
      grades: {
        quimestre1: {
          parcial1: 8.2,
          parcial2: 8.4,
          examen: 8.0,
          final: 8.24,
        },
        quimestre2: {
          parcial1: 8.5,
          parcial2: 8.3,
          examen: 8.6,
          final: 8.44,
        },
        promedioFinal: 8.34,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '8C-012',
      name: 'Ana Paula Guerrero',
      grades: {
        quimestre1: {
          parcial1: 7.6,
          parcial2: 7.9,
          examen: 7.5,
          final: 7.70,
        },
        quimestre2: {
          parcial1: 7.8,
          parcial2: 8.1,
          examen: 7.9,
          final: 7.94,
        },
        promedioFinal: 7.82,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '8C-013',
      name: 'Martín Alejandro Vera',
      grades: {
        quimestre1: {
          parcial1: 9.1,
          parcial2: 8.9,
          examen: 9.0,
          final: 9.00,
        },
        quimestre2: {
          parcial1: 9.2,
          parcial2: 9.1,
          examen: 9.3,
          final: 9.18,
        },
        promedioFinal: 9.09,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '8C-014',
      name: 'Gabriela Fernanda Cárdenas',
      grades: {
        quimestre1: {
          parcial1: 8.0,
          parcial2: 8.2,
          examen: 7.8,
          final: 8.04,
        },
        quimestre2: {
          parcial1: 8.3,
          parcial2: 8.0,
          examen: 8.1,
          final: 8.14,
        },
        promedioFinal: 8.09,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '8C-015',
      name: 'Luis Fernando Molina',
      grades: {
        quimestre1: {
          parcial1: 6.9,
          parcial2: 7.2,
          examen: 7.0,
          final: 7.04,
        },
        quimestre2: {
          parcial1: 7.3,
          parcial2: 7.1,
          examen: 7.2,
          final: 7.20,
        },
        promedioFinal: 7.12,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '8C-016',
      name: 'Daniela Alejandra Torres',
      grades: {
        quimestre1: {
          parcial1: 8.7,
          parcial2: 8.5,
          examen: 8.9,
          final: 8.66,
        },
        quimestre2: {
          parcial1: 8.9,
          parcial2: 8.8,
          examen: 8.7,
          final: 8.82,
        },
        promedioFinal: 8.74,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '8C-017',
      name: 'Andrés Sebastián Vaca',
      grades: {
        quimestre1: {
          parcial1: 7.2,
          parcial2: 7.5,
          examen: 7.0,
          final: 7.28,
        },
        quimestre2: {
          parcial1: 7.6,
          parcial2: 7.4,
          examen: 7.8,
          final: 7.56,
        },
        promedioFinal: 7.42,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '8C-018',
      name: 'Renata Isabel Paredes',
      grades: {
        quimestre1: {
          parcial1: 9.5,
          parcial2: 9.3,
          examen: 9.6,
          final: 9.44,
        },
        quimestre2: {
          parcial1: 9.4,
          parcial2: 9.6,
          examen: 9.5,
          final: 9.50,
        },
        promedioFinal: 9.47,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '8C-019',
      name: 'Cristóbal Nicolás Salazar',
      grades: {
        quimestre1: {
          parcial1: 8.1,
          parcial2: 8.3,
          examen: 8.0,
          final: 8.16,
        },
        quimestre2: {
          parcial1: 8.2,
          parcial2: 8.4,
          examen: 8.3,
          final: 8.30,
        },
        promedioFinal: 8.23,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '8C-020',
      name: 'Alejandra Nicole Méndez',
      grades: {
        quimestre1: {
          parcial1: 7.7,
          parcial2: 7.9,
          examen: 7.6,
          final: 7.76,
        },
        quimestre2: {
          parcial1: 8.0,
          parcial2: 7.8,
          examen: 8.1,
          final: 7.94,
        },
        promedioFinal: 7.85,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '8C-021',
      name: 'José Miguel Espinoza',
      grades: {
        quimestre1: {
          parcial1: 8.6,
          parcial2: 8.8,
          examen: 8.4,
          final: 8.64,
        },
        quimestre2: {
          parcial1: 8.9,
          parcial2: 8.7,
          examen: 8.8,
          final: 8.80,
        },
        promedioFinal: 8.72,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

        {
      id: '8C-022',
      name: 'Paula Andrea Castillo',
      grades: {
        quimestre1: {
          parcial1: 8.3,
          parcial2: 8.1,
          examen: 8.2,
          final: 8.20,
        },
        quimestre2: {
          parcial1: 8.5,
          parcial2: 8.4,
          examen: 8.6,
          final: 8.48,
        },
        promedioFinal: 8.34,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '8C-023',
      name: 'Jorge Luis Acosta',
      grades: {
        quimestre1: {
          parcial1: 7.4,
          parcial2: 7.6,
          examen: 7.2,
          final: 7.44,
        },
        quimestre2: {
          parcial1: 7.7,
          parcial2: 7.5,
          examen: 7.6,
          final: 7.60,
        },
        promedioFinal: 7.52,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '8C-024',
      name: 'Micaela Fernanda Ortiz',
      grades: {
        quimestre1: {
          parcial1: 9.0,
          parcial2: 9.2,
          examen: 8.9,
          final: 9.06,
        },
        quimestre2: {
          parcial1: 9.1,
          parcial2: 9.3,
          examen: 9.0,
          final: 9.16,
        },
        promedioFinal: 9.11,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '8C-025',
      name: 'Diego Esteban Lema',
      grades: {
        quimestre1: {
          parcial1: 8.5,
          parcial2: 8.3,
          examen: 8.4,
          final: 8.42,
        },
        quimestre2: {
          parcial1: 8.6,
          parcial2: 8.8,
          examen: 8.5,
          final: 8.66,
        },
        promedioFinal: 8.54,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '8C-026',
      name: 'Carolina Belén Rojas',
      grades: {
        quimestre1: {
          parcial1: 6.7,
          parcial2: 6.9,
          examen: 6.5,
          final: 6.74,
        },
        quimestre2: {
          parcial1: 7.0,
          parcial2: 6.8,
          examen: 7.1,
          final: 6.94,
        },
        promedioFinal: 6.84,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

        {
      id: '8C-027',
      name: 'Fernando Javier Rosero',
      grades: {
        quimestre1: {
          parcial1: 8.7,
          parcial2: 8.9,
          examen: 8.6,
          final: 8.76,
        },
        quimestre2: {
          parcial1: 8.8,
          parcial2: 8.7,
          examen: 8.9,
          final: 8.78,
        },
        promedioFinal: 8.77,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '8C-028',
      name: 'Luciana Sofía Paredes',
      grades: {
        quimestre1: {
          parcial1: 9.3,
          parcial2: 9.1,
          examen: 9.2,
          final: 9.20,
        },
        quimestre2: {
          parcial1: 9.4,
          parcial2: 9.2,
          examen: 9.3,
          final: 9.30,
        },
        promedioFinal: 9.25,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '8C-029',
      name: 'Ricardo Andrés Yánez',
      grades: {
        quimestre1: {
          parcial1: 7.9,
          parcial2: 8.1,
          examen: 7.8,
          final: 8.00,
        },
        quimestre2: {
          parcial1: 8.2,
          parcial2: 8.0,
          examen: 8.1,
          final: 8.08,
        },
        promedioFinal: 8.04,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '8C-030',
      name: 'Natalia Elizabeth Viteri',
      grades: {
        quimestre1: {
          parcial1: 8.8,
          parcial2: 8.6,
          examen: 8.7,
          final: 8.70,
        },
        quimestre2: {
          parcial1: 8.9,
          parcial2: 9.0,
          examen: 8.8,
          final: 8.92,
        },
        promedioFinal: 8.81,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '8C-031',
      name: 'Emmanuel David Cárdenas',
      grades: {
        quimestre1: {
          parcial1: 6.8,
          parcial2: 7.0,
          examen: 6.7,
          final: 6.86,
        },
        quimestre2: {
          parcial1: 7.2,
          parcial2: 7.0,
          examen: 7.1,
          final: 7.10,
        },
        promedioFinal: 6.98,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '8C-032',
      name: 'Victoria Alejandra Núñez',
      grades: {
        quimestre1: {
          parcial1: 9.6,
          parcial2: 9.4,
          examen: 9.5,
          final: 9.50,
        },
        quimestre2: {
          parcial1: 9.7,
          parcial2: 9.5,
          examen: 9.6,
          final: 9.60,
        },
        promedioFinal: 9.55,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

        {
      id: '8C-033',
      name: 'Mateo Sebastián Hidalgo',
      grades: {
        quimestre1: {
          parcial1: 8.1,
          parcial2: 8.4,
          examen: 8.2,
          final: 8.24,
        },
        quimestre2: {
          parcial1: 8.5,
          parcial2: 8.3,
          examen: 8.4,
          final: 8.40,
        },
        promedioFinal: 8.32,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '8C-034',
      name: 'Daniela Sofía Cabrera',
      grades: {
        quimestre1: {
          parcial1: 7.3,
          parcial2: 7.5,
          examen: 7.2,
          final: 7.36,
        },
        quimestre2: {
          parcial1: 7.6,
          parcial2: 7.8,
          examen: 7.5,
          final: 7.66,
        },
        promedioFinal: 7.51,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '8C-035',
      name: 'Alejandro José Villacís',
      grades: {
        quimestre1: {
          parcial1: 8.9,
          parcial2: 9.0,
          examen: 8.8,
          final: 8.92,
        },
        quimestre2: {
          parcial1: 9.0,
          parcial2: 8.8,
          examen: 9.1,
          final: 8.94,
        },
        promedioFinal: 8.93,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '8C-036',
      name: 'Emilia Fernanda Ponce',
      grades: {
        quimestre1: {
          parcial1: 7.7,
          parcial2: 7.9,
          examen: 7.6,
          final: 7.76,
        },
        quimestre2: {
          parcial1: 8.0,
          parcial2: 7.8,
          examen: 7.9,
          final: 7.90,
        },
        promedioFinal: 7.83,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '8C-037',
      name: 'Gabriel Andrés Salinas',
      grades: {
        quimestre1: {
          parcial1: 8.4,
          parcial2: 8.2,
          examen: 8.3,
          final: 8.30,
        },
        quimestre2: {
          parcial1: 8.6,
          parcial2: 8.5,
          examen: 8.4,
          final: 8.52,
        },
        promedioFinal: 8.41,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '8C-038',
      name: 'Isabel Cristina Mora',
      grades: {
        quimestre1: {
          parcial1: 9.1,
          parcial2: 9.3,
          examen: 9.0,
          final: 9.16,
        },
        quimestre2: {
          parcial1: 9.2,
          parcial2: 9.4,
          examen: 9.3,
          final: 9.30,
        },
        promedioFinal: 9.23,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '8C-039',
      name: 'Kevin Alexander Guamán',
      grades: {
        quimestre1: {
          parcial1: 6.5,
          parcial2: 6.8,
          examen: 6.4,
          final: 6.60,
        },
        quimestre2: {
          parcial1: 6.9,
          parcial2: 6.7,
          examen: 6.8,
          final: 6.80,
        },
        promedioFinal: 6.70,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '8C-040',
      name: 'Mónica Valentina Cobo',
      grades: {
        quimestre1: {
          parcial1: 8.6,
          parcial2: 8.8,
          examen: 8.7,
          final: 8.70,
        },
        quimestre2: {
          parcial1: 8.9,
          parcial2: 8.7,
          examen: 8.8,
          final: 8.80,
        },
        promedioFinal: 8.75,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    
    },
  
  ],

    '8vo EGB - Paralelo D': [
    {
      id: '8D-001',
      name: 'Bruno Alejandro Díaz',
      grades: {
        quimestre1: {
          parcial1: 8.1,
          parcial2: 8.3,
          examen: 8.0,
          final: 8.18,
        },
        quimestre2: {
          parcial1: 8.4,
          parcial2: 8.2,
          examen: 8.3,
          final: 8.28,
        },
        promedioFinal: 8.23,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '8D-002',
      name: 'Elena Sofía Cisneros',
      grades: {
        quimestre1: {
          parcial1: 6.5,
          parcial2: 6.8,
          examen: 6.4,
          final: 6.62,
        },
        quimestre2: {
          parcial1: 6.9,
          parcial2: 6.7,
          examen: 6.8,
          final: 6.80,
        },
        promedioFinal: 6.71,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '8D-003',
      name: 'Ignacio Javier Paredes',
      grades: {
        quimestre1: {
          parcial1: 9.4,
          parcial2: 9.2,
          examen: 9.3,
          final: 9.28,
        },
        quimestre2: {
          parcial1: 9.5,
          parcial2: 9.3,
          examen: 9.4,
          final: 9.40,
        },
        promedioFinal: 9.34,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '8D-004',
      name: 'Mariana Belén Tapia',
      grades: {
        quimestre1: {
          parcial1: 8.7,
          parcial2: 8.5,
          examen: 8.6,
          final: 8.60,
        },
        quimestre2: {
          parcial1: 8.8,
          parcial2: 8.6,
          examen: 8.7,
          final: 8.68,
        },
        promedioFinal: 8.64,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '8D-005',
      name: 'Tomás Alejandro Lara',
      grades: {
        quimestre1: {
          parcial1: 7.6,
          parcial2: 7.8,
          examen: 7.5,
          final: 7.70,
        },
        quimestre2: {
          parcial1: 7.9,
          parcial2: 8.0,
          examen: 7.7,
          final: 7.88,
        },
        promedioFinal: 7.79,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '8D-006',
      name: 'Paula Andrea Villamar',
      grades: {
        quimestre1: {
          parcial1: 9.0,
          parcial2: 9.2,
          examen: 9.1,
          final: 9.12,
        },
        quimestre2: {
          parcial1: 9.1,
          parcial2: 9.3,
          examen: 9.2,
          final: 9.24,
        },
        promedioFinal: 9.18,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '8D-007',
      name: 'Samuel Esteban Ortiz',
      grades: {
        quimestre1: {
          parcial1: 7.1,
          parcial2: 7.3,
          examen: 7.0,
          final: 7.20,
        },
        quimestre2: {
          parcial1: 7.5,
          parcial2: 7.2,
          examen: 7.4,
          final: 7.36,
        },
        promedioFinal: 7.28,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '8D-008',
      name: 'Renata Nicole Flores',
      grades: {
        quimestre1: {
          parcial1: 8.8,
          parcial2: 8.9,
          examen: 8.7,
          final: 8.82,
        },
        quimestre2: {
          parcial1: 9.0,
          parcial2: 8.8,
          examen: 8.9,
          final: 8.90,
        },
        promedioFinal: 8.86,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '8D-009',
      name: 'David Andrés Cárdenas',
      grades: {
        quimestre1: {
          parcial1: 8.0,
          parcial2: 7.8,
          examen: 7.9,
          final: 7.90,
        },
        quimestre2: {
          parcial1: 8.2,
          parcial2: 8.0,
          examen: 8.1,
          final: 8.10,
        },
        promedioFinal: 8.00,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '8D-010',
      name: 'Valeria Isabel Molina',
      grades: {
        quimestre1: {
          parcial1: 9.3,
          parcial2: 9.1,
          examen: 9.2,
          final: 9.18,
        },
        quimestre2: {
          parcial1: 9.4,
          parcial2: 9.2,
          examen: 9.3,
          final: 9.30,
        },
        promedioFinal: 9.24,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

        {
      id: '8D-011',
      name: 'Joaquín Andrés Salazar',
      grades: {
        quimestre1: {
          parcial1: 8.2,
          parcial2: 8.4,
          examen: 8.0,
          final: 8.24,
        },
        quimestre2: {
          parcial1: 8.5,
          parcial2: 8.3,
          examen: 8.4,
          final: 8.42,
        },
        promedioFinal: 8.33,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '8D-012',
      name: 'Isabella Doménica Paredes',
      grades: {
        quimestre1: {
          parcial1: 9.1,
          parcial2: 9.3,
          examen: 9.0,
          final: 9.18,
        },
        quimestre2: {
          parcial1: 9.2,
          parcial2: 9.4,
          examen: 9.3,
          final: 9.32,
        },
        promedioFinal: 9.25,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '8D-013',
      name: 'Andrés Felipe Mora',
      grades: {
        quimestre1: {
          parcial1: 7.3,
          parcial2: 7.5,
          examen: 7.1,
          final: 7.36,
        },
        quimestre2: {
          parcial1: 7.6,
          parcial2: 7.4,
          examen: 7.5,
          final: 7.50,
        },
        promedioFinal: 7.43,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '8D-014',
      name: 'Gabriela Fernanda León',
      grades: {
        quimestre1: {
          parcial1: 8.6,
          parcial2: 8.8,
          examen: 8.5,
          final: 8.68,
        },
        quimestre2: {
          parcial1: 8.9,
          parcial2: 8.7,
          examen: 8.8,
          final: 8.80,
        },
        promedioFinal: 8.74,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

     {
      id: '8D-015',
      name: 'Ariel Santillán Vega',
      grades: {
        quimestre1: {
          parcial1: 8.8,
          parcial2: 9.0,
          examen: 8.5,
          final: 8.82,
        },
        quimestre2: {
          parcial1: 9.1,
          parcial2: 8.7,
          examen: 9.0,
          final: 8.88,
        },
        promedioFinal: 8.85,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '8D-016',
      name: 'Camila Esperanza Ríos',
      grades: {
        quimestre1: {
          parcial1: 9.2,
          parcial2: 9.0,
          examen: 9.1,
          final: 9.08,
        },
        quimestre2: {
          parcial1: 9.3,
          parcial2: 9.0,
          examen: 9.2,
          final: 9.12,
        },
        promedioFinal: 9.10,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '8D-017',
      name: 'Dylan Javier Mendieta',
      grades: {
        quimestre1: {
          parcial1: 7.0,
          parcial2: 7.2,
          examen: 6.8,
          final: 7.08,
        },
        quimestre2: {
          parcial1: 7.4,
          parcial2: 7.0,
          examen: 7.2,
          final: 7.20,
        },
        promedioFinal: 7.14,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '8D-018',
      name: 'Valentina Sofía Cedeño',
      grades: {
        quimestre1: {
          parcial1: 8.4,
          parcial2: 8.7,
          examen: 8.5,
          final: 8.66,
        },
        quimestre2: {
          parcial1: 8.8,
          parcial2: 8.6,
          examen: 8.9,
          final: 8.74,
        },
        promedioFinal: 8.70,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '8D-019',
      name: 'Mateo Alejandro Ponce',
      grades: {
        quimestre1: {
          parcial1: 7.8,
          parcial2: 8.0,
          examen: 7.5,
          final: 7.82,
        },
        quimestre2: {
          parcial1: 8.1,
          parcial2: 7.9,
          examen: 8.0,
          final: 8.00,
        },
        promedioFinal: 7.91,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '8D-020',
      name: 'Sofía Emilia Andrade',
      grades: {
        quimestre1: {
          parcial1: 9.0,
          parcial2: 8.8,
          examen: 9.2,
          final: 8.98,
        },
        quimestre2: {
          parcial1: 9.1,
          parcial2: 9.3,
          examen: 9.0,
          final: 9.18,
        },
        promedioFinal: 9.08,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '8D-021',
      name: 'Sebastián Andrés Mera',
      grades: {
        quimestre1: {
          parcial1: 6.8,
          parcial2: 7.1,
          examen: 6.5,
          final: 6.94,
        },
        quimestre2: {
          parcial1: 7.0,
          parcial2: 7.3,
          examen: 6.9,
          final: 7.12,
        },
        promedioFinal: 7.03,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '8D-022',
      name: 'Isabella Nicole Ruiz',
      grades: {
        quimestre1: {
          parcial1: 8.9,
          parcial2: 9.1,
          examen: 8.8,
          final: 8.98,
        },
        quimestre2: {
          parcial1: 9.2,
          parcial2: 9.0,
          examen: 9.1,
          final: 9.08,
        },
        promedioFinal: 9.03,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '8D-023',
      name: 'Nicolás Javier León',
      grades: {
        quimestre1: {
          parcial1: 7.5,
          parcial2: 7.8,
          examen: 7.2,
          final: 7.55,
        },
        quimestre2: {
          parcial1: 7.9,
          parcial2: 8.0,
          examen: 7.6,
          final: 7.88,
        },
        promedioFinal: 7.72,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '8D-024',
      name: 'María José Zambrano',
      grades: {
        quimestre1: {
          parcial1: 9.4,
          parcial2: 9.2,
          examen: 9.5,
          final: 9.34,
        },
        quimestre2: {
          parcial1: 9.6,
          parcial2: 9.3,
          examen: 9.4,
          final: 9.44,
        },
        promedioFinal: 9.39,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

        {
      id: '8D-025',
      name: 'Juan David Herrera',
      grades: {
        quimestre1: {
          parcial1: 8.2,
          parcial2: 8.4,
          examen: 8.0,
          final: 8.24,
        },
        quimestre2: {
          parcial1: 8.5,
          parcial2: 8.3,
          examen: 8.6,
          final: 8.44,
        },
        promedioFinal: 8.34,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '8D-026',
      name: 'Ana Paula Guerrero',
      grades: {
        quimestre1: {
          parcial1: 7.6,
          parcial2: 7.9,
          examen: 7.5,
          final: 7.70,
        },
        quimestre2: {
          parcial1: 7.8,
          parcial2: 8.1,
          examen: 7.9,
          final: 7.94,
        },
        promedioFinal: 7.82,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '8D-027',
      name: 'Martín Alejandro Vera',
      grades: {
        quimestre1: {
          parcial1: 9.1,
          parcial2: 8.9,
          examen: 9.0,
          final: 9.00,
        },
        quimestre2: {
          parcial1: 9.2,
          parcial2: 9.1,
          examen: 9.3,
          final: 9.18,
        },
        promedioFinal: 9.09,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '8D-028',
      name: 'Gabriela Fernanda Cárdenas',
      grades: {
        quimestre1: {
          parcial1: 8.0,
          parcial2: 8.2,
          examen: 7.8,
          final: 8.04,
        },
        quimestre2: {
          parcial1: 8.3,
          parcial2: 8.0,
          examen: 8.1,
          final: 8.14,
        },
        promedioFinal: 8.09,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '8D-029',
      name: 'Luis Fernando Molina',
      grades: {
        quimestre1: {
          parcial1: 6.9,
          parcial2: 7.2,
          examen: 7.0,
          final: 7.04,
        },
        quimestre2: {
          parcial1: 7.3,
          parcial2: 7.1,
          examen: 7.2,
          final: 7.20,
        },
        promedioFinal: 7.12,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '8D-030',
      name: 'Daniela Alejandra Torres',
      grades: {
        quimestre1: {
          parcial1: 8.7,
          parcial2: 8.5,
          examen: 8.9,
          final: 8.66,
        },
        quimestre2: {
          parcial1: 8.9,
          parcial2: 8.8,
          examen: 8.7,
          final: 8.82,
        },
        promedioFinal: 8.74,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '8D-031',
      name: 'Andrés Sebastián Vaca',
      grades: {
        quimestre1: {
          parcial1: 7.2,
          parcial2: 7.5,
          examen: 7.0,
          final: 7.28,
        },
        quimestre2: {
          parcial1: 7.6,
          parcial2: 7.4,
          examen: 7.8,
          final: 7.56,
        },
        promedioFinal: 7.42,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '8D-032',
      name: 'Renata Isabel Paredes',
      grades: {
        quimestre1: {
          parcial1: 9.5,
          parcial2: 9.3,
          examen: 9.6,
          final: 9.44,
        },
        quimestre2: {
          parcial1: 9.4,
          parcial2: 9.6,
          examen: 9.5,
          final: 9.50,
        },
        promedioFinal: 9.47,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '8D-033',
      name: 'Cristóbal Nicolás Salazar',
      grades: {
        quimestre1: {
          parcial1: 8.1,
          parcial2: 8.3,
          examen: 8.0,
          final: 8.16,
        },
        quimestre2: {
          parcial1: 8.2,
          parcial2: 8.4,
          examen: 8.3,
          final: 8.30,
        },
        promedioFinal: 8.23,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '8D-034',
      name: 'Alejandra Nicole Méndez',
      grades: {
        quimestre1: {
          parcial1: 7.7,
          parcial2: 7.9,
          examen: 7.6,
          final: 7.76,
        },
        quimestre2: {
          parcial1: 8.0,
          parcial2: 7.8,
          examen: 8.1,
          final: 7.94,
        },
        promedioFinal: 7.85,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '8D-035',
      name: 'José Miguel Espinoza',
      grades: {
        quimestre1: {
          parcial1: 8.6,
          parcial2: 8.8,
          examen: 8.4,
          final: 8.64,
        },
        quimestre2: {
          parcial1: 8.9,
          parcial2: 8.7,
          examen: 8.8,
          final: 8.80,
        },
        promedioFinal: 8.72,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

        {
      id: '8D-036',
      name: 'Paula Andrea Castillo',
      grades: {
        quimestre1: {
          parcial1: 8.3,
          parcial2: 8.1,
          examen: 8.2,
          final: 8.20,
        },
        quimestre2: {
          parcial1: 8.5,
          parcial2: 8.4,
          examen: 8.6,
          final: 8.48,
        },
        promedioFinal: 8.34,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '8D-037',
      name: 'Jorge Luis Acosta',
      grades: {
        quimestre1: {
          parcial1: 7.4,
          parcial2: 7.6,
          examen: 7.2,
          final: 7.44,
        },
        quimestre2: {
          parcial1: 7.7,
          parcial2: 7.5,
          examen: 7.6,
          final: 7.60,
        },
        promedioFinal: 7.52,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '8D-038',
      name: 'Micaela Fernanda Ortiz',
      grades: {
        quimestre1: {
          parcial1: 9.0,
          parcial2: 9.2,
          examen: 8.9,
          final: 9.06,
        },
        quimestre2: {
          parcial1: 9.1,
          parcial2: 9.3,
          examen: 9.0,
          final: 9.16,
        },
        promedioFinal: 9.11,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '8D-039',
      name: 'Diego Esteban Lema',
      grades: {
        quimestre1: {
          parcial1: 8.5,
          parcial2: 8.3,
          examen: 8.4,
          final: 8.42,
        },
        quimestre2: {
          parcial1: 8.6,
          parcial2: 8.8,
          examen: 8.5,
          final: 8.66,
        },
        promedioFinal: 8.54,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '8D-040',
      name: 'Carolina Belén Rojas',
      grades: {
        quimestre1: {
          parcial1: 6.7,
          parcial2: 6.9,
          examen: 6.5,
          final: 6.74,
        },
        quimestre2: {
          parcial1: 7.0,
          parcial2: 6.8,
          examen: 7.1,
          final: 6.94,
        },
        promedioFinal: 6.84,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

  ],   
   
  
    '9no EGB - Paralelo A': [
    {
      id: '9A-001',
      name: 'Ariel Santillán Vega',
      grades: {
        quimestre1: {
          parcial1: 8.8,
          parcial2: 9.0,
          examen: 8.5,
          final: 8.82,
        },
        quimestre2: {
          parcial1: 9.1,
          parcial2: 8.7,
          examen: 9.0,
          final: 8.88,
        },
        promedioFinal: 8.85,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '9A-002',
      name: 'Camila Esperanza Ríos',
      grades: {
        quimestre1: {
          parcial1: 9.2,
          parcial2: 9.0,
          examen: 9.1,
          final: 9.08,
        },
        quimestre2: {
          parcial1: 9.3,
          parcial2: 9.0,
          examen: 9.2,
          final: 9.12,
        },
        promedioFinal: 9.10,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '9A-003',
      name: 'Dylan Javier Mendieta',
      grades: {
        quimestre1: {
          parcial1: 7.0,
          parcial2: 7.2,
          examen: 6.8,
          final: 7.08,
        },
        quimestre2: {
          parcial1: 7.4,
          parcial2: 7.0,
          examen: 7.2,
          final: 7.20,
        },
        promedioFinal: 7.14,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '9A-004',
      name: 'Valentina Sofía Cedeño',
      grades: {
        quimestre1: {
          parcial1: 8.4,
          parcial2: 8.7,
          examen: 8.5,
          final: 8.66,
        },
        quimestre2: {
          parcial1: 8.8,
          parcial2: 8.6,
          examen: 8.9,
          final: 8.74,
        },
        promedioFinal: 8.70,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '9A-005',
      name: 'Mateo Alejandro Ponce',
      grades: {
        quimestre1: {
          parcial1: 7.8,
          parcial2: 8.0,
          examen: 7.5,
          final: 7.82,
        },
        quimestre2: {
          parcial1: 8.1,
          parcial2: 7.9,
          examen: 8.0,
          final: 8.00,
        },
        promedioFinal: 7.91,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '9A-006',
      name: 'Sofía Emilia Andrade',
      grades: {
        quimestre1: {
          parcial1: 9.0,
          parcial2: 8.8,
          examen: 9.2,
          final: 8.98,
        },
        quimestre2: {
          parcial1: 9.1,
          parcial2: 9.3,
          examen: 9.0,
          final: 9.18,
        },
        promedioFinal: 9.08,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '9A-007',
      name: 'Sebastián Andrés Mera',
      grades: {
        quimestre1: {
          parcial1: 6.8,
          parcial2: 7.1,
          examen: 6.5,
          final: 6.94,
        },
        quimestre2: {
          parcial1: 7.0,
          parcial2: 7.3,
          examen: 6.9,
          final: 7.12,
        },
        promedioFinal: 7.03,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '9A-008',
      name: 'Isabella Nicole Ruiz',
      grades: {
        quimestre1: {
          parcial1: 8.9,
          parcial2: 9.1,
          examen: 8.8,
          final: 8.98,
        },
        quimestre2: {
          parcial1: 9.2,
          parcial2: 9.0,
          examen: 9.1,
          final: 9.08,
        },
        promedioFinal: 9.03,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '9A-009',
      name: 'Nicolás Javier León',
      grades: {
        quimestre1: {
          parcial1: 7.5,
          parcial2: 7.8,
          examen: 7.2,
          final: 7.55,
        },
        quimestre2: {
          parcial1: 7.9,
          parcial2: 8.0,
          examen: 7.6,
          final: 7.88,
        },
        promedioFinal: 7.72,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '9A-010',
      name: 'María José Zambrano',
      grades: {
        quimestre1: {
          parcial1: 9.4,
          parcial2: 9.2,
          examen: 9.5,
          final: 9.34,
        },
        quimestre2: {
          parcial1: 9.6,
          parcial2: 9.3,
          examen: 9.4,
          final: 9.44,
        },
        promedioFinal: 9.39,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

        {
      id: '9A-011',
      name: 'Juan David Herrera',
      grades: {
        quimestre1: {
          parcial1: 8.2,
          parcial2: 8.4,
          examen: 8.0,
          final: 8.24,
        },
        quimestre2: {
          parcial1: 8.5,
          parcial2: 8.3,
          examen: 8.6,
          final: 8.44,
        },
        promedioFinal: 8.34,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '9A-012',
      name: 'Ana Paula Guerrero',
      grades: {
        quimestre1: {
          parcial1: 7.6,
          parcial2: 7.9,
          examen: 7.5,
          final: 7.70,
        },
        quimestre2: {
          parcial1: 7.8,
          parcial2: 8.1,
          examen: 7.9,
          final: 7.94,
        },
        promedioFinal: 7.82,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '9A-013',
      name: 'Martín Alejandro Vera',
      grades: {
        quimestre1: {
          parcial1: 9.1,
          parcial2: 8.9,
          examen: 9.0,
          final: 9.00,
        },
        quimestre2: {
          parcial1: 9.2,
          parcial2: 9.1,
          examen: 9.3,
          final: 9.18,
        },
        promedioFinal: 9.09,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '9A-014',
      name: 'Gabriela Fernanda Cárdenas',
      grades: {
        quimestre1: {
          parcial1: 8.0,
          parcial2: 8.2,
          examen: 7.8,
          final: 8.04,
        },
        quimestre2: {
          parcial1: 8.3,
          parcial2: 8.0,
          examen: 8.1,
          final: 8.14,
        },
        promedioFinal: 8.09,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '9A-015',
      name: 'Luis Fernando Molina',
      grades: {
        quimestre1: {
          parcial1: 6.9,
          parcial2: 7.2,
          examen: 7.0,
          final: 7.04,
        },
        quimestre2: {
          parcial1: 7.3,
          parcial2: 7.1,
          examen: 7.2,
          final: 7.20,
        },
        promedioFinal: 7.12,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '9A-016',
      name: 'Daniela Alejandra Torres',
      grades: {
        quimestre1: {
          parcial1: 8.7,
          parcial2: 8.5,
          examen: 8.9,
          final: 8.66,
        },
        quimestre2: {
          parcial1: 8.9,
          parcial2: 8.8,
          examen: 8.7,
          final: 8.82,
        },
        promedioFinal: 8.74,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '9A-017',
      name: 'Andrés Sebastián Vaca',
      grades: {
        quimestre1: {
          parcial1: 7.2,
          parcial2: 7.5,
          examen: 7.0,
          final: 7.28,
        },
        quimestre2: {
          parcial1: 7.6,
          parcial2: 7.4,
          examen: 7.8,
          final: 7.56,
        },
        promedioFinal: 7.42,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '9A-018',
      name: 'Renata Isabel Paredes',
      grades: {
        quimestre1: {
          parcial1: 9.5,
          parcial2: 9.3,
          examen: 9.6,
          final: 9.44,
        },
        quimestre2: {
          parcial1: 9.4,
          parcial2: 9.6,
          examen: 9.5,
          final: 9.50,
        },
        promedioFinal: 9.47,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '9A-019',
      name: 'Cristóbal Nicolás Salazar',
      grades: {
        quimestre1: {
          parcial1: 8.1,
          parcial2: 8.3,
          examen: 8.0,
          final: 8.16,
        },
        quimestre2: {
          parcial1: 8.2,
          parcial2: 8.4,
          examen: 8.3,
          final: 8.30,
        },
        promedioFinal: 8.23,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '9A-020',
      name: 'Alejandra Nicole Méndez',
      grades: {
        quimestre1: {
          parcial1: 7.7,
          parcial2: 7.9,
          examen: 7.6,
          final: 7.76,
        },
        quimestre2: {
          parcial1: 8.0,
          parcial2: 7.8,
          examen: 8.1,
          final: 7.94,
        },
        promedioFinal: 7.85,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '9A-021',
      name: 'José Miguel Espinoza',
      grades: {
        quimestre1: {
          parcial1: 8.6,
          parcial2: 8.8,
          examen: 8.4,
          final: 8.64,
        },
        quimestre2: {
          parcial1: 8.9,
          parcial2: 8.7,
          examen: 8.8,
          final: 8.80,
        },
        promedioFinal: 8.72,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

        {
      id: '9A-022',
      name: 'Paula Andrea Castillo',
      grades: {
        quimestre1: {
          parcial1: 8.3,
          parcial2: 8.1,
          examen: 8.2,
          final: 8.20,
        },
        quimestre2: {
          parcial1: 8.5,
          parcial2: 8.4,
          examen: 8.6,
          final: 8.48,
        },
        promedioFinal: 8.34,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '9A-023',
      name: 'Jorge Luis Acosta',
      grades: {
        quimestre1: {
          parcial1: 7.4,
          parcial2: 7.6,
          examen: 7.2,
          final: 7.44,
        },
        quimestre2: {
          parcial1: 7.7,
          parcial2: 7.5,
          examen: 7.6,
          final: 7.60,
        },
        promedioFinal: 7.52,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '9A-024',
      name: 'Micaela Fernanda Ortiz',
      grades: {
        quimestre1: {
          parcial1: 9.0,
          parcial2: 9.2,
          examen: 8.9,
          final: 9.06,
        },
        quimestre2: {
          parcial1: 9.1,
          parcial2: 9.3,
          examen: 9.0,
          final: 9.16,
        },
        promedioFinal: 9.11,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '9A-025',
      name: 'Diego Esteban Lema',
      grades: {
        quimestre1: {
          parcial1: 8.5,
          parcial2: 8.3,
          examen: 8.4,
          final: 8.42,
        },
        quimestre2: {
          parcial1: 8.6,
          parcial2: 8.8,
          examen: 8.5,
          final: 8.66,
        },
        promedioFinal: 8.54,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '9A-026',
      name: 'Carolina Belén Rojas',
      grades: {
        quimestre1: {
          parcial1: 6.7,
          parcial2: 6.9,
          examen: 6.5,
          final: 6.74,
        },
        quimestre2: {
          parcial1: 7.0,
          parcial2: 6.8,
          examen: 7.1,
          final: 6.94,
        },
        promedioFinal: 6.84,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

        {
      id: '9A-027',
      name: 'Fernando Javier Rosero',
      grades: {
        quimestre1: {
          parcial1: 8.7,
          parcial2: 8.9,
          examen: 8.6,
          final: 8.76,
        },
        quimestre2: {
          parcial1: 8.8,
          parcial2: 8.7,
          examen: 8.9,
          final: 8.78,
        },
        promedioFinal: 8.77,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '9A-028',
      name: 'Luciana Sofía Paredes',
      grades: {
        quimestre1: {
          parcial1: 9.3,
          parcial2: 9.1,
          examen: 9.2,
          final: 9.20,
        },
        quimestre2: {
          parcial1: 9.4,
          parcial2: 9.2,
          examen: 9.3,
          final: 9.30,
        },
        promedioFinal: 9.25,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '9A-029',
      name: 'Ricardo Andrés Yánez',
      grades: {
        quimestre1: {
          parcial1: 7.9,
          parcial2: 8.1,
          examen: 7.8,
          final: 8.00,
        },
        quimestre2: {
          parcial1: 8.2,
          parcial2: 8.0,
          examen: 8.1,
          final: 8.08,
        },
        promedioFinal: 8.04,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '9A-030',
      name: 'Natalia Elizabeth Viteri',
      grades: {
        quimestre1: {
          parcial1: 8.8,
          parcial2: 8.6,
          examen: 8.7,
          final: 8.70,
        },
        quimestre2: {
          parcial1: 8.9,
          parcial2: 9.0,
          examen: 8.8,
          final: 8.92,
        },
        promedioFinal: 8.81,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '9A-031',
      name: 'Emmanuel David Cárdenas',
      grades: {
        quimestre1: {
          parcial1: 6.8,
          parcial2: 7.0,
          examen: 6.7,
          final: 6.86,
        },
        quimestre2: {
          parcial1: 7.2,
          parcial2: 7.0,
          examen: 7.1,
          final: 7.10,
        },
        promedioFinal: 6.98,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '9A-032',
      name: 'Victoria Alejandra Núñez',
      grades: {
        quimestre1: {
          parcial1: 9.6,
          parcial2: 9.4,
          examen: 9.5,
          final: 9.50,
        },
        quimestre2: {
          parcial1: 9.7,
          parcial2: 9.5,
          examen: 9.6,
          final: 9.60,
        },
        promedioFinal: 9.55,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

        {
      id: '9A-033',
      name: 'Mateo Sebastián Hidalgo',
      grades: {
        quimestre1: {
          parcial1: 8.1,
          parcial2: 8.4,
          examen: 8.2,
          final: 8.24,
        },
        quimestre2: {
          parcial1: 8.5,
          parcial2: 8.3,
          examen: 8.4,
          final: 8.40,
        },
        promedioFinal: 8.32,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '9A-034',
      name: 'Daniela Sofía Cabrera',
      grades: {
        quimestre1: {
          parcial1: 7.3,
          parcial2: 7.5,
          examen: 7.2,
          final: 7.36,
        },
        quimestre2: {
          parcial1: 7.6,
          parcial2: 7.8,
          examen: 7.5,
          final: 7.66,
        },
        promedioFinal: 7.51,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '9A-035',
      name: 'Alejandro José Villacís',
      grades: {
        quimestre1: {
          parcial1: 8.9,
          parcial2: 9.0,
          examen: 8.8,
          final: 8.92,
        },
        quimestre2: {
          parcial1: 9.0,
          parcial2: 8.8,
          examen: 9.1,
          final: 8.94,
        },
        promedioFinal: 8.93,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '9A-036',
      name: 'Emilia Fernanda Ponce',
      grades: {
        quimestre1: {
          parcial1: 7.7,
          parcial2: 7.9,
          examen: 7.6,
          final: 7.76,
        },
        quimestre2: {
          parcial1: 8.0,
          parcial2: 7.8,
          examen: 7.9,
          final: 7.90,
        },
        promedioFinal: 7.83,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '9A-037',
      name: 'Gabriel Andrés Salinas',
      grades: {
        quimestre1: {
          parcial1: 8.4,
          parcial2: 8.2,
          examen: 8.3,
          final: 8.30,
        },
        quimestre2: {
          parcial1: 8.6,
          parcial2: 8.5,
          examen: 8.4,
          final: 8.52,
        },
        promedioFinal: 8.41,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '9A-038',
      name: 'Isabel Cristina Mora',
      grades: {
        quimestre1: {
          parcial1: 9.1,
          parcial2: 9.3,
          examen: 9.0,
          final: 9.16,
        },
        quimestre2: {
          parcial1: 9.2,
          parcial2: 9.4,
          examen: 9.3,
          final: 9.30,
        },
        promedioFinal: 9.23,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '9A-039',
      name: 'Kevin Alexander Guamán',
      grades: {
        quimestre1: {
          parcial1: 6.5,
          parcial2: 6.8,
          examen: 6.4,
          final: 6.60,
        },
        quimestre2: {
          parcial1: 6.9,
          parcial2: 6.7,
          examen: 6.8,
          final: 6.80,
        },
        promedioFinal: 6.70,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '9A-040',
      name: 'Mónica Valentina Cobo',
      grades: {
        quimestre1: {
          parcial1: 8.6,
          parcial2: 8.8,
          examen: 8.7,
          final: 8.70,
        },
        quimestre2: {
          parcial1: 8.9,
          parcial2: 8.7,
          examen: 8.8,
          final: 8.80,
        },
        promedioFinal: 8.75,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },
  ],

    '9no EGB - Paralelo B': [
    {
      id: '9B-001',
      name: 'Bruno Alejandro Díaz',
      grades: {
        quimestre1: {
          parcial1: 8.1,
          parcial2: 8.3,
          examen: 8.0,
          final: 8.18,
        },
        quimestre2: {
          parcial1: 8.4,
          parcial2: 8.2,
          examen: 8.3,
          final: 8.28,
        },
        promedioFinal: 8.23,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '9B-002',
      name: 'Elena Sofía Cisneros',
      grades: {
        quimestre1: {
          parcial1: 6.5,
          parcial2: 6.8,
          examen: 6.4,
          final: 6.62,
        },
        quimestre2: {
          parcial1: 6.9,
          parcial2: 6.7,
          examen: 6.8,
          final: 6.80,
        },
        promedioFinal: 6.71,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '9B-003',
      name: 'Ignacio Javier Paredes',
      grades: {
        quimestre1: {
          parcial1: 9.4,
          parcial2: 9.2,
          examen: 9.3,
          final: 9.28,
        },
        quimestre2: {
          parcial1: 9.5,
          parcial2: 9.3,
          examen: 9.4,
          final: 9.40,
        },
        promedioFinal: 9.34,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '9B-004',
      name: 'Mariana Belén Tapia',
      grades: {
        quimestre1: {
          parcial1: 8.7,
          parcial2: 8.5,
          examen: 8.6,
          final: 8.60,
        },
        quimestre2: {
          parcial1: 8.8,
          parcial2: 8.6,
          examen: 8.7,
          final: 8.68,
        },
        promedioFinal: 8.64,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '9B-005',
      name: 'Tomás Alejandro Lara',
      grades: {
        quimestre1: {
          parcial1: 7.6,
          parcial2: 7.8,
          examen: 7.5,
          final: 7.70,
        },
        quimestre2: {
          parcial1: 7.9,
          parcial2: 8.0,
          examen: 7.7,
          final: 7.88,
        },
        promedioFinal: 7.79,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '9B-006',
      name: 'Paula Andrea Villamar',
      grades: {
        quimestre1: {
          parcial1: 9.0,
          parcial2: 9.2,
          examen: 9.1,
          final: 9.12,
        },
        quimestre2: {
          parcial1: 9.1,
          parcial2: 9.3,
          examen: 9.2,
          final: 9.24,
        },
        promedioFinal: 9.18,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '9B-007',
      name: 'Samuel Esteban Ortiz',
      grades: {
        quimestre1: {
          parcial1: 7.1,
          parcial2: 7.3,
          examen: 7.0,
          final: 7.20,
        },
        quimestre2: {
          parcial1: 7.5,
          parcial2: 7.2,
          examen: 7.4,
          final: 7.36,
        },
        promedioFinal: 7.28,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '9B-008',
      name: 'Renata Nicole Flores',
      grades: {
        quimestre1: {
          parcial1: 8.8,
          parcial2: 8.9,
          examen: 8.7,
          final: 8.82,
        },
        quimestre2: {
          parcial1: 9.0,
          parcial2: 8.8,
          examen: 8.9,
          final: 8.90,
        },
        promedioFinal: 8.86,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '9B-009',
      name: 'David Andrés Cárdenas',
      grades: {
        quimestre1: {
          parcial1: 8.0,
          parcial2: 7.8,
          examen: 7.9,
          final: 7.90,
        },
        quimestre2: {
          parcial1: 8.2,
          parcial2: 8.0,
          examen: 8.1,
          final: 8.10,
        },
        promedioFinal: 8.00,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '9B-010',
      name: 'Valeria Isabel Molina',
      grades: {
        quimestre1: {
          parcial1: 9.3,
          parcial2: 9.1,
          examen: 9.2,
          final: 9.18,
        },
        quimestre2: {
          parcial1: 9.4,
          parcial2: 9.2,
          examen: 9.3,
          final: 9.30,
        },
        promedioFinal: 9.24,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

        {
      id: '9B-011',
      name: 'Joaquín Andrés Salazar',
      grades: {
        quimestre1: {
          parcial1: 8.2,
          parcial2: 8.4,
          examen: 8.0,
          final: 8.24,
        },
        quimestre2: {
          parcial1: 8.5,
          parcial2: 8.3,
          examen: 8.4,
          final: 8.42,
        },
        promedioFinal: 8.33,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '9B-012',
      name: 'Isabella Doménica Paredes',
      grades: {
        quimestre1: {
          parcial1: 9.1,
          parcial2: 9.3,
          examen: 9.0,
          final: 9.18,
        },
        quimestre2: {
          parcial1: 9.2,
          parcial2: 9.4,
          examen: 9.3,
          final: 9.32,
        },
        promedioFinal: 9.25,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '9B-013',
      name: 'Andrés Felipe Mora',
      grades: {
        quimestre1: {
          parcial1: 7.3,
          parcial2: 7.5,
          examen: 7.1,
          final: 7.36,
        },
        quimestre2: {
          parcial1: 7.6,
          parcial2: 7.4,
          examen: 7.5,
          final: 7.50,
        },
        promedioFinal: 7.43,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '9B-014',
      name: 'Gabriela Fernanda León',
      grades: {
        quimestre1: {
          parcial1: 8.6,
          parcial2: 8.8,
          examen: 8.5,
          final: 8.68,
        },
        quimestre2: {
          parcial1: 8.9,
          parcial2: 8.7,
          examen: 8.8,
          final: 8.80,
        },
        promedioFinal: 8.74,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

     {
      id: '9B-015',
      name: 'Ariel Santillán Vega',
      grades: {
        quimestre1: {
          parcial1: 8.8,
          parcial2: 9.0,
          examen: 8.5,
          final: 8.82,
        },
        quimestre2: {
          parcial1: 9.1,
          parcial2: 8.7,
          examen: 9.0,
          final: 8.88,
        },
        promedioFinal: 8.85,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '9B-016',
      name: 'Camila Esperanza Ríos',
      grades: {
        quimestre1: {
          parcial1: 9.2,
          parcial2: 9.0,
          examen: 9.1,
          final: 9.08,
        },
        quimestre2: {
          parcial1: 9.3,
          parcial2: 9.0,
          examen: 9.2,
          final: 9.12,
        },
        promedioFinal: 9.10,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '9B-017',
      name: 'Dylan Javier Mendieta',
      grades: {
        quimestre1: {
          parcial1: 7.0,
          parcial2: 7.2,
          examen: 6.8,
          final: 7.08,
        },
        quimestre2: {
          parcial1: 7.4,
          parcial2: 7.0,
          examen: 7.2,
          final: 7.20,
        },
        promedioFinal: 7.14,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '9B-018',
      name: 'Valentina Sofía Cedeño',
      grades: {
        quimestre1: {
          parcial1: 8.4,
          parcial2: 8.7,
          examen: 8.5,
          final: 8.66,
        },
        quimestre2: {
          parcial1: 8.8,
          parcial2: 8.6,
          examen: 8.9,
          final: 8.74,
        },
        promedioFinal: 8.70,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '9B-019',
      name: 'Mateo Alejandro Ponce',
      grades: {
        quimestre1: {
          parcial1: 7.8,
          parcial2: 8.0,
          examen: 7.5,
          final: 7.82,
        },
        quimestre2: {
          parcial1: 8.1,
          parcial2: 7.9,
          examen: 8.0,
          final: 8.00,
        },
        promedioFinal: 7.91,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '9B-020',
      name: 'Sofía Emilia Andrade',
      grades: {
        quimestre1: {
          parcial1: 9.0,
          parcial2: 8.8,
          examen: 9.2,
          final: 8.98,
        },
        quimestre2: {
          parcial1: 9.1,
          parcial2: 9.3,
          examen: 9.0,
          final: 9.18,
        },
        promedioFinal: 9.08,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '9B-021',
      name: 'Sebastián Andrés Mera',
      grades: {
        quimestre1: {
          parcial1: 6.8,
          parcial2: 7.1,
          examen: 6.5,
          final: 6.94,
        },
        quimestre2: {
          parcial1: 7.0,
          parcial2: 7.3,
          examen: 6.9,
          final: 7.12,
        },
        promedioFinal: 7.03,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '9B-022',
      name: 'Isabella Nicole Ruiz',
      grades: {
        quimestre1: {
          parcial1: 8.9,
          parcial2: 9.1,
          examen: 8.8,
          final: 8.98,
        },
        quimestre2: {
          parcial1: 9.2,
          parcial2: 9.0,
          examen: 9.1,
          final: 9.08,
        },
        promedioFinal: 9.03,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '9B-023',
      name: 'Nicolás Javier León',
      grades: {
        quimestre1: {
          parcial1: 7.5,
          parcial2: 7.8,
          examen: 7.2,
          final: 7.55,
        },
        quimestre2: {
          parcial1: 7.9,
          parcial2: 8.0,
          examen: 7.6,
          final: 7.88,
        },
        promedioFinal: 7.72,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '9B-024',
      name: 'María José Zambrano',
      grades: {
        quimestre1: {
          parcial1: 9.4,
          parcial2: 9.2,
          examen: 9.5,
          final: 9.34,
        },
        quimestre2: {
          parcial1: 9.6,
          parcial2: 9.3,
          examen: 9.4,
          final: 9.44,
        },
        promedioFinal: 9.39,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

        {
      id: '9B-025',
      name: 'Juan David Herrera',
      grades: {
        quimestre1: {
          parcial1: 8.2,
          parcial2: 8.4,
          examen: 8.0,
          final: 8.24,
        },
        quimestre2: {
          parcial1: 8.5,
          parcial2: 8.3,
          examen: 8.6,
          final: 8.44,
        },
        promedioFinal: 8.34,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '9B-026',
      name: 'Ana Paula Guerrero',
      grades: {
        quimestre1: {
          parcial1: 7.6,
          parcial2: 7.9,
          examen: 7.5,
          final: 7.70,
        },
        quimestre2: {
          parcial1: 7.8,
          parcial2: 8.1,
          examen: 7.9,
          final: 7.94,
        },
        promedioFinal: 7.82,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '9B-027',
      name: 'Martín Alejandro Vera',
      grades: {
        quimestre1: {
          parcial1: 9.1,
          parcial2: 8.9,
          examen: 9.0,
          final: 9.00,
        },
        quimestre2: {
          parcial1: 9.2,
          parcial2: 9.1,
          examen: 9.3,
          final: 9.18,
        },
        promedioFinal: 9.09,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '9B-028',
      name: 'Gabriela Fernanda Cárdenas',
      grades: {
        quimestre1: {
          parcial1: 8.0,
          parcial2: 8.2,
          examen: 7.8,
          final: 8.04,
        },
        quimestre2: {
          parcial1: 8.3,
          parcial2: 8.0,
          examen: 8.1,
          final: 8.14,
        },
        promedioFinal: 8.09,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '9B-029',
      name: 'Luis Fernando Molina',
      grades: {
        quimestre1: {
          parcial1: 6.9,
          parcial2: 7.2,
          examen: 7.0,
          final: 7.04,
        },
        quimestre2: {
          parcial1: 7.3,
          parcial2: 7.1,
          examen: 7.2,
          final: 7.20,
        },
        promedioFinal: 7.12,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '9B-030',
      name: 'Daniela Alejandra Torres',
      grades: {
        quimestre1: {
          parcial1: 8.7,
          parcial2: 8.5,
          examen: 8.9,
          final: 8.66,
        },
        quimestre2: {
          parcial1: 8.9,
          parcial2: 8.8,
          examen: 8.7,
          final: 8.82,
        },
        promedioFinal: 8.74,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '9B-031',
      name: 'Andrés Sebastián Vaca',
      grades: {
        quimestre1: {
          parcial1: 7.2,
          parcial2: 7.5,
          examen: 7.0,
          final: 7.28,
        },
        quimestre2: {
          parcial1: 7.6,
          parcial2: 7.4,
          examen: 7.8,
          final: 7.56,
        },
        promedioFinal: 7.42,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '9B-032',
      name: 'Renata Isabel Paredes',
      grades: {
        quimestre1: {
          parcial1: 9.5,
          parcial2: 9.3,
          examen: 9.6,
          final: 9.44,
        },
        quimestre2: {
          parcial1: 9.4,
          parcial2: 9.6,
          examen: 9.5,
          final: 9.50,
        },
        promedioFinal: 9.47,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '9B-033',
      name: 'Cristóbal Nicolás Salazar',
      grades: {
        quimestre1: {
          parcial1: 8.1,
          parcial2: 8.3,
          examen: 8.0,
          final: 8.16,
        },
        quimestre2: {
          parcial1: 8.2,
          parcial2: 8.4,
          examen: 8.3,
          final: 8.30,
        },
        promedioFinal: 8.23,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '9B-034',
      name: 'Alejandra Nicole Méndez',
      grades: {
        quimestre1: {
          parcial1: 7.7,
          parcial2: 7.9,
          examen: 7.6,
          final: 7.76,
        },
        quimestre2: {
          parcial1: 8.0,
          parcial2: 7.8,
          examen: 8.1,
          final: 7.94,
        },
        promedioFinal: 7.85,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '9B-035',
      name: 'José Miguel Espinoza',
      grades: {
        quimestre1: {
          parcial1: 8.6,
          parcial2: 8.8,
          examen: 8.4,
          final: 8.64,
        },
        quimestre2: {
          parcial1: 8.9,
          parcial2: 8.7,
          examen: 8.8,
          final: 8.80,
        },
        promedioFinal: 8.72,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

        {
      id: '9B-036',
      name: 'Paula Andrea Castillo',
      grades: {
        quimestre1: {
          parcial1: 8.3,
          parcial2: 8.1,
          examen: 8.2,
          final: 8.20,
        },
        quimestre2: {
          parcial1: 8.5,
          parcial2: 8.4,
          examen: 8.6,
          final: 8.48,
        },
        promedioFinal: 8.34,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '9B-037',
      name: 'Jorge Luis Acosta',
      grades: {
        quimestre1: {
          parcial1: 7.4,
          parcial2: 7.6,
          examen: 7.2,
          final: 7.44,
        },
        quimestre2: {
          parcial1: 7.7,
          parcial2: 7.5,
          examen: 7.6,
          final: 7.60,
        },
        promedioFinal: 7.52,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '9B-038',
      name: 'Micaela Fernanda Ortiz',
      grades: {
        quimestre1: {
          parcial1: 9.0,
          parcial2: 9.2,
          examen: 8.9,
          final: 9.06,
        },
        quimestre2: {
          parcial1: 9.1,
          parcial2: 9.3,
          examen: 9.0,
          final: 9.16,
        },
        promedioFinal: 9.11,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '9B-039',
      name: 'Diego Esteban Lema',
      grades: {
        quimestre1: {
          parcial1: 8.5,
          parcial2: 8.3,
          examen: 8.4,
          final: 8.42,
        },
        quimestre2: {
          parcial1: 8.6,
          parcial2: 8.8,
          examen: 8.5,
          final: 8.66,
        },
        promedioFinal: 8.54,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '9B-040',
      name: 'Carolina Belén Rojas',
      grades: {
        quimestre1: {
          parcial1: 6.7,
          parcial2: 6.9,
          examen: 6.5,
          final: 6.74,
        },
        quimestre2: {
          parcial1: 7.0,
          parcial2: 6.8,
          examen: 7.1,
          final: 6.94,
        },
        promedioFinal: 6.84,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

  ], 
    '9no EGB - Paralelo C': [
    {
      id: '9C-001',
      name: 'Ariel Santillán Vega',
      grades: {
        quimestre1: {
          parcial1: 8.8,
          parcial2: 9.0,
          examen: 8.5,
          final: 8.82,
        },
        quimestre2: {
          parcial1: 9.1,
          parcial2: 8.7,
          examen: 9.0,
          final: 8.88,
        },
        promedioFinal: 8.85,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '9C-002',
      name: 'Camila Esperanza Ríos',
      grades: {
        quimestre1: {
          parcial1: 9.2,
          parcial2: 9.0,
          examen: 9.1,
          final: 9.08,
        },
        quimestre2: {
          parcial1: 9.3,
          parcial2: 9.0,
          examen: 9.2,
          final: 9.12,
        },
        promedioFinal: 9.10,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '9C-003',
      name: 'Dylan Javier Mendieta',
      grades: {
        quimestre1: {
          parcial1: 7.0,
          parcial2: 7.2,
          examen: 6.8,
          final: 7.08,
        },
        quimestre2: {
          parcial1: 7.4,
          parcial2: 7.0,
          examen: 7.2,
          final: 7.20,
        },
        promedioFinal: 7.14,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '9C-004',
      name: 'Valentina Sofía Cedeño',
      grades: {
        quimestre1: {
          parcial1: 8.4,
          parcial2: 8.7,
          examen: 8.5,
          final: 8.66,
        },
        quimestre2: {
          parcial1: 8.8,
          parcial2: 8.6,
          examen: 8.9,
          final: 8.74,
        },
        promedioFinal: 8.70,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '9C-005',
      name: 'Mateo Alejandro Ponce',
      grades: {
        quimestre1: {
          parcial1: 7.8,
          parcial2: 8.0,
          examen: 7.5,
          final: 7.82,
        },
        quimestre2: {
          parcial1: 8.1,
          parcial2: 7.9,
          examen: 8.0,
          final: 8.00,
        },
        promedioFinal: 7.91,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '9C-006',
      name: 'Sofía Emilia Andrade',
      grades: {
        quimestre1: {
          parcial1: 9.0,
          parcial2: 8.8,
          examen: 9.2,
          final: 8.98,
        },
        quimestre2: {
          parcial1: 9.1,
          parcial2: 9.3,
          examen: 9.0,
          final: 9.18,
        },
        promedioFinal: 9.08,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '9C-007',
      name: 'Sebastián Andrés Mera',
      grades: {
        quimestre1: {
          parcial1: 6.8,
          parcial2: 7.1,
          examen: 6.5,
          final: 6.94,
        },
        quimestre2: {
          parcial1: 7.0,
          parcial2: 7.3,
          examen: 6.9,
          final: 7.12,
        },
        promedioFinal: 7.03,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '9C-008',
      name: 'Isabella Nicole Ruiz',
      grades: {
        quimestre1: {
          parcial1: 8.9,
          parcial2: 9.1,
          examen: 8.8,
          final: 8.98,
        },
        quimestre2: {
          parcial1: 9.2,
          parcial2: 9.0,
          examen: 9.1,
          final: 9.08,
        },
        promedioFinal: 9.03,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '9C-009',
      name: 'Nicolás Javier León',
      grades: {
        quimestre1: {
          parcial1: 7.5,
          parcial2: 7.8,
          examen: 7.2,
          final: 7.55,
        },
        quimestre2: {
          parcial1: 7.9,
          parcial2: 8.0,
          examen: 7.6,
          final: 7.88,
        },
        promedioFinal: 7.72,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '9C-010',
      name: 'María José Zambrano',
      grades: {
        quimestre1: {
          parcial1: 9.4,
          parcial2: 9.2,
          examen: 9.5,
          final: 9.34,
        },
        quimestre2: {
          parcial1: 9.6,
          parcial2: 9.3,
          examen: 9.4,
          final: 9.44,
        },
        promedioFinal: 9.39,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

        {
      id: '9C-011',
      name: 'Juan David Herrera',
      grades: {
        quimestre1: {
          parcial1: 8.2,
          parcial2: 8.4,
          examen: 8.0,
          final: 8.24,
        },
        quimestre2: {
          parcial1: 8.5,
          parcial2: 8.3,
          examen: 8.6,
          final: 8.44,
        },
        promedioFinal: 8.34,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '9C-012',
      name: 'Ana Paula Guerrero',
      grades: {
        quimestre1: {
          parcial1: 7.6,
          parcial2: 7.9,
          examen: 7.5,
          final: 7.70,
        },
        quimestre2: {
          parcial1: 7.8,
          parcial2: 8.1,
          examen: 7.9,
          final: 7.94,
        },
        promedioFinal: 7.82,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '9C-013',
      name: 'Martín Alejandro Vera',
      grades: {
        quimestre1: {
          parcial1: 9.1,
          parcial2: 8.9,
          examen: 9.0,
          final: 9.00,
        },
        quimestre2: {
          parcial1: 9.2,
          parcial2: 9.1,
          examen: 9.3,
          final: 9.18,
        },
        promedioFinal: 9.09,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '9C-014',
      name: 'Gabriela Fernanda Cárdenas',
      grades: {
        quimestre1: {
          parcial1: 8.0,
          parcial2: 8.2,
          examen: 7.8,
          final: 8.04,
        },
        quimestre2: {
          parcial1: 8.3,
          parcial2: 8.0,
          examen: 8.1,
          final: 8.14,
        },
        promedioFinal: 8.09,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '9C-015',
      name: 'Luis Fernando Molina',
      grades: {
        quimestre1: {
          parcial1: 6.9,
          parcial2: 7.2,
          examen: 7.0,
          final: 7.04,
        },
        quimestre2: {
          parcial1: 7.3,
          parcial2: 7.1,
          examen: 7.2,
          final: 7.20,
        },
        promedioFinal: 7.12,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '9C-016',
      name: 'Daniela Alejandra Torres',
      grades: {
        quimestre1: {
          parcial1: 8.7,
          parcial2: 8.5,
          examen: 8.9,
          final: 8.66,
        },
        quimestre2: {
          parcial1: 8.9,
          parcial2: 8.8,
          examen: 8.7,
          final: 8.82,
        },
        promedioFinal: 8.74,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '9C-017',
      name: 'Andrés Sebastián Vaca',
      grades: {
        quimestre1: {
          parcial1: 7.2,
          parcial2: 7.5,
          examen: 7.0,
          final: 7.28,
        },
        quimestre2: {
          parcial1: 7.6,
          parcial2: 7.4,
          examen: 7.8,
          final: 7.56,
        },
        promedioFinal: 7.42,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '9C-018',
      name: 'Renata Isabel Paredes',
      grades: {
        quimestre1: {
          parcial1: 9.5,
          parcial2: 9.3,
          examen: 9.6,
          final: 9.44,
        },
        quimestre2: {
          parcial1: 9.4,
          parcial2: 9.6,
          examen: 9.5,
          final: 9.50,
        },
        promedioFinal: 9.47,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '9C-019',
      name: 'Cristóbal Nicolás Salazar',
      grades: {
        quimestre1: {
          parcial1: 8.1,
          parcial2: 8.3,
          examen: 8.0,
          final: 8.16,
        },
        quimestre2: {
          parcial1: 8.2,
          parcial2: 8.4,
          examen: 8.3,
          final: 8.30,
        },
        promedioFinal: 8.23,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '9C-020',
      name: 'Alejandra Nicole Méndez',
      grades: {
        quimestre1: {
          parcial1: 7.7,
          parcial2: 7.9,
          examen: 7.6,
          final: 7.76,
        },
        quimestre2: {
          parcial1: 8.0,
          parcial2: 7.8,
          examen: 8.1,
          final: 7.94,
        },
        promedioFinal: 7.85,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '9C-021',
      name: 'José Miguel Espinoza',
      grades: {
        quimestre1: {
          parcial1: 8.6,
          parcial2: 8.8,
          examen: 8.4,
          final: 8.64,
        },
        quimestre2: {
          parcial1: 8.9,
          parcial2: 8.7,
          examen: 8.8,
          final: 8.80,
        },
        promedioFinal: 8.72,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

        {
      id: '9C-022',
      name: 'Paula Andrea Castillo',
      grades: {
        quimestre1: {
          parcial1: 8.3,
          parcial2: 8.1,
          examen: 8.2,
          final: 8.20,
        },
        quimestre2: {
          parcial1: 8.5,
          parcial2: 8.4,
          examen: 8.6,
          final: 8.48,
        },
        promedioFinal: 8.34,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '9C-023',
      name: 'Jorge Luis Acosta',
      grades: {
        quimestre1: {
          parcial1: 7.4,
          parcial2: 7.6,
          examen: 7.2,
          final: 7.44,
        },
        quimestre2: {
          parcial1: 7.7,
          parcial2: 7.5,
          examen: 7.6,
          final: 7.60,
        },
        promedioFinal: 7.52,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '9C-024',
      name: 'Micaela Fernanda Ortiz',
      grades: {
        quimestre1: {
          parcial1: 9.0,
          parcial2: 9.2,
          examen: 8.9,
          final: 9.06,
        },
        quimestre2: {
          parcial1: 9.1,
          parcial2: 9.3,
          examen: 9.0,
          final: 9.16,
        },
        promedioFinal: 9.11,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '9C-025',
      name: 'Diego Esteban Lema',
      grades: {
        quimestre1: {
          parcial1: 8.5,
          parcial2: 8.3,
          examen: 8.4,
          final: 8.42,
        },
        quimestre2: {
          parcial1: 8.6,
          parcial2: 8.8,
          examen: 8.5,
          final: 8.66,
        },
        promedioFinal: 8.54,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '9C-026',
      name: 'Carolina Belén Rojas',
      grades: {
        quimestre1: {
          parcial1: 6.7,
          parcial2: 6.9,
          examen: 6.5,
          final: 6.74,
        },
        quimestre2: {
          parcial1: 7.0,
          parcial2: 6.8,
          examen: 7.1,
          final: 6.94,
        },
        promedioFinal: 6.84,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

        {
      id: '9C-027',
      name: 'Fernando Javier Rosero',
      grades: {
        quimestre1: {
          parcial1: 8.7,
          parcial2: 8.9,
          examen: 8.6,
          final: 8.76,
        },
        quimestre2: {
          parcial1: 8.8,
          parcial2: 8.7,
          examen: 8.9,
          final: 8.78,
        },
        promedioFinal: 8.77,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '9C-028',
      name: 'Luciana Sofía Paredes',
      grades: {
        quimestre1: {
          parcial1: 9.3,
          parcial2: 9.1,
          examen: 9.2,
          final: 9.20,
        },
        quimestre2: {
          parcial1: 9.4,
          parcial2: 9.2,
          examen: 9.3,
          final: 9.30,
        },
        promedioFinal: 9.25,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '9C-029',
      name: 'Ricardo Andrés Yánez',
      grades: {
        quimestre1: {
          parcial1: 7.9,
          parcial2: 8.1,
          examen: 7.8,
          final: 8.00,
        },
        quimestre2: {
          parcial1: 8.2,
          parcial2: 8.0,
          examen: 8.1,
          final: 8.08,
        },
        promedioFinal: 8.04,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '9C-030',
      name: 'Natalia Elizabeth Viteri',
      grades: {
        quimestre1: {
          parcial1: 8.8,
          parcial2: 8.6,
          examen: 8.7,
          final: 8.70,
        },
        quimestre2: {
          parcial1: 8.9,
          parcial2: 9.0,
          examen: 8.8,
          final: 8.92,
        },
        promedioFinal: 8.81,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '9C-031',
      name: 'Emmanuel David Cárdenas',
      grades: {
        quimestre1: {
          parcial1: 6.8,
          parcial2: 7.0,
          examen: 6.7,
          final: 6.86,
        },
        quimestre2: {
          parcial1: 7.2,
          parcial2: 7.0,
          examen: 7.1,
          final: 7.10,
        },
        promedioFinal: 6.98,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '9C-032',
      name: 'Victoria Alejandra Núñez',
      grades: {
        quimestre1: {
          parcial1: 9.6,
          parcial2: 9.4,
          examen: 9.5,
          final: 9.50,
        },
        quimestre2: {
          parcial1: 9.7,
          parcial2: 9.5,
          examen: 9.6,
          final: 9.60,
        },
        promedioFinal: 9.55,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

        {
      id: '9C-033',
      name: 'Mateo Sebastián Hidalgo',
      grades: {
        quimestre1: {
          parcial1: 8.1,
          parcial2: 8.4,
          examen: 8.2,
          final: 8.24,
        },
        quimestre2: {
          parcial1: 8.5,
          parcial2: 8.3,
          examen: 8.4,
          final: 8.40,
        },
        promedioFinal: 8.32,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '9C-034',
      name: 'Daniela Sofía Cabrera',
      grades: {
        quimestre1: {
          parcial1: 7.3,
          parcial2: 7.5,
          examen: 7.2,
          final: 7.36,
        },
        quimestre2: {
          parcial1: 7.6,
          parcial2: 7.8,
          examen: 7.5,
          final: 7.66,
        },
        promedioFinal: 7.51,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '9C-035',
      name: 'Alejandro José Villacís',
      grades: {
        quimestre1: {
          parcial1: 8.9,
          parcial2: 9.0,
          examen: 8.8,
          final: 8.92,
        },
        quimestre2: {
          parcial1: 9.0,
          parcial2: 8.8,
          examen: 9.1,
          final: 8.94,
        },
        promedioFinal: 8.93,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '9C-036',
      name: 'Emilia Fernanda Ponce',
      grades: {
        quimestre1: {
          parcial1: 7.7,
          parcial2: 7.9,
          examen: 7.6,
          final: 7.76,
        },
        quimestre2: {
          parcial1: 8.0,
          parcial2: 7.8,
          examen: 7.9,
          final: 7.90,
        },
        promedioFinal: 7.83,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '9C-037',
      name: 'Gabriel Andrés Salinas',
      grades: {
        quimestre1: {
          parcial1: 8.4,
          parcial2: 8.2,
          examen: 8.3,
          final: 8.30,
        },
        quimestre2: {
          parcial1: 8.6,
          parcial2: 8.5,
          examen: 8.4,
          final: 8.52,
        },
        promedioFinal: 8.41,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '9C-038',
      name: 'Isabel Cristina Mora',
      grades: {
        quimestre1: {
          parcial1: 9.1,
          parcial2: 9.3,
          examen: 9.0,
          final: 9.16,
        },
        quimestre2: {
          parcial1: 9.2,
          parcial2: 9.4,
          examen: 9.3,
          final: 9.30,
        },
        promedioFinal: 9.23,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '9C-039',
      name: 'Kevin Alexander Guamán',
      grades: {
        quimestre1: {
          parcial1: 6.5,
          parcial2: 6.8,
          examen: 6.4,
          final: 6.60,
        },
        quimestre2: {
          parcial1: 6.9,
          parcial2: 6.7,
          examen: 6.8,
          final: 6.80,
        },
        promedioFinal: 6.70,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '9C-040',
      name: 'Mónica Valentina Cobo',
      grades: {
        quimestre1: {
          parcial1: 8.6,
          parcial2: 8.8,
          examen: 8.7,
          final: 8.70,
        },
        quimestre2: {
          parcial1: 8.9,
          parcial2: 8.7,
          examen: 8.8,
          final: 8.80,
        },
        promedioFinal: 8.75,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    
    },
  
  ],

    '9no EGB - Paralelo D': [
    {
      id: '9D-001',
      name: 'Bruno Alejandro Díaz',
      grades: {
        quimestre1: {
          parcial1: 8.1,
          parcial2: 8.3,
          examen: 8.0,
          final: 8.18,
        },
        quimestre2: {
          parcial1: 8.4,
          parcial2: 8.2,
          examen: 8.3,
          final: 8.28,
        },
        promedioFinal: 8.23,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '9D-002',
      name: 'Elena Sofía Cisneros',
      grades: {
        quimestre1: {
          parcial1: 6.5,
          parcial2: 6.8,
          examen: 6.4,
          final: 6.62,
        },
        quimestre2: {
          parcial1: 6.9,
          parcial2: 6.7,
          examen: 6.8,
          final: 6.80,
        },
        promedioFinal: 6.71,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '9D-003',
      name: 'Ignacio Javier Paredes',
      grades: {
        quimestre1: {
          parcial1: 9.4,
          parcial2: 9.2,
          examen: 9.3,
          final: 9.28,
        },
        quimestre2: {
          parcial1: 9.5,
          parcial2: 9.3,
          examen: 9.4,
          final: 9.40,
        },
        promedioFinal: 9.34,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '9D-004',
      name: 'Mariana Belén Tapia',
      grades: {
        quimestre1: {
          parcial1: 8.7,
          parcial2: 8.5,
          examen: 8.6,
          final: 8.60,
        },
        quimestre2: {
          parcial1: 8.8,
          parcial2: 8.6,
          examen: 8.7,
          final: 8.68,
        },
        promedioFinal: 8.64,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '9D-005',
      name: 'Tomás Alejandro Lara',
      grades: {
        quimestre1: {
          parcial1: 7.6,
          parcial2: 7.8,
          examen: 7.5,
          final: 7.70,
        },
        quimestre2: {
          parcial1: 7.9,
          parcial2: 8.0,
          examen: 7.7,
          final: 7.88,
        },
        promedioFinal: 7.79,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '9D-006',
      name: 'Paula Andrea Villamar',
      grades: {
        quimestre1: {
          parcial1: 9.0,
          parcial2: 9.2,
          examen: 9.1,
          final: 9.12,
        },
        quimestre2: {
          parcial1: 9.1,
          parcial2: 9.3,
          examen: 9.2,
          final: 9.24,
        },
        promedioFinal: 9.18,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '9D-007',
      name: 'Samuel Esteban Ortiz',
      grades: {
        quimestre1: {
          parcial1: 7.1,
          parcial2: 7.3,
          examen: 7.0,
          final: 7.20,
        },
        quimestre2: {
          parcial1: 7.5,
          parcial2: 7.2,
          examen: 7.4,
          final: 7.36,
        },
        promedioFinal: 7.28,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '9D-008',
      name: 'Renata Nicole Flores',
      grades: {
        quimestre1: {
          parcial1: 8.8,
          parcial2: 8.9,
          examen: 8.7,
          final: 8.82,
        },
        quimestre2: {
          parcial1: 9.0,
          parcial2: 8.8,
          examen: 8.9,
          final: 8.90,
        },
        promedioFinal: 8.86,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '9D-009',
      name: 'David Andrés Cárdenas',
      grades: {
        quimestre1: {
          parcial1: 8.0,
          parcial2: 7.8,
          examen: 7.9,
          final: 7.90,
        },
        quimestre2: {
          parcial1: 8.2,
          parcial2: 8.0,
          examen: 8.1,
          final: 8.10,
        },
        promedioFinal: 8.00,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '9D-010',
      name: 'Valeria Isabel Molina',
      grades: {
        quimestre1: {
          parcial1: 9.3,
          parcial2: 9.1,
          examen: 9.2,
          final: 9.18,
        },
        quimestre2: {
          parcial1: 9.4,
          parcial2: 9.2,
          examen: 9.3,
          final: 9.30,
        },
        promedioFinal: 9.24,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

        {
      id: '9D-011',
      name: 'Joaquín Andrés Salazar',
      grades: {
        quimestre1: {
          parcial1: 8.2,
          parcial2: 8.4,
          examen: 8.0,
          final: 8.24,
        },
        quimestre2: {
          parcial1: 8.5,
          parcial2: 8.3,
          examen: 8.4,
          final: 8.42,
        },
        promedioFinal: 8.33,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '9D-012',
      name: 'Isabella Doménica Paredes',
      grades: {
        quimestre1: {
          parcial1: 9.1,
          parcial2: 9.3,
          examen: 9.0,
          final: 9.18,
        },
        quimestre2: {
          parcial1: 9.2,
          parcial2: 9.4,
          examen: 9.3,
          final: 9.32,
        },
        promedioFinal: 9.25,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '9D-013',
      name: 'Andrés Felipe Mora',
      grades: {
        quimestre1: {
          parcial1: 7.3,
          parcial2: 7.5,
          examen: 7.1,
          final: 7.36,
        },
        quimestre2: {
          parcial1: 7.6,
          parcial2: 7.4,
          examen: 7.5,
          final: 7.50,
        },
        promedioFinal: 7.43,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '9D-014',
      name: 'Gabriela Fernanda León',
      grades: {
        quimestre1: {
          parcial1: 8.6,
          parcial2: 8.8,
          examen: 8.5,
          final: 8.68,
        },
        quimestre2: {
          parcial1: 8.9,
          parcial2: 8.7,
          examen: 8.8,
          final: 8.80,
        },
        promedioFinal: 8.74,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

     {
      id: '9D-015',
      name: 'Ariel Santillán Vega',
      grades: {
        quimestre1: {
          parcial1: 8.8,
          parcial2: 9.0,
          examen: 8.5,
          final: 8.82,
        },
        quimestre2: {
          parcial1: 9.1,
          parcial2: 8.7,
          examen: 9.0,
          final: 8.88,
        },
        promedioFinal: 8.85,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '9D-016',
      name: 'Camila Esperanza Ríos',
      grades: {
        quimestre1: {
          parcial1: 9.2,
          parcial2: 9.0,
          examen: 9.1,
          final: 9.08,
        },
        quimestre2: {
          parcial1: 9.3,
          parcial2: 9.0,
          examen: 9.2,
          final: 9.12,
        },
        promedioFinal: 9.10,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '9D-017',
      name: 'Dylan Javier Mendieta',
      grades: {
        quimestre1: {
          parcial1: 7.0,
          parcial2: 7.2,
          examen: 6.8,
          final: 7.08,
        },
        quimestre2: {
          parcial1: 7.4,
          parcial2: 7.0,
          examen: 7.2,
          final: 7.20,
        },
        promedioFinal: 7.14,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '9D-018',
      name: 'Valentina Sofía Cedeño',
      grades: {
        quimestre1: {
          parcial1: 8.4,
          parcial2: 8.7,
          examen: 8.5,
          final: 8.66,
        },
        quimestre2: {
          parcial1: 8.8,
          parcial2: 8.6,
          examen: 8.9,
          final: 8.74,
        },
        promedioFinal: 8.70,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '9D-019',
      name: 'Mateo Alejandro Ponce',
      grades: {
        quimestre1: {
          parcial1: 7.8,
          parcial2: 8.0,
          examen: 7.5,
          final: 7.82,
        },
        quimestre2: {
          parcial1: 8.1,
          parcial2: 7.9,
          examen: 8.0,
          final: 8.00,
        },
        promedioFinal: 7.91,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '9D-020',
      name: 'Sofía Emilia Andrade',
      grades: {
        quimestre1: {
          parcial1: 9.0,
          parcial2: 8.8,
          examen: 9.2,
          final: 8.98,
        },
        quimestre2: {
          parcial1: 9.1,
          parcial2: 9.3,
          examen: 9.0,
          final: 9.18,
        },
        promedioFinal: 9.08,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '9D-021',
      name: 'Sebastián Andrés Mera',
      grades: {
        quimestre1: {
          parcial1: 6.8,
          parcial2: 7.1,
          examen: 6.5,
          final: 6.94,
        },
        quimestre2: {
          parcial1: 7.0,
          parcial2: 7.3,
          examen: 6.9,
          final: 7.12,
        },
        promedioFinal: 7.03,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '9D-022',
      name: 'Isabella Nicole Ruiz',
      grades: {
        quimestre1: {
          parcial1: 8.9,
          parcial2: 9.1,
          examen: 8.8,
          final: 8.98,
        },
        quimestre2: {
          parcial1: 9.2,
          parcial2: 9.0,
          examen: 9.1,
          final: 9.08,
        },
        promedioFinal: 9.03,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '9D-023',
      name: 'Nicolás Javier León',
      grades: {
        quimestre1: {
          parcial1: 7.5,
          parcial2: 7.8,
          examen: 7.2,
          final: 7.55,
        },
        quimestre2: {
          parcial1: 7.9,
          parcial2: 8.0,
          examen: 7.6,
          final: 7.88,
        },
        promedioFinal: 7.72,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '9D-024',
      name: 'María José Zambrano',
      grades: {
        quimestre1: {
          parcial1: 9.4,
          parcial2: 9.2,
          examen: 9.5,
          final: 9.34,
        },
        quimestre2: {
          parcial1: 9.6,
          parcial2: 9.3,
          examen: 9.4,
          final: 9.44,
        },
        promedioFinal: 9.39,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

        {
      id: '9D-025',
      name: 'Juan David Herrera',
      grades: {
        quimestre1: {
          parcial1: 8.2,
          parcial2: 8.4,
          examen: 8.0,
          final: 8.24,
        },
        quimestre2: {
          parcial1: 8.5,
          parcial2: 8.3,
          examen: 8.6,
          final: 8.44,
        },
        promedioFinal: 8.34,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '9D-026',
      name: 'Ana Paula Guerrero',
      grades: {
        quimestre1: {
          parcial1: 7.6,
          parcial2: 7.9,
          examen: 7.5,
          final: 7.70,
        },
        quimestre2: {
          parcial1: 7.8,
          parcial2: 8.1,
          examen: 7.9,
          final: 7.94,
        },
        promedioFinal: 7.82,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '9D-027',
      name: 'Martín Alejandro Vera',
      grades: {
        quimestre1: {
          parcial1: 9.1,
          parcial2: 8.9,
          examen: 9.0,
          final: 9.00,
        },
        quimestre2: {
          parcial1: 9.2,
          parcial2: 9.1,
          examen: 9.3,
          final: 9.18,
        },
        promedioFinal: 9.09,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '9D-028',
      name: 'Gabriela Fernanda Cárdenas',
      grades: {
        quimestre1: {
          parcial1: 8.0,
          parcial2: 8.2,
          examen: 7.8,
          final: 8.04,
        },
        quimestre2: {
          parcial1: 8.3,
          parcial2: 8.0,
          examen: 8.1,
          final: 8.14,
        },
        promedioFinal: 8.09,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '9D-029',
      name: 'Luis Fernando Molina',
      grades: {
        quimestre1: {
          parcial1: 6.9,
          parcial2: 7.2,
          examen: 7.0,
          final: 7.04,
        },
        quimestre2: {
          parcial1: 7.3,
          parcial2: 7.1,
          examen: 7.2,
          final: 7.20,
        },
        promedioFinal: 7.12,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '9D-030',
      name: 'Daniela Alejandra Torres',
      grades: {
        quimestre1: {
          parcial1: 8.7,
          parcial2: 8.5,
          examen: 8.9,
          final: 8.66,
        },
        quimestre2: {
          parcial1: 8.9,
          parcial2: 8.8,
          examen: 8.7,
          final: 8.82,
        },
        promedioFinal: 8.74,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '9D-031',
      name: 'Andrés Sebastián Vaca',
      grades: {
        quimestre1: {
          parcial1: 7.2,
          parcial2: 7.5,
          examen: 7.0,
          final: 7.28,
        },
        quimestre2: {
          parcial1: 7.6,
          parcial2: 7.4,
          examen: 7.8,
          final: 7.56,
        },
        promedioFinal: 7.42,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '9D-032',
      name: 'Renata Isabel Paredes',
      grades: {
        quimestre1: {
          parcial1: 9.5,
          parcial2: 9.3,
          examen: 9.6,
          final: 9.44,
        },
        quimestre2: {
          parcial1: 9.4,
          parcial2: 9.6,
          examen: 9.5,
          final: 9.50,
        },
        promedioFinal: 9.47,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '9D-033',
      name: 'Cristóbal Nicolás Salazar',
      grades: {
        quimestre1: {
          parcial1: 8.1,
          parcial2: 8.3,
          examen: 8.0,
          final: 8.16,
        },
        quimestre2: {
          parcial1: 8.2,
          parcial2: 8.4,
          examen: 8.3,
          final: 8.30,
        },
        promedioFinal: 8.23,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '9D-034',
      name: 'Alejandra Nicole Méndez',
      grades: {
        quimestre1: {
          parcial1: 7.7,
          parcial2: 7.9,
          examen: 7.6,
          final: 7.76,
        },
        quimestre2: {
          parcial1: 8.0,
          parcial2: 7.8,
          examen: 8.1,
          final: 7.94,
        },
        promedioFinal: 7.85,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '9D-035',
      name: 'José Miguel Espinoza',
      grades: {
        quimestre1: {
          parcial1: 8.6,
          parcial2: 8.8,
          examen: 8.4,
          final: 8.64,
        },
        quimestre2: {
          parcial1: 8.9,
          parcial2: 8.7,
          examen: 8.8,
          final: 8.80,
        },
        promedioFinal: 8.72,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

        {
      id: '9D-036',
      name: 'Paula Andrea Castillo',
      grades: {
        quimestre1: {
          parcial1: 8.3,
          parcial2: 8.1,
          examen: 8.2,
          final: 8.20,
        },
        quimestre2: {
          parcial1: 8.5,
          parcial2: 8.4,
          examen: 8.6,
          final: 8.48,
        },
        promedioFinal: 8.34,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '9D-037',
      name: 'Jorge Luis Acosta',
      grades: {
        quimestre1: {
          parcial1: 7.4,
          parcial2: 7.6,
          examen: 7.2,
          final: 7.44,
        },
        quimestre2: {
          parcial1: 7.7,
          parcial2: 7.5,
          examen: 7.6,
          final: 7.60,
        },
        promedioFinal: 7.52,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '9D-038',
      name: 'Micaela Fernanda Ortiz',
      grades: {
        quimestre1: {
          parcial1: 9.0,
          parcial2: 9.2,
          examen: 8.9,
          final: 9.06,
        },
        quimestre2: {
          parcial1: 9.1,
          parcial2: 9.3,
          examen: 9.0,
          final: 9.16,
        },
        promedioFinal: 9.11,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '9D-039',
      name: 'Diego Esteban Lema',
      grades: {
        quimestre1: {
          parcial1: 8.5,
          parcial2: 8.3,
          examen: 8.4,
          final: 8.42,
        },
        quimestre2: {
          parcial1: 8.6,
          parcial2: 8.8,
          examen: 8.5,
          final: 8.66,
        },
        promedioFinal: 8.54,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '9D-040',
      name: 'Carolina Belén Rojas',
      grades: {
        quimestre1: {
          parcial1: 6.7,
          parcial2: 6.9,
          examen: 6.5,
          final: 6.74,
        },
        quimestre2: {
          parcial1: 7.0,
          parcial2: 6.8,
          examen: 7.1,
          final: 6.94,
        },
        promedioFinal: 6.84,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

  ],   
  
    '10mo EGB - Paralelo A': [
    {
      id: '10A-001',
      name: 'Ariel Santillán Vega',
      grades: {
        quimestre1: {
          parcial1: 8.8,
          parcial2: 9.0,
          examen: 8.5,
          final: 8.82,
        },
        quimestre2: {
          parcial1: 9.1,
          parcial2: 8.7,
          examen: 9.0,
          final: 8.88,
        },
        promedioFinal: 8.85,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '10A-002',
      name: 'Camila Esperanza Ríos',
      grades: {
        quimestre1: {
          parcial1: 9.2,
          parcial2: 9.0,
          examen: 9.1,
          final: 9.08,
        },
        quimestre2: {
          parcial1: 9.3,
          parcial2: 9.0,
          examen: 9.2,
          final: 9.12,
        },
        promedioFinal: 9.10,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '10A-003',
      name: 'Dylan Javier Mendieta',
      grades: {
        quimestre1: {
          parcial1: 7.0,
          parcial2: 7.2,
          examen: 6.8,
          final: 7.08,
        },
        quimestre2: {
          parcial1: 7.4,
          parcial2: 7.0,
          examen: 7.2,
          final: 7.20,
        },
        promedioFinal: 7.14,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '10A-004',
      name: 'Valentina Sofía Cedeño',
      grades: {
        quimestre1: {
          parcial1: 8.4,
          parcial2: 8.7,
          examen: 8.5,
          final: 8.66,
        },
        quimestre2: {
          parcial1: 8.8,
          parcial2: 8.6,
          examen: 8.9,
          final: 8.74,
        },
        promedioFinal: 8.70,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '10A-005',
      name: 'Mateo Alejandro Ponce',
      grades: {
        quimestre1: {
          parcial1: 7.8,
          parcial2: 8.0,
          examen: 7.5,
          final: 7.82,
        },
        quimestre2: {
          parcial1: 8.1,
          parcial2: 7.9,
          examen: 8.0,
          final: 8.00,
        },
        promedioFinal: 7.91,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '10A-006',
      name: 'Sofía Emilia Andrade',
      grades: {
        quimestre1: {
          parcial1: 9.0,
          parcial2: 8.8,
          examen: 9.2,
          final: 8.98,
        },
        quimestre2: {
          parcial1: 9.1,
          parcial2: 9.3,
          examen: 9.0,
          final: 9.18,
        },
        promedioFinal: 9.08,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '10A-007',
      name: 'Sebastián Andrés Mera',
      grades: {
        quimestre1: {
          parcial1: 6.8,
          parcial2: 7.1,
          examen: 6.5,
          final: 6.94,
        },
        quimestre2: {
          parcial1: 7.0,
          parcial2: 7.3,
          examen: 6.9,
          final: 7.12,
        },
        promedioFinal: 7.03,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '10A-008',
      name: 'Isabella Nicole Ruiz',
      grades: {
        quimestre1: {
          parcial1: 8.9,
          parcial2: 9.1,
          examen: 8.8,
          final: 8.98,
        },
        quimestre2: {
          parcial1: 9.2,
          parcial2: 9.0,
          examen: 9.1,
          final: 9.08,
        },
        promedioFinal: 9.03,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '10A-009',
      name: 'Nicolás Javier León',
      grades: {
        quimestre1: {
          parcial1: 7.5,
          parcial2: 7.8,
          examen: 7.2,
          final: 7.55,
        },
        quimestre2: {
          parcial1: 7.9,
          parcial2: 8.0,
          examen: 7.6,
          final: 7.88,
        },
        promedioFinal: 7.72,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '10A-010',
      name: 'María José Zambrano',
      grades: {
        quimestre1: {
          parcial1: 9.4,
          parcial2: 9.2,
          examen: 9.5,
          final: 9.34,
        },
        quimestre2: {
          parcial1: 9.6,
          parcial2: 9.3,
          examen: 9.4,
          final: 9.44,
        },
        promedioFinal: 9.39,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

        {
      id: '10A-011',
      name: 'Juan David Herrera',
      grades: {
        quimestre1: {
          parcial1: 8.2,
          parcial2: 8.4,
          examen: 8.0,
          final: 8.24,
        },
        quimestre2: {
          parcial1: 8.5,
          parcial2: 8.3,
          examen: 8.6,
          final: 8.44,
        },
        promedioFinal: 8.34,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '10A-012',
      name: 'Ana Paula Guerrero',
      grades: {
        quimestre1: {
          parcial1: 7.6,
          parcial2: 7.9,
          examen: 7.5,
          final: 7.70,
        },
        quimestre2: {
          parcial1: 7.8,
          parcial2: 8.1,
          examen: 7.9,
          final: 7.94,
        },
        promedioFinal: 7.82,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '10A-013',
      name: 'Martín Alejandro Vera',
      grades: {
        quimestre1: {
          parcial1: 9.1,
          parcial2: 8.9,
          examen: 9.0,
          final: 9.00,
        },
        quimestre2: {
          parcial1: 9.2,
          parcial2: 9.1,
          examen: 9.3,
          final: 9.18,
        },
        promedioFinal: 9.09,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '10A-014',
      name: 'Gabriela Fernanda Cárdenas',
      grades: {
        quimestre1: {
          parcial1: 8.0,
          parcial2: 8.2,
          examen: 7.8,
          final: 8.04,
        },
        quimestre2: {
          parcial1: 8.3,
          parcial2: 8.0,
          examen: 8.1,
          final: 8.14,
        },
        promedioFinal: 8.09,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '10A-015',
      name: 'Luis Fernando Molina',
      grades: {
        quimestre1: {
          parcial1: 6.9,
          parcial2: 7.2,
          examen: 7.0,
          final: 7.04,
        },
        quimestre2: {
          parcial1: 7.3,
          parcial2: 7.1,
          examen: 7.2,
          final: 7.20,
        },
        promedioFinal: 7.12,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '10A-016',
      name: 'Daniela Alejandra Torres',
      grades: {
        quimestre1: {
          parcial1: 8.7,
          parcial2: 8.5,
          examen: 8.9,
          final: 8.66,
        },
        quimestre2: {
          parcial1: 8.9,
          parcial2: 8.8,
          examen: 8.7,
          final: 8.82,
        },
        promedioFinal: 8.74,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '10A-017',
      name: 'Andrés Sebastián Vaca',
      grades: {
        quimestre1: {
          parcial1: 7.2,
          parcial2: 7.5,
          examen: 7.0,
          final: 7.28,
        },
        quimestre2: {
          parcial1: 7.6,
          parcial2: 7.4,
          examen: 7.8,
          final: 7.56,
        },
        promedioFinal: 7.42,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '10A-018',
      name: 'Renata Isabel Paredes',
      grades: {
        quimestre1: {
          parcial1: 9.5,
          parcial2: 9.3,
          examen: 9.6,
          final: 9.44,
        },
        quimestre2: {
          parcial1: 9.4,
          parcial2: 9.6,
          examen: 9.5,
          final: 9.50,
        },
        promedioFinal: 9.47,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '10A-019',
      name: 'Cristóbal Nicolás Salazar',
      grades: {
        quimestre1: {
          parcial1: 8.1,
          parcial2: 8.3,
          examen: 8.0,
          final: 8.16,
        },
        quimestre2: {
          parcial1: 8.2,
          parcial2: 8.4,
          examen: 8.3,
          final: 8.30,
        },
        promedioFinal: 8.23,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '10A-020',
      name: 'Alejandra Nicole Méndez',
      grades: {
        quimestre1: {
          parcial1: 7.7,
          parcial2: 7.9,
          examen: 7.6,
          final: 7.76,
        },
        quimestre2: {
          parcial1: 8.0,
          parcial2: 7.8,
          examen: 8.1,
          final: 7.94,
        },
        promedioFinal: 7.85,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '10A-021',
      name: 'José Miguel Espinoza',
      grades: {
        quimestre1: {
          parcial1: 8.6,
          parcial2: 8.8,
          examen: 8.4,
          final: 8.64,
        },
        quimestre2: {
          parcial1: 8.9,
          parcial2: 8.7,
          examen: 8.8,
          final: 8.80,
        },
        promedioFinal: 8.72,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

        {
      id: '10A-022',
      name: 'Paula Andrea Castillo',
      grades: {
        quimestre1: {
          parcial1: 8.3,
          parcial2: 8.1,
          examen: 8.2,
          final: 8.20,
        },
        quimestre2: {
          parcial1: 8.5,
          parcial2: 8.4,
          examen: 8.6,
          final: 8.48,
        },
        promedioFinal: 8.34,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '10A-023',
      name: 'Jorge Luis Acosta',
      grades: {
        quimestre1: {
          parcial1: 7.4,
          parcial2: 7.6,
          examen: 7.2,
          final: 7.44,
        },
        quimestre2: {
          parcial1: 7.7,
          parcial2: 7.5,
          examen: 7.6,
          final: 7.60,
        },
        promedioFinal: 7.52,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '10A-024',
      name: 'Micaela Fernanda Ortiz',
      grades: {
        quimestre1: {
          parcial1: 9.0,
          parcial2: 9.2,
          examen: 8.9,
          final: 9.06,
        },
        quimestre2: {
          parcial1: 9.1,
          parcial2: 9.3,
          examen: 9.0,
          final: 9.16,
        },
        promedioFinal: 9.11,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '10A-025',
      name: 'Diego Esteban Lema',
      grades: {
        quimestre1: {
          parcial1: 8.5,
          parcial2: 8.3,
          examen: 8.4,
          final: 8.42,
        },
        quimestre2: {
          parcial1: 8.6,
          parcial2: 8.8,
          examen: 8.5,
          final: 8.66,
        },
        promedioFinal: 8.54,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '10A-026',
      name: 'Carolina Belén Rojas',
      grades: {
        quimestre1: {
          parcial1: 6.7,
          parcial2: 6.9,
          examen: 6.5,
          final: 6.74,
        },
        quimestre2: {
          parcial1: 7.0,
          parcial2: 6.8,
          examen: 7.1,
          final: 6.94,
        },
        promedioFinal: 6.84,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

        {
      id: '10A-027',
      name: 'Fernando Javier Rosero',
      grades: {
        quimestre1: {
          parcial1: 8.7,
          parcial2: 8.9,
          examen: 8.6,
          final: 8.76,
        },
        quimestre2: {
          parcial1: 8.8,
          parcial2: 8.7,
          examen: 8.9,
          final: 8.78,
        },
        promedioFinal: 8.77,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '10A-028',
      name: 'Luciana Sofía Paredes',
      grades: {
        quimestre1: {
          parcial1: 9.3,
          parcial2: 9.1,
          examen: 9.2,
          final: 9.20,
        },
        quimestre2: {
          parcial1: 9.4,
          parcial2: 9.2,
          examen: 9.3,
          final: 9.30,
        },
        promedioFinal: 9.25,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '10A-029',
      name: 'Ricardo Andrés Yánez',
      grades: {
        quimestre1: {
          parcial1: 7.9,
          parcial2: 8.1,
          examen: 7.8,
          final: 8.00,
        },
        quimestre2: {
          parcial1: 8.2,
          parcial2: 8.0,
          examen: 8.1,
          final: 8.08,
        },
        promedioFinal: 8.04,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '10A-030',
      name: 'Natalia Elizabeth Viteri',
      grades: {
        quimestre1: {
          parcial1: 8.8,
          parcial2: 8.6,
          examen: 8.7,
          final: 8.70,
        },
        quimestre2: {
          parcial1: 8.9,
          parcial2: 9.0,
          examen: 8.8,
          final: 8.92,
        },
        promedioFinal: 8.81,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '10A-031',
      name: 'Emmanuel David Cárdenas',
      grades: {
        quimestre1: {
          parcial1: 6.8,
          parcial2: 7.0,
          examen: 6.7,
          final: 6.86,
        },
        quimestre2: {
          parcial1: 7.2,
          parcial2: 7.0,
          examen: 7.1,
          final: 7.10,
        },
        promedioFinal: 6.98,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '10A-032',
      name: 'Victoria Alejandra Núñez',
      grades: {
        quimestre1: {
          parcial1: 9.6,
          parcial2: 9.4,
          examen: 9.5,
          final: 9.50,
        },
        quimestre2: {
          parcial1: 9.7,
          parcial2: 9.5,
          examen: 9.6,
          final: 9.60,
        },
        promedioFinal: 9.55,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

        {
      id: '10A-033',
      name: 'Mateo Sebastián Hidalgo',
      grades: {
        quimestre1: {
          parcial1: 8.1,
          parcial2: 8.4,
          examen: 8.2,
          final: 8.24,
        },
        quimestre2: {
          parcial1: 8.5,
          parcial2: 8.3,
          examen: 8.4,
          final: 8.40,
        },
        promedioFinal: 8.32,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '10A-034',
      name: 'Daniela Sofía Cabrera',
      grades: {
        quimestre1: {
          parcial1: 7.3,
          parcial2: 7.5,
          examen: 7.2,
          final: 7.36,
        },
        quimestre2: {
          parcial1: 7.6,
          parcial2: 7.8,
          examen: 7.5,
          final: 7.66,
        },
        promedioFinal: 7.51,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '10A-035',
      name: 'Alejandro José Villacís',
      grades: {
        quimestre1: {
          parcial1: 8.9,
          parcial2: 9.0,
          examen: 8.8,
          final: 8.92,
        },
        quimestre2: {
          parcial1: 9.0,
          parcial2: 8.8,
          examen: 9.1,
          final: 8.94,
        },
        promedioFinal: 8.93,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '10A-036',
      name: 'Emilia Fernanda Ponce',
      grades: {
        quimestre1: {
          parcial1: 7.7,
          parcial2: 7.9,
          examen: 7.6,
          final: 7.76,
        },
        quimestre2: {
          parcial1: 8.0,
          parcial2: 7.8,
          examen: 7.9,
          final: 7.90,
        },
        promedioFinal: 7.83,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '10A-037',
      name: 'Gabriel Andrés Salinas',
      grades: {
        quimestre1: {
          parcial1: 8.4,
          parcial2: 8.2,
          examen: 8.3,
          final: 8.30,
        },
        quimestre2: {
          parcial1: 8.6,
          parcial2: 8.5,
          examen: 8.4,
          final: 8.52,
        },
        promedioFinal: 8.41,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '10A-038',
      name: 'Isabel Cristina Mora',
      grades: {
        quimestre1: {
          parcial1: 9.1,
          parcial2: 9.3,
          examen: 9.0,
          final: 9.16,
        },
        quimestre2: {
          parcial1: 9.2,
          parcial2: 9.4,
          examen: 9.3,
          final: 9.30,
        },
        promedioFinal: 9.23,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '10A-039',
      name: 'Kevin Alexander Guamán',
      grades: {
        quimestre1: {
          parcial1: 6.5,
          parcial2: 6.8,
          examen: 6.4,
          final: 6.60,
        },
        quimestre2: {
          parcial1: 6.9,
          parcial2: 6.7,
          examen: 6.8,
          final: 6.80,
        },
        promedioFinal: 6.70,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '10A-040',
      name: 'Mónica Valentina Cobo',
      grades: {
        quimestre1: {
          parcial1: 8.6,
          parcial2: 8.8,
          examen: 8.7,
          final: 8.70,
        },
        quimestre2: {
          parcial1: 8.9,
          parcial2: 8.7,
          examen: 8.8,
          final: 8.80,
        },
        promedioFinal: 8.75,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },
  ],

    '10mo EGB - Paralelo B': [
    {
      id: '10B-001',
      name: 'Bruno Alejandro Díaz',
      grades: {
        quimestre1: {
          parcial1: 8.1,
          parcial2: 8.3,
          examen: 8.0,
          final: 8.18,
        },
        quimestre2: {
          parcial1: 8.4,
          parcial2: 8.2,
          examen: 8.3,
          final: 8.28,
        },
        promedioFinal: 8.23,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '10B-002',
      name: 'Elena Sofía Cisneros',
      grades: {
        quimestre1: {
          parcial1: 6.5,
          parcial2: 6.8,
          examen: 6.4,
          final: 6.62,
        },
        quimestre2: {
          parcial1: 6.9,
          parcial2: 6.7,
          examen: 6.8,
          final: 6.80,
        },
        promedioFinal: 6.71,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '10B-003',
      name: 'Ignacio Javier Paredes',
      grades: {
        quimestre1: {
          parcial1: 9.4,
          parcial2: 9.2,
          examen: 9.3,
          final: 9.28,
        },
        quimestre2: {
          parcial1: 9.5,
          parcial2: 9.3,
          examen: 9.4,
          final: 9.40,
        },
        promedioFinal: 9.34,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '10B-004',
      name: 'Mariana Belén Tapia',
      grades: {
        quimestre1: {
          parcial1: 8.7,
          parcial2: 8.5,
          examen: 8.6,
          final: 8.60,
        },
        quimestre2: {
          parcial1: 8.8,
          parcial2: 8.6,
          examen: 8.7,
          final: 8.68,
        },
        promedioFinal: 8.64,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '10B-005',
      name: 'Tomás Alejandro Lara',
      grades: {
        quimestre1: {
          parcial1: 7.6,
          parcial2: 7.8,
          examen: 7.5,
          final: 7.70,
        },
        quimestre2: {
          parcial1: 7.9,
          parcial2: 8.0,
          examen: 7.7,
          final: 7.88,
        },
        promedioFinal: 7.79,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '10B-006',
      name: 'Paula Andrea Villamar',
      grades: {
        quimestre1: {
          parcial1: 9.0,
          parcial2: 9.2,
          examen: 9.1,
          final: 9.12,
        },
        quimestre2: {
          parcial1: 9.1,
          parcial2: 9.3,
          examen: 9.2,
          final: 9.24,
        },
        promedioFinal: 9.18,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '10B-007',
      name: 'Samuel Esteban Ortiz',
      grades: {
        quimestre1: {
          parcial1: 7.1,
          parcial2: 7.3,
          examen: 7.0,
          final: 7.20,
        },
        quimestre2: {
          parcial1: 7.5,
          parcial2: 7.2,
          examen: 7.4,
          final: 7.36,
        },
        promedioFinal: 7.28,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '10B-008',
      name: 'Renata Nicole Flores',
      grades: {
        quimestre1: {
          parcial1: 8.8,
          parcial2: 8.9,
          examen: 8.7,
          final: 8.82,
        },
        quimestre2: {
          parcial1: 9.0,
          parcial2: 8.8,
          examen: 8.9,
          final: 8.90,
        },
        promedioFinal: 8.86,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '10B-009',
      name: 'David Andrés Cárdenas',
      grades: {
        quimestre1: {
          parcial1: 8.0,
          parcial2: 7.8,
          examen: 7.9,
          final: 7.90,
        },
        quimestre2: {
          parcial1: 8.2,
          parcial2: 8.0,
          examen: 8.1,
          final: 8.10,
        },
        promedioFinal: 8.00,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '10B-010',
      name: 'Valeria Isabel Molina',
      grades: {
        quimestre1: {
          parcial1: 9.3,
          parcial2: 9.1,
          examen: 9.2,
          final: 9.18,
        },
        quimestre2: {
          parcial1: 9.4,
          parcial2: 9.2,
          examen: 9.3,
          final: 9.30,
        },
        promedioFinal: 9.24,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

        {
      id: '10B-011',
      name: 'Joaquín Andrés Salazar',
      grades: {
        quimestre1: {
          parcial1: 8.2,
          parcial2: 8.4,
          examen: 8.0,
          final: 8.24,
        },
        quimestre2: {
          parcial1: 8.5,
          parcial2: 8.3,
          examen: 8.4,
          final: 8.42,
        },
        promedioFinal: 8.33,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '10B-012',
      name: 'Isabella Doménica Paredes',
      grades: {
        quimestre1: {
          parcial1: 9.1,
          parcial2: 9.3,
          examen: 9.0,
          final: 9.18,
        },
        quimestre2: {
          parcial1: 9.2,
          parcial2: 9.4,
          examen: 9.3,
          final: 9.32,
        },
        promedioFinal: 9.25,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '10B-013',
      name: 'Andrés Felipe Mora',
      grades: {
        quimestre1: {
          parcial1: 7.3,
          parcial2: 7.5,
          examen: 7.1,
          final: 7.36,
        },
        quimestre2: {
          parcial1: 7.6,
          parcial2: 7.4,
          examen: 7.5,
          final: 7.50,
        },
        promedioFinal: 7.43,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '10B-014',
      name: 'Gabriela Fernanda León',
      grades: {
        quimestre1: {
          parcial1: 8.6,
          parcial2: 8.8,
          examen: 8.5,
          final: 8.68,
        },
        quimestre2: {
          parcial1: 8.9,
          parcial2: 8.7,
          examen: 8.8,
          final: 8.80,
        },
        promedioFinal: 8.74,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

     {
      id: '10B-015',
      name: 'Ariel Santillán Vega',
      grades: {
        quimestre1: {
          parcial1: 8.8,
          parcial2: 9.0,
          examen: 8.5,
          final: 8.82,
        },
        quimestre2: {
          parcial1: 9.1,
          parcial2: 8.7,
          examen: 9.0,
          final: 8.88,
        },
        promedioFinal: 8.85,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '10B-016',
      name: 'Camila Esperanza Ríos',
      grades: {
        quimestre1: {
          parcial1: 9.2,
          parcial2: 9.0,
          examen: 9.1,
          final: 9.08,
        },
        quimestre2: {
          parcial1: 9.3,
          parcial2: 9.0,
          examen: 9.2,
          final: 9.12,
        },
        promedioFinal: 9.10,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '10B-017',
      name: 'Dylan Javier Mendieta',
      grades: {
        quimestre1: {
          parcial1: 7.0,
          parcial2: 7.2,
          examen: 6.8,
          final: 7.08,
        },
        quimestre2: {
          parcial1: 7.4,
          parcial2: 7.0,
          examen: 7.2,
          final: 7.20,
        },
        promedioFinal: 7.14,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '10B-018',
      name: 'Valentina Sofía Cedeño',
      grades: {
        quimestre1: {
          parcial1: 8.4,
          parcial2: 8.7,
          examen: 8.5,
          final: 8.66,
        },
        quimestre2: {
          parcial1: 8.8,
          parcial2: 8.6,
          examen: 8.9,
          final: 8.74,
        },
        promedioFinal: 8.70,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '10B-019',
      name: 'Mateo Alejandro Ponce',
      grades: {
        quimestre1: {
          parcial1: 7.8,
          parcial2: 8.0,
          examen: 7.5,
          final: 7.82,
        },
        quimestre2: {
          parcial1: 8.1,
          parcial2: 7.9,
          examen: 8.0,
          final: 8.00,
        },
        promedioFinal: 7.91,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '10B-020',
      name: 'Sofía Emilia Andrade',
      grades: {
        quimestre1: {
          parcial1: 9.0,
          parcial2: 8.8,
          examen: 9.2,
          final: 8.98,
        },
        quimestre2: {
          parcial1: 9.1,
          parcial2: 9.3,
          examen: 9.0,
          final: 9.18,
        },
        promedioFinal: 9.08,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '10B-021',
      name: 'Sebastián Andrés Mera',
      grades: {
        quimestre1: {
          parcial1: 6.8,
          parcial2: 7.1,
          examen: 6.5,
          final: 6.94,
        },
        quimestre2: {
          parcial1: 7.0,
          parcial2: 7.3,
          examen: 6.9,
          final: 7.12,
        },
        promedioFinal: 7.03,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '10B-022',
      name: 'Isabella Nicole Ruiz',
      grades: {
        quimestre1: {
          parcial1: 8.9,
          parcial2: 9.1,
          examen: 8.8,
          final: 8.98,
        },
        quimestre2: {
          parcial1: 9.2,
          parcial2: 9.0,
          examen: 9.1,
          final: 9.08,
        },
        promedioFinal: 9.03,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '10B-023',
      name: 'Nicolás Javier León',
      grades: {
        quimestre1: {
          parcial1: 7.5,
          parcial2: 7.8,
          examen: 7.2,
          final: 7.55,
        },
        quimestre2: {
          parcial1: 7.9,
          parcial2: 8.0,
          examen: 7.6,
          final: 7.88,
        },
        promedioFinal: 7.72,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '10B-024',
      name: 'María José Zambrano',
      grades: {
        quimestre1: {
          parcial1: 9.4,
          parcial2: 9.2,
          examen: 9.5,
          final: 9.34,
        },
        quimestre2: {
          parcial1: 9.6,
          parcial2: 9.3,
          examen: 9.4,
          final: 9.44,
        },
        promedioFinal: 9.39,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

        {
      id: '10B-025',
      name: 'Juan David Herrera',
      grades: {
        quimestre1: {
          parcial1: 8.2,
          parcial2: 8.4,
          examen: 8.0,
          final: 8.24,
        },
        quimestre2: {
          parcial1: 8.5,
          parcial2: 8.3,
          examen: 8.6,
          final: 8.44,
        },
        promedioFinal: 8.34,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '10B-026',
      name: 'Ana Paula Guerrero',
      grades: {
        quimestre1: {
          parcial1: 7.6,
          parcial2: 7.9,
          examen: 7.5,
          final: 7.70,
        },
        quimestre2: {
          parcial1: 7.8,
          parcial2: 8.1,
          examen: 7.9,
          final: 7.94,
        },
        promedioFinal: 7.82,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '10B-027',
      name: 'Martín Alejandro Vera',
      grades: {
        quimestre1: {
          parcial1: 9.1,
          parcial2: 8.9,
          examen: 9.0,
          final: 9.00,
        },
        quimestre2: {
          parcial1: 9.2,
          parcial2: 9.1,
          examen: 9.3,
          final: 9.18,
        },
        promedioFinal: 9.09,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '10B-028',
      name: 'Gabriela Fernanda Cárdenas',
      grades: {
        quimestre1: {
          parcial1: 8.0,
          parcial2: 8.2,
          examen: 7.8,
          final: 8.04,
        },
        quimestre2: {
          parcial1: 8.3,
          parcial2: 8.0,
          examen: 8.1,
          final: 8.14,
        },
        promedioFinal: 8.09,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '10B-029',
      name: 'Luis Fernando Molina',
      grades: {
        quimestre1: {
          parcial1: 6.9,
          parcial2: 7.2,
          examen: 7.0,
          final: 7.04,
        },
        quimestre2: {
          parcial1: 7.3,
          parcial2: 7.1,
          examen: 7.2,
          final: 7.20,
        },
        promedioFinal: 7.12,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '10B-030',
      name: 'Daniela Alejandra Torres',
      grades: {
        quimestre1: {
          parcial1: 8.7,
          parcial2: 8.5,
          examen: 8.9,
          final: 8.66,
        },
        quimestre2: {
          parcial1: 8.9,
          parcial2: 8.8,
          examen: 8.7,
          final: 8.82,
        },
        promedioFinal: 8.74,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '10B-031',
      name: 'Andrés Sebastián Vaca',
      grades: {
        quimestre1: {
          parcial1: 7.2,
          parcial2: 7.5,
          examen: 7.0,
          final: 7.28,
        },
        quimestre2: {
          parcial1: 7.6,
          parcial2: 7.4,
          examen: 7.8,
          final: 7.56,
        },
        promedioFinal: 7.42,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '10B-032',
      name: 'Renata Isabel Paredes',
      grades: {
        quimestre1: {
          parcial1: 9.5,
          parcial2: 9.3,
          examen: 9.6,
          final: 9.44,
        },
        quimestre2: {
          parcial1: 9.4,
          parcial2: 9.6,
          examen: 9.5,
          final: 9.50,
        },
        promedioFinal: 9.47,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '10B-033',
      name: 'Cristóbal Nicolás Salazar',
      grades: {
        quimestre1: {
          parcial1: 8.1,
          parcial2: 8.3,
          examen: 8.0,
          final: 8.16,
        },
        quimestre2: {
          parcial1: 8.2,
          parcial2: 8.4,
          examen: 8.3,
          final: 8.30,
        },
        promedioFinal: 8.23,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '10B-034',
      name: 'Alejandra Nicole Méndez',
      grades: {
        quimestre1: {
          parcial1: 7.7,
          parcial2: 7.9,
          examen: 7.6,
          final: 7.76,
        },
        quimestre2: {
          parcial1: 8.0,
          parcial2: 7.8,
          examen: 8.1,
          final: 7.94,
        },
        promedioFinal: 7.85,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '10B-035',
      name: 'José Miguel Espinoza',
      grades: {
        quimestre1: {
          parcial1: 8.6,
          parcial2: 8.8,
          examen: 8.4,
          final: 8.64,
        },
        quimestre2: {
          parcial1: 8.9,
          parcial2: 8.7,
          examen: 8.8,
          final: 8.80,
        },
        promedioFinal: 8.72,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

        {
      id: '10B-036',
      name: 'Paula Andrea Castillo',
      grades: {
        quimestre1: {
          parcial1: 8.3,
          parcial2: 8.1,
          examen: 8.2,
          final: 8.20,
        },
        quimestre2: {
          parcial1: 8.5,
          parcial2: 8.4,
          examen: 8.6,
          final: 8.48,
        },
        promedioFinal: 8.34,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '10B-037',
      name: 'Jorge Luis Acosta',
      grades: {
        quimestre1: {
          parcial1: 7.4,
          parcial2: 7.6,
          examen: 7.2,
          final: 7.44,
        },
        quimestre2: {
          parcial1: 7.7,
          parcial2: 7.5,
          examen: 7.6,
          final: 7.60,
        },
        promedioFinal: 7.52,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '10B-038',
      name: 'Micaela Fernanda Ortiz',
      grades: {
        quimestre1: {
          parcial1: 9.0,
          parcial2: 9.2,
          examen: 8.9,
          final: 9.06,
        },
        quimestre2: {
          parcial1: 9.1,
          parcial2: 9.3,
          examen: 9.0,
          final: 9.16,
        },
        promedioFinal: 9.11,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '10B-039',
      name: 'Diego Esteban Lema',
      grades: {
        quimestre1: {
          parcial1: 8.5,
          parcial2: 8.3,
          examen: 8.4,
          final: 8.42,
        },
        quimestre2: {
          parcial1: 8.6,
          parcial2: 8.8,
          examen: 8.5,
          final: 8.66,
        },
        promedioFinal: 8.54,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '10B-040',
      name: 'Carolina Belén Rojas',
      grades: {
        quimestre1: {
          parcial1: 6.7,
          parcial2: 6.9,
          examen: 6.5,
          final: 6.74,
        },
        quimestre2: {
          parcial1: 7.0,
          parcial2: 6.8,
          examen: 7.1,
          final: 6.94,
        },
        promedioFinal: 6.84,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

  ], 
    '10mo EGB - Paralelo C': [
    {
      id: '10C-001',
      name: 'Ariel Santillán Vega',
      grades: {
        quimestre1: {
          parcial1: 8.8,
          parcial2: 9.0,
          examen: 8.5,
          final: 8.82,
        },
        quimestre2: {
          parcial1: 9.1,
          parcial2: 8.7,
          examen: 9.0,
          final: 8.88,
        },
        promedioFinal: 8.85,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '10C-002',
      name: 'Camila Esperanza Ríos',
      grades: {
        quimestre1: {
          parcial1: 9.2,
          parcial2: 9.0,
          examen: 9.1,
          final: 9.08,
        },
        quimestre2: {
          parcial1: 9.3,
          parcial2: 9.0,
          examen: 9.2,
          final: 9.12,
        },
        promedioFinal: 9.10,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '10C-003',
      name: 'Dylan Javier Mendieta',
      grades: {
        quimestre1: {
          parcial1: 7.0,
          parcial2: 7.2,
          examen: 6.8,
          final: 7.08,
        },
        quimestre2: {
          parcial1: 7.4,
          parcial2: 7.0,
          examen: 7.2,
          final: 7.20,
        },
        promedioFinal: 7.14,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '10C-004',
      name: 'Valentina Sofía Cedeño',
      grades: {
        quimestre1: {
          parcial1: 8.4,
          parcial2: 8.7,
          examen: 8.5,
          final: 8.66,
        },
        quimestre2: {
          parcial1: 8.8,
          parcial2: 8.6,
          examen: 8.9,
          final: 8.74,
        },
        promedioFinal: 8.70,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '10C-005',
      name: 'Mateo Alejandro Ponce',
      grades: {
        quimestre1: {
          parcial1: 7.8,
          parcial2: 8.0,
          examen: 7.5,
          final: 7.82,
        },
        quimestre2: {
          parcial1: 8.1,
          parcial2: 7.9,
          examen: 8.0,
          final: 8.00,
        },
        promedioFinal: 7.91,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '10C-006',
      name: 'Sofía Emilia Andrade',
      grades: {
        quimestre1: {
          parcial1: 9.0,
          parcial2: 8.8,
          examen: 9.2,
          final: 8.98,
        },
        quimestre2: {
          parcial1: 9.1,
          parcial2: 9.3,
          examen: 9.0,
          final: 9.18,
        },
        promedioFinal: 9.08,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '10C-007',
      name: 'Sebastián Andrés Mera',
      grades: {
        quimestre1: {
          parcial1: 6.8,
          parcial2: 7.1,
          examen: 6.5,
          final: 6.94,
        },
        quimestre2: {
          parcial1: 7.0,
          parcial2: 7.3,
          examen: 6.9,
          final: 7.12,
        },
        promedioFinal: 7.03,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '10C-008',
      name: 'Isabella Nicole Ruiz',
      grades: {
        quimestre1: {
          parcial1: 8.9,
          parcial2: 9.1,
          examen: 8.8,
          final: 8.98,
        },
        quimestre2: {
          parcial1: 9.2,
          parcial2: 9.0,
          examen: 9.1,
          final: 9.08,
        },
        promedioFinal: 9.03,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '10C-009',
      name: 'Nicolás Javier León',
      grades: {
        quimestre1: {
          parcial1: 7.5,
          parcial2: 7.8,
          examen: 7.2,
          final: 7.55,
        },
        quimestre2: {
          parcial1: 7.9,
          parcial2: 8.0,
          examen: 7.6,
          final: 7.88,
        },
        promedioFinal: 7.72,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '10C-010',
      name: 'María José Zambrano',
      grades: {
        quimestre1: {
          parcial1: 9.4,
          parcial2: 9.2,
          examen: 9.5,
          final: 9.34,
        },
        quimestre2: {
          parcial1: 9.6,
          parcial2: 9.3,
          examen: 9.4,
          final: 9.44,
        },
        promedioFinal: 9.39,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

        {
      id: '10C-011',
      name: 'Juan David Herrera',
      grades: {
        quimestre1: {
          parcial1: 8.2,
          parcial2: 8.4,
          examen: 8.0,
          final: 8.24,
        },
        quimestre2: {
          parcial1: 8.5,
          parcial2: 8.3,
          examen: 8.6,
          final: 8.44,
        },
        promedioFinal: 8.34,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '10C-012',
      name: 'Ana Paula Guerrero',
      grades: {
        quimestre1: {
          parcial1: 7.6,
          parcial2: 7.9,
          examen: 7.5,
          final: 7.70,
        },
        quimestre2: {
          parcial1: 7.8,
          parcial2: 8.1,
          examen: 7.9,
          final: 7.94,
        },
        promedioFinal: 7.82,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '10C-013',
      name: 'Martín Alejandro Vera',
      grades: {
        quimestre1: {
          parcial1: 9.1,
          parcial2: 8.9,
          examen: 9.0,
          final: 9.00,
        },
        quimestre2: {
          parcial1: 9.2,
          parcial2: 9.1,
          examen: 9.3,
          final: 9.18,
        },
        promedioFinal: 9.09,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '10C-014',
      name: 'Gabriela Fernanda Cárdenas',
      grades: {
        quimestre1: {
          parcial1: 8.0,
          parcial2: 8.2,
          examen: 7.8,
          final: 8.04,
        },
        quimestre2: {
          parcial1: 8.3,
          parcial2: 8.0,
          examen: 8.1,
          final: 8.14,
        },
        promedioFinal: 8.09,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '10C-015',
      name: 'Luis Fernando Molina',
      grades: {
        quimestre1: {
          parcial1: 6.9,
          parcial2: 7.2,
          examen: 7.0,
          final: 7.04,
        },
        quimestre2: {
          parcial1: 7.3,
          parcial2: 7.1,
          examen: 7.2,
          final: 7.20,
        },
        promedioFinal: 7.12,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '10C-016',
      name: 'Daniela Alejandra Torres',
      grades: {
        quimestre1: {
          parcial1: 8.7,
          parcial2: 8.5,
          examen: 8.9,
          final: 8.66,
        },
        quimestre2: {
          parcial1: 8.9,
          parcial2: 8.8,
          examen: 8.7,
          final: 8.82,
        },
        promedioFinal: 8.74,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '10C-017',
      name: 'Andrés Sebastián Vaca',
      grades: {
        quimestre1: {
          parcial1: 7.2,
          parcial2: 7.5,
          examen: 7.0,
          final: 7.28,
        },
        quimestre2: {
          parcial1: 7.6,
          parcial2: 7.4,
          examen: 7.8,
          final: 7.56,
        },
        promedioFinal: 7.42,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '10C-018',
      name: 'Renata Isabel Paredes',
      grades: {
        quimestre1: {
          parcial1: 9.5,
          parcial2: 9.3,
          examen: 9.6,
          final: 9.44,
        },
        quimestre2: {
          parcial1: 9.4,
          parcial2: 9.6,
          examen: 9.5,
          final: 9.50,
        },
        promedioFinal: 9.47,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '10C-019',
      name: 'Cristóbal Nicolás Salazar',
      grades: {
        quimestre1: {
          parcial1: 8.1,
          parcial2: 8.3,
          examen: 8.0,
          final: 8.16,
        },
        quimestre2: {
          parcial1: 8.2,
          parcial2: 8.4,
          examen: 8.3,
          final: 8.30,
        },
        promedioFinal: 8.23,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '10C-020',
      name: 'Alejandra Nicole Méndez',
      grades: {
        quimestre1: {
          parcial1: 7.7,
          parcial2: 7.9,
          examen: 7.6,
          final: 7.76,
        },
        quimestre2: {
          parcial1: 8.0,
          parcial2: 7.8,
          examen: 8.1,
          final: 7.94,
        },
        promedioFinal: 7.85,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '10C-021',
      name: 'José Miguel Espinoza',
      grades: {
        quimestre1: {
          parcial1: 8.6,
          parcial2: 8.8,
          examen: 8.4,
          final: 8.64,
        },
        quimestre2: {
          parcial1: 8.9,
          parcial2: 8.7,
          examen: 8.8,
          final: 8.80,
        },
        promedioFinal: 8.72,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

        {
      id: '10C-022',
      name: 'Paula Andrea Castillo',
      grades: {
        quimestre1: {
          parcial1: 8.3,
          parcial2: 8.1,
          examen: 8.2,
          final: 8.20,
        },
        quimestre2: {
          parcial1: 8.5,
          parcial2: 8.4,
          examen: 8.6,
          final: 8.48,
        },
        promedioFinal: 8.34,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '10C-023',
      name: 'Jorge Luis Acosta',
      grades: {
        quimestre1: {
          parcial1: 7.4,
          parcial2: 7.6,
          examen: 7.2,
          final: 7.44,
        },
        quimestre2: {
          parcial1: 7.7,
          parcial2: 7.5,
          examen: 7.6,
          final: 7.60,
        },
        promedioFinal: 7.52,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '10C-024',
      name: 'Micaela Fernanda Ortiz',
      grades: {
        quimestre1: {
          parcial1: 9.0,
          parcial2: 9.2,
          examen: 8.9,
          final: 9.06,
        },
        quimestre2: {
          parcial1: 9.1,
          parcial2: 9.3,
          examen: 9.0,
          final: 9.16,
        },
        promedioFinal: 9.11,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '10C-025',
      name: 'Diego Esteban Lema',
      grades: {
        quimestre1: {
          parcial1: 8.5,
          parcial2: 8.3,
          examen: 8.4,
          final: 8.42,
        },
        quimestre2: {
          parcial1: 8.6,
          parcial2: 8.8,
          examen: 8.5,
          final: 8.66,
        },
        promedioFinal: 8.54,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '10C-026',
      name: 'Carolina Belén Rojas',
      grades: {
        quimestre1: {
          parcial1: 6.7,
          parcial2: 6.9,
          examen: 6.5,
          final: 6.74,
        },
        quimestre2: {
          parcial1: 7.0,
          parcial2: 6.8,
          examen: 7.1,
          final: 6.94,
        },
        promedioFinal: 6.84,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

        {
      id: '10C-027',
      name: 'Fernando Javier Rosero',
      grades: {
        quimestre1: {
          parcial1: 8.7,
          parcial2: 8.9,
          examen: 8.6,
          final: 8.76,
        },
        quimestre2: {
          parcial1: 8.8,
          parcial2: 8.7,
          examen: 8.9,
          final: 8.78,
        },
        promedioFinal: 8.77,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '10C-028',
      name: 'Luciana Sofía Paredes',
      grades: {
        quimestre1: {
          parcial1: 9.3,
          parcial2: 9.1,
          examen: 9.2,
          final: 9.20,
        },
        quimestre2: {
          parcial1: 9.4,
          parcial2: 9.2,
          examen: 9.3,
          final: 9.30,
        },
        promedioFinal: 9.25,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '10C-029',
      name: 'Ricardo Andrés Yánez',
      grades: {
        quimestre1: {
          parcial1: 7.9,
          parcial2: 8.1,
          examen: 7.8,
          final: 8.00,
        },
        quimestre2: {
          parcial1: 8.2,
          parcial2: 8.0,
          examen: 8.1,
          final: 8.08,
        },
        promedioFinal: 8.04,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '10C-030',
      name: 'Natalia Elizabeth Viteri',
      grades: {
        quimestre1: {
          parcial1: 8.8,
          parcial2: 8.6,
          examen: 8.7,
          final: 8.70,
        },
        quimestre2: {
          parcial1: 8.9,
          parcial2: 9.0,
          examen: 8.8,
          final: 8.92,
        },
        promedioFinal: 8.81,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '10C-031',
      name: 'Emmanuel David Cárdenas',
      grades: {
        quimestre1: {
          parcial1: 6.8,
          parcial2: 7.0,
          examen: 6.7,
          final: 6.86,
        },
        quimestre2: {
          parcial1: 7.2,
          parcial2: 7.0,
          examen: 7.1,
          final: 7.10,
        },
        promedioFinal: 6.98,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '10C-032',
      name: 'Victoria Alejandra Núñez',
      grades: {
        quimestre1: {
          parcial1: 9.6,
          parcial2: 9.4,
          examen: 9.5,
          final: 9.50,
        },
        quimestre2: {
          parcial1: 9.7,
          parcial2: 9.5,
          examen: 9.6,
          final: 9.60,
        },
        promedioFinal: 9.55,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

        {
      id: '10C-033',
      name: 'Mateo Sebastián Hidalgo',
      grades: {
        quimestre1: {
          parcial1: 8.1,
          parcial2: 8.4,
          examen: 8.2,
          final: 8.24,
        },
        quimestre2: {
          parcial1: 8.5,
          parcial2: 8.3,
          examen: 8.4,
          final: 8.40,
        },
        promedioFinal: 8.32,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '10C-034',
      name: 'Daniela Sofía Cabrera',
      grades: {
        quimestre1: {
          parcial1: 7.3,
          parcial2: 7.5,
          examen: 7.2,
          final: 7.36,
        },
        quimestre2: {
          parcial1: 7.6,
          parcial2: 7.8,
          examen: 7.5,
          final: 7.66,
        },
        promedioFinal: 7.51,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '10C-035',
      name: 'Alejandro José Villacís',
      grades: {
        quimestre1: {
          parcial1: 8.9,
          parcial2: 9.0,
          examen: 8.8,
          final: 8.92,
        },
        quimestre2: {
          parcial1: 9.0,
          parcial2: 8.8,
          examen: 9.1,
          final: 8.94,
        },
        promedioFinal: 8.93,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '10C-036',
      name: 'Emilia Fernanda Ponce',
      grades: {
        quimestre1: {
          parcial1: 7.7,
          parcial2: 7.9,
          examen: 7.6,
          final: 7.76,
        },
        quimestre2: {
          parcial1: 8.0,
          parcial2: 7.8,
          examen: 7.9,
          final: 7.90,
        },
        promedioFinal: 7.83,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '10C-037',
      name: 'Gabriel Andrés Salinas',
      grades: {
        quimestre1: {
          parcial1: 8.4,
          parcial2: 8.2,
          examen: 8.3,
          final: 8.30,
        },
        quimestre2: {
          parcial1: 8.6,
          parcial2: 8.5,
          examen: 8.4,
          final: 8.52,
        },
        promedioFinal: 8.41,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '10C-038',
      name: 'Isabel Cristina Mora',
      grades: {
        quimestre1: {
          parcial1: 9.1,
          parcial2: 9.3,
          examen: 9.0,
          final: 9.16,
        },
        quimestre2: {
          parcial1: 9.2,
          parcial2: 9.4,
          examen: 9.3,
          final: 9.30,
        },
        promedioFinal: 9.23,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '10C-039',
      name: 'Kevin Alexander Guamán',
      grades: {
        quimestre1: {
          parcial1: 6.5,
          parcial2: 6.8,
          examen: 6.4,
          final: 6.60,
        },
        quimestre2: {
          parcial1: 6.9,
          parcial2: 6.7,
          examen: 6.8,
          final: 6.80,
        },
        promedioFinal: 6.70,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '10C-040',
      name: 'Mónica Valentina Cobo',
      grades: {
        quimestre1: {
          parcial1: 8.6,
          parcial2: 8.8,
          examen: 8.7,
          final: 8.70,
        },
        quimestre2: {
          parcial1: 8.9,
          parcial2: 8.7,
          examen: 8.8,
          final: 8.80,
        },
        promedioFinal: 8.75,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    
    },
  
  ],

    '10mo EGB - Paralelo D': [
    {
      id: '10D-001',
      name: 'Bruno Alejandro Díaz',
      grades: {
        quimestre1: {
          parcial1: 8.1,
          parcial2: 8.3,
          examen: 8.0,
          final: 8.18,
        },
        quimestre2: {
          parcial1: 8.4,
          parcial2: 8.2,
          examen: 8.3,
          final: 8.28,
        },
        promedioFinal: 8.23,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '10D-002',
      name: 'Elena Sofía Cisneros',
      grades: {
        quimestre1: {
          parcial1: 6.5,
          parcial2: 6.8,
          examen: 6.4,
          final: 6.62,
        },
        quimestre2: {
          parcial1: 6.9,
          parcial2: 6.7,
          examen: 6.8,
          final: 6.80,
        },
        promedioFinal: 6.71,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '10D-003',
      name: 'Ignacio Javier Paredes',
      grades: {
        quimestre1: {
          parcial1: 9.4,
          parcial2: 9.2,
          examen: 9.3,
          final: 9.28,
        },
        quimestre2: {
          parcial1: 9.5,
          parcial2: 9.3,
          examen: 9.4,
          final: 9.40,
        },
        promedioFinal: 9.34,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '10D-004',
      name: 'Mariana Belén Tapia',
      grades: {
        quimestre1: {
          parcial1: 8.7,
          parcial2: 8.5,
          examen: 8.6,
          final: 8.60,
        },
        quimestre2: {
          parcial1: 8.8,
          parcial2: 8.6,
          examen: 8.7,
          final: 8.68,
        },
        promedioFinal: 8.64,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '10D-005',
      name: 'Tomás Alejandro Lara',
      grades: {
        quimestre1: {
          parcial1: 7.6,
          parcial2: 7.8,
          examen: 7.5,
          final: 7.70,
        },
        quimestre2: {
          parcial1: 7.9,
          parcial2: 8.0,
          examen: 7.7,
          final: 7.88,
        },
        promedioFinal: 7.79,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '10D-006',
      name: 'Paula Andrea Villamar',
      grades: {
        quimestre1: {
          parcial1: 9.0,
          parcial2: 9.2,
          examen: 9.1,
          final: 9.12,
        },
        quimestre2: {
          parcial1: 9.1,
          parcial2: 9.3,
          examen: 9.2,
          final: 9.24,
        },
        promedioFinal: 9.18,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '10D-007',
      name: 'Samuel Esteban Ortiz',
      grades: {
        quimestre1: {
          parcial1: 7.1,
          parcial2: 7.3,
          examen: 7.0,
          final: 7.20,
        },
        quimestre2: {
          parcial1: 7.5,
          parcial2: 7.2,
          examen: 7.4,
          final: 7.36,
        },
        promedioFinal: 7.28,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '10D-008',
      name: 'Renata Nicole Flores',
      grades: {
        quimestre1: {
          parcial1: 8.8,
          parcial2: 8.9,
          examen: 8.7,
          final: 8.82,
        },
        quimestre2: {
          parcial1: 9.0,
          parcial2: 8.8,
          examen: 8.9,
          final: 8.90,
        },
        promedioFinal: 8.86,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '10D-009',
      name: 'David Andrés Cárdenas',
      grades: {
        quimestre1: {
          parcial1: 8.0,
          parcial2: 7.8,
          examen: 7.9,
          final: 7.90,
        },
        quimestre2: {
          parcial1: 8.2,
          parcial2: 8.0,
          examen: 8.1,
          final: 8.10,
        },
        promedioFinal: 8.00,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '10D-010',
      name: 'Valeria Isabel Molina',
      grades: {
        quimestre1: {
          parcial1: 9.3,
          parcial2: 9.1,
          examen: 9.2,
          final: 9.18,
        },
        quimestre2: {
          parcial1: 9.4,
          parcial2: 9.2,
          examen: 9.3,
          final: 9.30,
        },
        promedioFinal: 9.24,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

        {
      id: '10D-011',
      name: 'Joaquín Andrés Salazar',
      grades: {
        quimestre1: {
          parcial1: 8.2,
          parcial2: 8.4,
          examen: 8.0,
          final: 8.24,
        },
        quimestre2: {
          parcial1: 8.5,
          parcial2: 8.3,
          examen: 8.4,
          final: 8.42,
        },
        promedioFinal: 8.33,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '10D-012',
      name: 'Isabella Doménica Paredes',
      grades: {
        quimestre1: {
          parcial1: 9.1,
          parcial2: 9.3,
          examen: 9.0,
          final: 9.18,
        },
        quimestre2: {
          parcial1: 9.2,
          parcial2: 9.4,
          examen: 9.3,
          final: 9.32,
        },
        promedioFinal: 9.25,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '10D-013',
      name: 'Andrés Felipe Mora',
      grades: {
        quimestre1: {
          parcial1: 7.3,
          parcial2: 7.5,
          examen: 7.1,
          final: 7.36,
        },
        quimestre2: {
          parcial1: 7.6,
          parcial2: 7.4,
          examen: 7.5,
          final: 7.50,
        },
        promedioFinal: 7.43,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '10D-014',
      name: 'Gabriela Fernanda León',
      grades: {
        quimestre1: {
          parcial1: 8.6,
          parcial2: 8.8,
          examen: 8.5,
          final: 8.68,
        },
        quimestre2: {
          parcial1: 8.9,
          parcial2: 8.7,
          examen: 8.8,
          final: 8.80,
        },
        promedioFinal: 8.74,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

     {
      id: '10D-015',
      name: 'Ariel Santillán Vega',
      grades: {
        quimestre1: {
          parcial1: 8.8,
          parcial2: 9.0,
          examen: 8.5,
          final: 8.82,
        },
        quimestre2: {
          parcial1: 9.1,
          parcial2: 8.7,
          examen: 9.0,
          final: 8.88,
        },
        promedioFinal: 8.85,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '10D-016',
      name: 'Camila Esperanza Ríos',
      grades: {
        quimestre1: {
          parcial1: 9.2,
          parcial2: 9.0,
          examen: 9.1,
          final: 9.08,
        },
        quimestre2: {
          parcial1: 9.3,
          parcial2: 9.0,
          examen: 9.2,
          final: 9.12,
        },
        promedioFinal: 9.10,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '10D-017',
      name: 'Dylan Javier Mendieta',
      grades: {
        quimestre1: {
          parcial1: 7.0,
          parcial2: 7.2,
          examen: 6.8,
          final: 7.08,
        },
        quimestre2: {
          parcial1: 7.4,
          parcial2: 7.0,
          examen: 7.2,
          final: 7.20,
        },
        promedioFinal: 7.14,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '10D-018',
      name: 'Valentina Sofía Cedeño',
      grades: {
        quimestre1: {
          parcial1: 8.4,
          parcial2: 8.7,
          examen: 8.5,
          final: 8.66,
        },
        quimestre2: {
          parcial1: 8.8,
          parcial2: 8.6,
          examen: 8.9,
          final: 8.74,
        },
        promedioFinal: 8.70,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '10D-019',
      name: 'Mateo Alejandro Ponce',
      grades: {
        quimestre1: {
          parcial1: 7.8,
          parcial2: 8.0,
          examen: 7.5,
          final: 7.82,
        },
        quimestre2: {
          parcial1: 8.1,
          parcial2: 7.9,
          examen: 8.0,
          final: 8.00,
        },
        promedioFinal: 7.91,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '10D-020',
      name: 'Sofía Emilia Andrade',
      grades: {
        quimestre1: {
          parcial1: 9.0,
          parcial2: 8.8,
          examen: 9.2,
          final: 8.98,
        },
        quimestre2: {
          parcial1: 9.1,
          parcial2: 9.3,
          examen: 9.0,
          final: 9.18,
        },
        promedioFinal: 9.08,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '10D-021',
      name: 'Sebastián Andrés Mera',
      grades: {
        quimestre1: {
          parcial1: 6.8,
          parcial2: 7.1,
          examen: 6.5,
          final: 6.94,
        },
        quimestre2: {
          parcial1: 7.0,
          parcial2: 7.3,
          examen: 6.9,
          final: 7.12,
        },
        promedioFinal: 7.03,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '10D-022',
      name: 'Isabella Nicole Ruiz',
      grades: {
        quimestre1: {
          parcial1: 8.9,
          parcial2: 9.1,
          examen: 8.8,
          final: 8.98,
        },
        quimestre2: {
          parcial1: 9.2,
          parcial2: 9.0,
          examen: 9.1,
          final: 9.08,
        },
        promedioFinal: 9.03,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '10D-023',
      name: 'Nicolás Javier León',
      grades: {
        quimestre1: {
          parcial1: 7.5,
          parcial2: 7.8,
          examen: 7.2,
          final: 7.55,
        },
        quimestre2: {
          parcial1: 7.9,
          parcial2: 8.0,
          examen: 7.6,
          final: 7.88,
        },
        promedioFinal: 7.72,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '10D-024',
      name: 'María José Zambrano',
      grades: {
        quimestre1: {
          parcial1: 9.4,
          parcial2: 9.2,
          examen: 9.5,
          final: 9.34,
        },
        quimestre2: {
          parcial1: 9.6,
          parcial2: 9.3,
          examen: 9.4,
          final: 9.44,
        },
        promedioFinal: 9.39,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

        {
      id: '10D-025',
      name: 'Juan David Herrera',
      grades: {
        quimestre1: {
          parcial1: 8.2,
          parcial2: 8.4,
          examen: 8.0,
          final: 8.24,
        },
        quimestre2: {
          parcial1: 8.5,
          parcial2: 8.3,
          examen: 8.6,
          final: 8.44,
        },
        promedioFinal: 8.34,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '10D-026',
      name: 'Ana Paula Guerrero',
      grades: {
        quimestre1: {
          parcial1: 7.6,
          parcial2: 7.9,
          examen: 7.5,
          final: 7.70,
        },
        quimestre2: {
          parcial1: 7.8,
          parcial2: 8.1,
          examen: 7.9,
          final: 7.94,
        },
        promedioFinal: 7.82,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '10D-027',
      name: 'Martín Alejandro Vera',
      grades: {
        quimestre1: {
          parcial1: 9.1,
          parcial2: 8.9,
          examen: 9.0,
          final: 9.00,
        },
        quimestre2: {
          parcial1: 9.2,
          parcial2: 9.1,
          examen: 9.3,
          final: 9.18,
        },
        promedioFinal: 9.09,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '10D-028',
      name: 'Gabriela Fernanda Cárdenas',
      grades: {
        quimestre1: {
          parcial1: 8.0,
          parcial2: 8.2,
          examen: 7.8,
          final: 8.04,
        },
        quimestre2: {
          parcial1: 8.3,
          parcial2: 8.0,
          examen: 8.1,
          final: 8.14,
        },
        promedioFinal: 8.09,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '10D-029',
      name: 'Luis Fernando Molina',
      grades: {
        quimestre1: {
          parcial1: 6.9,
          parcial2: 7.2,
          examen: 7.0,
          final: 7.04,
        },
        quimestre2: {
          parcial1: 7.3,
          parcial2: 7.1,
          examen: 7.2,
          final: 7.20,
        },
        promedioFinal: 7.12,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '10D-030',
      name: 'Daniela Alejandra Torres',
      grades: {
        quimestre1: {
          parcial1: 8.7,
          parcial2: 8.5,
          examen: 8.9,
          final: 8.66,
        },
        quimestre2: {
          parcial1: 8.9,
          parcial2: 8.8,
          examen: 8.7,
          final: 8.82,
        },
        promedioFinal: 8.74,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '10D-031',
      name: 'Andrés Sebastián Vaca',
      grades: {
        quimestre1: {
          parcial1: 7.2,
          parcial2: 7.5,
          examen: 7.0,
          final: 7.28,
        },
        quimestre2: {
          parcial1: 7.6,
          parcial2: 7.4,
          examen: 7.8,
          final: 7.56,
        },
        promedioFinal: 7.42,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '10D-032',
      name: 'Renata Isabel Paredes',
      grades: {
        quimestre1: {
          parcial1: 9.5,
          parcial2: 9.3,
          examen: 9.6,
          final: 9.44,
        },
        quimestre2: {
          parcial1: 9.4,
          parcial2: 9.6,
          examen: 9.5,
          final: 9.50,
        },
        promedioFinal: 9.47,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '10D-033',
      name: 'Cristóbal Nicolás Salazar',
      grades: {
        quimestre1: {
          parcial1: 8.1,
          parcial2: 8.3,
          examen: 8.0,
          final: 8.16,
        },
        quimestre2: {
          parcial1: 8.2,
          parcial2: 8.4,
          examen: 8.3,
          final: 8.30,
        },
        promedioFinal: 8.23,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '10D-034',
      name: 'Alejandra Nicole Méndez',
      grades: {
        quimestre1: {
          parcial1: 7.7,
          parcial2: 7.9,
          examen: 7.6,
          final: 7.76,
        },
        quimestre2: {
          parcial1: 8.0,
          parcial2: 7.8,
          examen: 8.1,
          final: 7.94,
        },
        promedioFinal: 7.85,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '10D-035',
      name: 'José Miguel Espinoza',
      grades: {
        quimestre1: {
          parcial1: 8.6,
          parcial2: 8.8,
          examen: 8.4,
          final: 8.64,
        },
        quimestre2: {
          parcial1: 8.9,
          parcial2: 8.7,
          examen: 8.8,
          final: 8.80,
        },
        promedioFinal: 8.72,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

        {
      id: '10D-036',
      name: 'Paula Andrea Castillo',
      grades: {
        quimestre1: {
          parcial1: 8.3,
          parcial2: 8.1,
          examen: 8.2,
          final: 8.20,
        },
        quimestre2: {
          parcial1: 8.5,
          parcial2: 8.4,
          examen: 8.6,
          final: 8.48,
        },
        promedioFinal: 8.34,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '10D-037',
      name: 'Jorge Luis Acosta',
      grades: {
        quimestre1: {
          parcial1: 7.4,
          parcial2: 7.6,
          examen: 7.2,
          final: 7.44,
        },
        quimestre2: {
          parcial1: 7.7,
          parcial2: 7.5,
          examen: 7.6,
          final: 7.60,
        },
        promedioFinal: 7.52,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '10D-038',
      name: 'Micaela Fernanda Ortiz',
      grades: {
        quimestre1: {
          parcial1: 9.0,
          parcial2: 9.2,
          examen: 8.9,
          final: 9.06,
        },
        quimestre2: {
          parcial1: 9.1,
          parcial2: 9.3,
          examen: 9.0,
          final: 9.16,
        },
        promedioFinal: 9.11,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '10D-039',
      name: 'Diego Esteban Lema',
      grades: {
        quimestre1: {
          parcial1: 8.5,
          parcial2: 8.3,
          examen: 8.4,
          final: 8.42,
        },
        quimestre2: {
          parcial1: 8.6,
          parcial2: 8.8,
          examen: 8.5,
          final: 8.66,
        },
        promedioFinal: 8.54,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '10D-040',
      name: 'Carolina Belén Rojas',
      grades: {
        quimestre1: {
          parcial1: 6.7,
          parcial2: 6.9,
          examen: 6.5,
          final: 6.74,
        },
        quimestre2: {
          parcial1: 7.0,
          parcial2: 6.8,
          examen: 7.1,
          final: 6.94,
        },
        promedioFinal: 6.84,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

  ],   
  
    '1ro BGU - Paralelo A': [
    {
      id: '1A-001',
      name: 'Ariel Santillán Vega',
      grades: {
        quimestre1: {
          parcial1: 8.8,
          parcial2: 9.0,
          examen: 8.5,
          final: 8.82,
        },
        quimestre2: {
          parcial1: 9.1,
          parcial2: 8.7,
          examen: 9.0,
          final: 8.88,
        },
        promedioFinal: 8.85,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '1A-002',
      name: 'Camila Esperanza Ríos',
      grades: {
        quimestre1: {
          parcial1: 9.2,
          parcial2: 9.0,
          examen: 9.1,
          final: 9.08,
        },
        quimestre2: {
          parcial1: 9.3,
          parcial2: 9.0,
          examen: 9.2,
          final: 9.12,
        },
        promedioFinal: 9.10,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '1A-003',
      name: 'Dylan Javier Mendieta',
      grades: {
        quimestre1: {
          parcial1: 7.0,
          parcial2: 7.2,
          examen: 6.8,
          final: 7.08,
        },
        quimestre2: {
          parcial1: 7.4,
          parcial2: 7.0,
          examen: 7.2,
          final: 7.20,
        },
        promedioFinal: 7.14,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '1A-004',
      name: 'Valentina Sofía Cedeño',
      grades: {
        quimestre1: {
          parcial1: 8.4,
          parcial2: 8.7,
          examen: 8.5,
          final: 8.66,
        },
        quimestre2: {
          parcial1: 8.8,
          parcial2: 8.6,
          examen: 8.9,
          final: 8.74,
        },
        promedioFinal: 8.70,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '1A-005',
      name: 'Mateo Alejandro Ponce',
      grades: {
        quimestre1: {
          parcial1: 7.8,
          parcial2: 8.0,
          examen: 7.5,
          final: 7.82,
        },
        quimestre2: {
          parcial1: 8.1,
          parcial2: 7.9,
          examen: 8.0,
          final: 8.00,
        },
        promedioFinal: 7.91,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '1A-006',
      name: 'Sofía Emilia Andrade',
      grades: {
        quimestre1: {
          parcial1: 9.0,
          parcial2: 8.8,
          examen: 9.2,
          final: 8.98,
        },
        quimestre2: {
          parcial1: 9.1,
          parcial2: 9.3,
          examen: 9.0,
          final: 9.18,
        },
        promedioFinal: 9.08,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '1A-007',
      name: 'Sebastián Andrés Mera',
      grades: {
        quimestre1: {
          parcial1: 6.8,
          parcial2: 7.1,
          examen: 6.5,
          final: 6.94,
        },
        quimestre2: {
          parcial1: 7.0,
          parcial2: 7.3,
          examen: 6.9,
          final: 7.12,
        },
        promedioFinal: 7.03,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '1A-008',
      name: 'Isabella Nicole Ruiz',
      grades: {
        quimestre1: {
          parcial1: 8.9,
          parcial2: 9.1,
          examen: 8.8,
          final: 8.98,
        },
        quimestre2: {
          parcial1: 9.2,
          parcial2: 9.0,
          examen: 9.1,
          final: 9.08,
        },
        promedioFinal: 9.03,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '1A-009',
      name: 'Nicolás Javier León',
      grades: {
        quimestre1: {
          parcial1: 7.5,
          parcial2: 7.8,
          examen: 7.2,
          final: 7.55,
        },
        quimestre2: {
          parcial1: 7.9,
          parcial2: 8.0,
          examen: 7.6,
          final: 7.88,
        },
        promedioFinal: 7.72,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '1A-010',
      name: 'María José Zambrano',
      grades: {
        quimestre1: {
          parcial1: 9.4,
          parcial2: 9.2,
          examen: 9.5,
          final: 9.34,
        },
        quimestre2: {
          parcial1: 9.6,
          parcial2: 9.3,
          examen: 9.4,
          final: 9.44,
        },
        promedioFinal: 9.39,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

        {
      id: '1A-011',
      name: 'Juan David Herrera',
      grades: {
        quimestre1: {
          parcial1: 8.2,
          parcial2: 8.4,
          examen: 8.0,
          final: 8.24,
        },
        quimestre2: {
          parcial1: 8.5,
          parcial2: 8.3,
          examen: 8.6,
          final: 8.44,
        },
        promedioFinal: 8.34,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '1A-012',
      name: 'Ana Paula Guerrero',
      grades: {
        quimestre1: {
          parcial1: 7.6,
          parcial2: 7.9,
          examen: 7.5,
          final: 7.70,
        },
        quimestre2: {
          parcial1: 7.8,
          parcial2: 8.1,
          examen: 7.9,
          final: 7.94,
        },
        promedioFinal: 7.82,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '1A-013',
      name: 'Martín Alejandro Vera',
      grades: {
        quimestre1: {
          parcial1: 9.1,
          parcial2: 8.9,
          examen: 9.0,
          final: 9.00,
        },
        quimestre2: {
          parcial1: 9.2,
          parcial2: 9.1,
          examen: 9.3,
          final: 9.18,
        },
        promedioFinal: 9.09,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '1A-014',
      name: 'Gabriela Fernanda Cárdenas',
      grades: {
        quimestre1: {
          parcial1: 8.0,
          parcial2: 8.2,
          examen: 7.8,
          final: 8.04,
        },
        quimestre2: {
          parcial1: 8.3,
          parcial2: 8.0,
          examen: 8.1,
          final: 8.14,
        },
        promedioFinal: 8.09,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '1A-015',
      name: 'Luis Fernando Molina',
      grades: {
        quimestre1: {
          parcial1: 6.9,
          parcial2: 7.2,
          examen: 7.0,
          final: 7.04,
        },
        quimestre2: {
          parcial1: 7.3,
          parcial2: 7.1,
          examen: 7.2,
          final: 7.20,
        },
        promedioFinal: 7.12,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '1A-016',
      name: 'Daniela Alejandra Torres',
      grades: {
        quimestre1: {
          parcial1: 8.7,
          parcial2: 8.5,
          examen: 8.9,
          final: 8.66,
        },
        quimestre2: {
          parcial1: 8.9,
          parcial2: 8.8,
          examen: 8.7,
          final: 8.82,
        },
        promedioFinal: 8.74,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '1A-017',
      name: 'Andrés Sebastián Vaca',
      grades: {
        quimestre1: {
          parcial1: 7.2,
          parcial2: 7.5,
          examen: 7.0,
          final: 7.28,
        },
        quimestre2: {
          parcial1: 7.6,
          parcial2: 7.4,
          examen: 7.8,
          final: 7.56,
        },
        promedioFinal: 7.42,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '1A-018',
      name: 'Renata Isabel Paredes',
      grades: {
        quimestre1: {
          parcial1: 9.5,
          parcial2: 9.3,
          examen: 9.6,
          final: 9.44,
        },
        quimestre2: {
          parcial1: 9.4,
          parcial2: 9.6,
          examen: 9.5,
          final: 9.50,
        },
        promedioFinal: 9.47,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '1A-019',
      name: 'Cristóbal Nicolás Salazar',
      grades: {
        quimestre1: {
          parcial1: 8.1,
          parcial2: 8.3,
          examen: 8.0,
          final: 8.16,
        },
        quimestre2: {
          parcial1: 8.2,
          parcial2: 8.4,
          examen: 8.3,
          final: 8.30,
        },
        promedioFinal: 8.23,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '1A-020',
      name: 'Alejandra Nicole Méndez',
      grades: {
        quimestre1: {
          parcial1: 7.7,
          parcial2: 7.9,
          examen: 7.6,
          final: 7.76,
        },
        quimestre2: {
          parcial1: 8.0,
          parcial2: 7.8,
          examen: 8.1,
          final: 7.94,
        },
        promedioFinal: 7.85,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '1A-021',
      name: 'José Miguel Espinoza',
      grades: {
        quimestre1: {
          parcial1: 8.6,
          parcial2: 8.8,
          examen: 8.4,
          final: 8.64,
        },
        quimestre2: {
          parcial1: 8.9,
          parcial2: 8.7,
          examen: 8.8,
          final: 8.80,
        },
        promedioFinal: 8.72,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

        {
      id: '1A-022',
      name: 'Paula Andrea Castillo',
      grades: {
        quimestre1: {
          parcial1: 8.3,
          parcial2: 8.1,
          examen: 8.2,
          final: 8.20,
        },
        quimestre2: {
          parcial1: 8.5,
          parcial2: 8.4,
          examen: 8.6,
          final: 8.48,
        },
        promedioFinal: 8.34,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '1A-023',
      name: 'Jorge Luis Acosta',
      grades: {
        quimestre1: {
          parcial1: 7.4,
          parcial2: 7.6,
          examen: 7.2,
          final: 7.44,
        },
        quimestre2: {
          parcial1: 7.7,
          parcial2: 7.5,
          examen: 7.6,
          final: 7.60,
        },
        promedioFinal: 7.52,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '1A-024',
      name: 'Micaela Fernanda Ortiz',
      grades: {
        quimestre1: {
          parcial1: 9.0,
          parcial2: 9.2,
          examen: 8.9,
          final: 9.06,
        },
        quimestre2: {
          parcial1: 9.1,
          parcial2: 9.3,
          examen: 9.0,
          final: 9.16,
        },
        promedioFinal: 9.11,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '1A-025',
      name: 'Diego Esteban Lema',
      grades: {
        quimestre1: {
          parcial1: 8.5,
          parcial2: 8.3,
          examen: 8.4,
          final: 8.42,
        },
        quimestre2: {
          parcial1: 8.6,
          parcial2: 8.8,
          examen: 8.5,
          final: 8.66,
        },
        promedioFinal: 8.54,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '1A-026',
      name: 'Carolina Belén Rojas',
      grades: {
        quimestre1: {
          parcial1: 6.7,
          parcial2: 6.9,
          examen: 6.5,
          final: 6.74,
        },
        quimestre2: {
          parcial1: 7.0,
          parcial2: 6.8,
          examen: 7.1,
          final: 6.94,
        },
        promedioFinal: 6.84,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

        {
      id: '1A-027',
      name: 'Fernando Javier Rosero',
      grades: {
        quimestre1: {
          parcial1: 8.7,
          parcial2: 8.9,
          examen: 8.6,
          final: 8.76,
        },
        quimestre2: {
          parcial1: 8.8,
          parcial2: 8.7,
          examen: 8.9,
          final: 8.78,
        },
        promedioFinal: 8.77,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '1A-028',
      name: 'Luciana Sofía Paredes',
      grades: {
        quimestre1: {
          parcial1: 9.3,
          parcial2: 9.1,
          examen: 9.2,
          final: 9.20,
        },
        quimestre2: {
          parcial1: 9.4,
          parcial2: 9.2,
          examen: 9.3,
          final: 9.30,
        },
        promedioFinal: 9.25,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '1A-029',
      name: 'Ricardo Andrés Yánez',
      grades: {
        quimestre1: {
          parcial1: 7.9,
          parcial2: 8.1,
          examen: 7.8,
          final: 8.00,
        },
        quimestre2: {
          parcial1: 8.2,
          parcial2: 8.0,
          examen: 8.1,
          final: 8.08,
        },
        promedioFinal: 8.04,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '1A-030',
      name: 'Natalia Elizabeth Viteri',
      grades: {
        quimestre1: {
          parcial1: 8.8,
          parcial2: 8.6,
          examen: 8.7,
          final: 8.70,
        },
        quimestre2: {
          parcial1: 8.9,
          parcial2: 9.0,
          examen: 8.8,
          final: 8.92,
        },
        promedioFinal: 8.81,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '1A-031',
      name: 'Emmanuel David Cárdenas',
      grades: {
        quimestre1: {
          parcial1: 6.8,
          parcial2: 7.0,
          examen: 6.7,
          final: 6.86,
        },
        quimestre2: {
          parcial1: 7.2,
          parcial2: 7.0,
          examen: 7.1,
          final: 7.10,
        },
        promedioFinal: 6.98,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '1A-032',
      name: 'Victoria Alejandra Núñez',
      grades: {
        quimestre1: {
          parcial1: 9.6,
          parcial2: 9.4,
          examen: 9.5,
          final: 9.50,
        },
        quimestre2: {
          parcial1: 9.7,
          parcial2: 9.5,
          examen: 9.6,
          final: 9.60,
        },
        promedioFinal: 9.55,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

        {
      id: '1A-033',
      name: 'Mateo Sebastián Hidalgo',
      grades: {
        quimestre1: {
          parcial1: 8.1,
          parcial2: 8.4,
          examen: 8.2,
          final: 8.24,
        },
        quimestre2: {
          parcial1: 8.5,
          parcial2: 8.3,
          examen: 8.4,
          final: 8.40,
        },
        promedioFinal: 8.32,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '1A-034',
      name: 'Daniela Sofía Cabrera',
      grades: {
        quimestre1: {
          parcial1: 7.3,
          parcial2: 7.5,
          examen: 7.2,
          final: 7.36,
        },
        quimestre2: {
          parcial1: 7.6,
          parcial2: 7.8,
          examen: 7.5,
          final: 7.66,
        },
        promedioFinal: 7.51,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '1A-035',
      name: 'Alejandro José Villacís',
      grades: {
        quimestre1: {
          parcial1: 8.9,
          parcial2: 9.0,
          examen: 8.8,
          final: 8.92,
        },
        quimestre2: {
          parcial1: 9.0,
          parcial2: 8.8,
          examen: 9.1,
          final: 8.94,
        },
        promedioFinal: 8.93,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '1A-036',
      name: 'Emilia Fernanda Ponce',
      grades: {
        quimestre1: {
          parcial1: 7.7,
          parcial2: 7.9,
          examen: 7.6,
          final: 7.76,
        },
        quimestre2: {
          parcial1: 8.0,
          parcial2: 7.8,
          examen: 7.9,
          final: 7.90,
        },
        promedioFinal: 7.83,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '1A-037',
      name: 'Gabriel Andrés Salinas',
      grades: {
        quimestre1: {
          parcial1: 8.4,
          parcial2: 8.2,
          examen: 8.3,
          final: 8.30,
        },
        quimestre2: {
          parcial1: 8.6,
          parcial2: 8.5,
          examen: 8.4,
          final: 8.52,
        },
        promedioFinal: 8.41,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '1A-038',
      name: 'Isabel Cristina Mora',
      grades: {
        quimestre1: {
          parcial1: 9.1,
          parcial2: 9.3,
          examen: 9.0,
          final: 9.16,
        },
        quimestre2: {
          parcial1: 9.2,
          parcial2: 9.4,
          examen: 9.3,
          final: 9.30,
        },
        promedioFinal: 9.23,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '1A-039',
      name: 'Kevin Alexander Guamán',
      grades: {
        quimestre1: {
          parcial1: 6.5,
          parcial2: 6.8,
          examen: 6.4,
          final: 6.60,
        },
        quimestre2: {
          parcial1: 6.9,
          parcial2: 6.7,
          examen: 6.8,
          final: 6.80,
        },
        promedioFinal: 6.70,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '1A-040',
      name: 'Mónica Valentina Cobo',
      grades: {
        quimestre1: {
          parcial1: 8.6,
          parcial2: 8.8,
          examen: 8.7,
          final: 8.70,
        },
        quimestre2: {
          parcial1: 8.9,
          parcial2: 8.7,
          examen: 8.8,
          final: 8.80,
        },
        promedioFinal: 8.75,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },
  ],

    '1ro BGU - Paralelo B': [
    {
      id: '1B-001',
      name: 'Bruno Alejandro Díaz',
      grades: {
        quimestre1: {
          parcial1: 8.1,
          parcial2: 8.3,
          examen: 8.0,
          final: 8.18,
        },
        quimestre2: {
          parcial1: 8.4,
          parcial2: 8.2,
          examen: 8.3,
          final: 8.28,
        },
        promedioFinal: 8.23,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '1B-002',
      name: 'Elena Sofía Cisneros',
      grades: {
        quimestre1: {
          parcial1: 6.5,
          parcial2: 6.8,
          examen: 6.4,
          final: 6.62,
        },
        quimestre2: {
          parcial1: 6.9,
          parcial2: 6.7,
          examen: 6.8,
          final: 6.80,
        },
        promedioFinal: 6.71,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '1B-003',
      name: 'Ignacio Javier Paredes',
      grades: {
        quimestre1: {
          parcial1: 9.4,
          parcial2: 9.2,
          examen: 9.3,
          final: 9.28,
        },
        quimestre2: {
          parcial1: 9.5,
          parcial2: 9.3,
          examen: 9.4,
          final: 9.40,
        },
        promedioFinal: 9.34,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '1B-004',
      name: 'Mariana Belén Tapia',
      grades: {
        quimestre1: {
          parcial1: 8.7,
          parcial2: 8.5,
          examen: 8.6,
          final: 8.60,
        },
        quimestre2: {
          parcial1: 8.8,
          parcial2: 8.6,
          examen: 8.7,
          final: 8.68,
        },
        promedioFinal: 8.64,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '1B-005',
      name: 'Tomás Alejandro Lara',
      grades: {
        quimestre1: {
          parcial1: 7.6,
          parcial2: 7.8,
          examen: 7.5,
          final: 7.70,
        },
        quimestre2: {
          parcial1: 7.9,
          parcial2: 8.0,
          examen: 7.7,
          final: 7.88,
        },
        promedioFinal: 7.79,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '1B-006',
      name: 'Paula Andrea Villamar',
      grades: {
        quimestre1: {
          parcial1: 9.0,
          parcial2: 9.2,
          examen: 9.1,
          final: 9.12,
        },
        quimestre2: {
          parcial1: 9.1,
          parcial2: 9.3,
          examen: 9.2,
          final: 9.24,
        },
        promedioFinal: 9.18,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '1B-007',
      name: 'Samuel Esteban Ortiz',
      grades: {
        quimestre1: {
          parcial1: 7.1,
          parcial2: 7.3,
          examen: 7.0,
          final: 7.20,
        },
        quimestre2: {
          parcial1: 7.5,
          parcial2: 7.2,
          examen: 7.4,
          final: 7.36,
        },
        promedioFinal: 7.28,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '1B-008',
      name: 'Renata Nicole Flores',
      grades: {
        quimestre1: {
          parcial1: 8.8,
          parcial2: 8.9,
          examen: 8.7,
          final: 8.82,
        },
        quimestre2: {
          parcial1: 9.0,
          parcial2: 8.8,
          examen: 8.9,
          final: 8.90,
        },
        promedioFinal: 8.86,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '1B-009',
      name: 'David Andrés Cárdenas',
      grades: {
        quimestre1: {
          parcial1: 8.0,
          parcial2: 7.8,
          examen: 7.9,
          final: 7.90,
        },
        quimestre2: {
          parcial1: 8.2,
          parcial2: 8.0,
          examen: 8.1,
          final: 8.10,
        },
        promedioFinal: 8.00,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '1B-010',
      name: 'Valeria Isabel Molina',
      grades: {
        quimestre1: {
          parcial1: 9.3,
          parcial2: 9.1,
          examen: 9.2,
          final: 9.18,
        },
        quimestre2: {
          parcial1: 9.4,
          parcial2: 9.2,
          examen: 9.3,
          final: 9.30,
        },
        promedioFinal: 9.24,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

        {
      id: '1B-011',
      name: 'Joaquín Andrés Salazar',
      grades: {
        quimestre1: {
          parcial1: 8.2,
          parcial2: 8.4,
          examen: 8.0,
          final: 8.24,
        },
        quimestre2: {
          parcial1: 8.5,
          parcial2: 8.3,
          examen: 8.4,
          final: 8.42,
        },
        promedioFinal: 8.33,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '1B-012',
      name: 'Isabella Doménica Paredes',
      grades: {
        quimestre1: {
          parcial1: 9.1,
          parcial2: 9.3,
          examen: 9.0,
          final: 9.18,
        },
        quimestre2: {
          parcial1: 9.2,
          parcial2: 9.4,
          examen: 9.3,
          final: 9.32,
        },
        promedioFinal: 9.25,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '1B-013',
      name: 'Andrés Felipe Mora',
      grades: {
        quimestre1: {
          parcial1: 7.3,
          parcial2: 7.5,
          examen: 7.1,
          final: 7.36,
        },
        quimestre2: {
          parcial1: 7.6,
          parcial2: 7.4,
          examen: 7.5,
          final: 7.50,
        },
        promedioFinal: 7.43,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '1B-014',
      name: 'Gabriela Fernanda León',
      grades: {
        quimestre1: {
          parcial1: 8.6,
          parcial2: 8.8,
          examen: 8.5,
          final: 8.68,
        },
        quimestre2: {
          parcial1: 8.9,
          parcial2: 8.7,
          examen: 8.8,
          final: 8.80,
        },
        promedioFinal: 8.74,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

     {
      id: '1B-015',
      name: 'Ariel Santillán Vega',
      grades: {
        quimestre1: {
          parcial1: 8.8,
          parcial2: 9.0,
          examen: 8.5,
          final: 8.82,
        },
        quimestre2: {
          parcial1: 9.1,
          parcial2: 8.7,
          examen: 9.0,
          final: 8.88,
        },
        promedioFinal: 8.85,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '1B-016',
      name: 'Camila Esperanza Ríos',
      grades: {
        quimestre1: {
          parcial1: 9.2,
          parcial2: 9.0,
          examen: 9.1,
          final: 9.08,
        },
        quimestre2: {
          parcial1: 9.3,
          parcial2: 9.0,
          examen: 9.2,
          final: 9.12,
        },
        promedioFinal: 9.10,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '1B-017',
      name: 'Dylan Javier Mendieta',
      grades: {
        quimestre1: {
          parcial1: 7.0,
          parcial2: 7.2,
          examen: 6.8,
          final: 7.08,
        },
        quimestre2: {
          parcial1: 7.4,
          parcial2: 7.0,
          examen: 7.2,
          final: 7.20,
        },
        promedioFinal: 7.14,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '1B-018',
      name: 'Valentina Sofía Cedeño',
      grades: {
        quimestre1: {
          parcial1: 8.4,
          parcial2: 8.7,
          examen: 8.5,
          final: 8.66,
        },
        quimestre2: {
          parcial1: 8.8,
          parcial2: 8.6,
          examen: 8.9,
          final: 8.74,
        },
        promedioFinal: 8.70,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '1B-019',
      name: 'Mateo Alejandro Ponce',
      grades: {
        quimestre1: {
          parcial1: 7.8,
          parcial2: 8.0,
          examen: 7.5,
          final: 7.82,
        },
        quimestre2: {
          parcial1: 8.1,
          parcial2: 7.9,
          examen: 8.0,
          final: 8.00,
        },
        promedioFinal: 7.91,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '1B-020',
      name: 'Sofía Emilia Andrade',
      grades: {
        quimestre1: {
          parcial1: 9.0,
          parcial2: 8.8,
          examen: 9.2,
          final: 8.98,
        },
        quimestre2: {
          parcial1: 9.1,
          parcial2: 9.3,
          examen: 9.0,
          final: 9.18,
        },
        promedioFinal: 9.08,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '1B-021',
      name: 'Sebastián Andrés Mera',
      grades: {
        quimestre1: {
          parcial1: 6.8,
          parcial2: 7.1,
          examen: 6.5,
          final: 6.94,
        },
        quimestre2: {
          parcial1: 7.0,
          parcial2: 7.3,
          examen: 6.9,
          final: 7.12,
        },
        promedioFinal: 7.03,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '1B-022',
      name: 'Isabella Nicole Ruiz',
      grades: {
        quimestre1: {
          parcial1: 8.9,
          parcial2: 9.1,
          examen: 8.8,
          final: 8.98,
        },
        quimestre2: {
          parcial1: 9.2,
          parcial2: 9.0,
          examen: 9.1,
          final: 9.08,
        },
        promedioFinal: 9.03,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '1B-023',
      name: 'Nicolás Javier León',
      grades: {
        quimestre1: {
          parcial1: 7.5,
          parcial2: 7.8,
          examen: 7.2,
          final: 7.55,
        },
        quimestre2: {
          parcial1: 7.9,
          parcial2: 8.0,
          examen: 7.6,
          final: 7.88,
        },
        promedioFinal: 7.72,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '1B-024',
      name: 'María José Zambrano',
      grades: {
        quimestre1: {
          parcial1: 9.4,
          parcial2: 9.2,
          examen: 9.5,
          final: 9.34,
        },
        quimestre2: {
          parcial1: 9.6,
          parcial2: 9.3,
          examen: 9.4,
          final: 9.44,
        },
        promedioFinal: 9.39,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

        {
      id: '1B-025',
      name: 'Juan David Herrera',
      grades: {
        quimestre1: {
          parcial1: 8.2,
          parcial2: 8.4,
          examen: 8.0,
          final: 8.24,
        },
        quimestre2: {
          parcial1: 8.5,
          parcial2: 8.3,
          examen: 8.6,
          final: 8.44,
        },
        promedioFinal: 8.34,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '1B-026',
      name: 'Ana Paula Guerrero',
      grades: {
        quimestre1: {
          parcial1: 7.6,
          parcial2: 7.9,
          examen: 7.5,
          final: 7.70,
        },
        quimestre2: {
          parcial1: 7.8,
          parcial2: 8.1,
          examen: 7.9,
          final: 7.94,
        },
        promedioFinal: 7.82,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '1B-027',
      name: 'Martín Alejandro Vera',
      grades: {
        quimestre1: {
          parcial1: 9.1,
          parcial2: 8.9,
          examen: 9.0,
          final: 9.00,
        },
        quimestre2: {
          parcial1: 9.2,
          parcial2: 9.1,
          examen: 9.3,
          final: 9.18,
        },
        promedioFinal: 9.09,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '1B-028',
      name: 'Gabriela Fernanda Cárdenas',
      grades: {
        quimestre1: {
          parcial1: 8.0,
          parcial2: 8.2,
          examen: 7.8,
          final: 8.04,
        },
        quimestre2: {
          parcial1: 8.3,
          parcial2: 8.0,
          examen: 8.1,
          final: 8.14,
        },
        promedioFinal: 8.09,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '1B-029',
      name: 'Luis Fernando Molina',
      grades: {
        quimestre1: {
          parcial1: 6.9,
          parcial2: 7.2,
          examen: 7.0,
          final: 7.04,
        },
        quimestre2: {
          parcial1: 7.3,
          parcial2: 7.1,
          examen: 7.2,
          final: 7.20,
        },
        promedioFinal: 7.12,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '1B-030',
      name: 'Daniela Alejandra Torres',
      grades: {
        quimestre1: {
          parcial1: 8.7,
          parcial2: 8.5,
          examen: 8.9,
          final: 8.66,
        },
        quimestre2: {
          parcial1: 8.9,
          parcial2: 8.8,
          examen: 8.7,
          final: 8.82,
        },
        promedioFinal: 8.74,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '1B-031',
      name: 'Andrés Sebastián Vaca',
      grades: {
        quimestre1: {
          parcial1: 7.2,
          parcial2: 7.5,
          examen: 7.0,
          final: 7.28,
        },
        quimestre2: {
          parcial1: 7.6,
          parcial2: 7.4,
          examen: 7.8,
          final: 7.56,
        },
        promedioFinal: 7.42,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '1B-032',
      name: 'Renata Isabel Paredes',
      grades: {
        quimestre1: {
          parcial1: 9.5,
          parcial2: 9.3,
          examen: 9.6,
          final: 9.44,
        },
        quimestre2: {
          parcial1: 9.4,
          parcial2: 9.6,
          examen: 9.5,
          final: 9.50,
        },
        promedioFinal: 9.47,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '1B-033',
      name: 'Cristóbal Nicolás Salazar',
      grades: {
        quimestre1: {
          parcial1: 8.1,
          parcial2: 8.3,
          examen: 8.0,
          final: 8.16,
        },
        quimestre2: {
          parcial1: 8.2,
          parcial2: 8.4,
          examen: 8.3,
          final: 8.30,
        },
        promedioFinal: 8.23,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '1B-034',
      name: 'Alejandra Nicole Méndez',
      grades: {
        quimestre1: {
          parcial1: 7.7,
          parcial2: 7.9,
          examen: 7.6,
          final: 7.76,
        },
        quimestre2: {
          parcial1: 8.0,
          parcial2: 7.8,
          examen: 8.1,
          final: 7.94,
        },
        promedioFinal: 7.85,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '1B-035',
      name: 'José Miguel Espinoza',
      grades: {
        quimestre1: {
          parcial1: 8.6,
          parcial2: 8.8,
          examen: 8.4,
          final: 8.64,
        },
        quimestre2: {
          parcial1: 8.9,
          parcial2: 8.7,
          examen: 8.8,
          final: 8.80,
        },
        promedioFinal: 8.72,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

        {
      id: '1B-036',
      name: 'Paula Andrea Castillo',
      grades: {
        quimestre1: {
          parcial1: 8.3,
          parcial2: 8.1,
          examen: 8.2,
          final: 8.20,
        },
        quimestre2: {
          parcial1: 8.5,
          parcial2: 8.4,
          examen: 8.6,
          final: 8.48,
        },
        promedioFinal: 8.34,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '1B-037',
      name: 'Jorge Luis Acosta',
      grades: {
        quimestre1: {
          parcial1: 7.4,
          parcial2: 7.6,
          examen: 7.2,
          final: 7.44,
        },
        quimestre2: {
          parcial1: 7.7,
          parcial2: 7.5,
          examen: 7.6,
          final: 7.60,
        },
        promedioFinal: 7.52,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '1B-038',
      name: 'Micaela Fernanda Ortiz',
      grades: {
        quimestre1: {
          parcial1: 9.0,
          parcial2: 9.2,
          examen: 8.9,
          final: 9.06,
        },
        quimestre2: {
          parcial1: 9.1,
          parcial2: 9.3,
          examen: 9.0,
          final: 9.16,
        },
        promedioFinal: 9.11,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '1B-039',
      name: 'Diego Esteban Lema',
      grades: {
        quimestre1: {
          parcial1: 8.5,
          parcial2: 8.3,
          examen: 8.4,
          final: 8.42,
        },
        quimestre2: {
          parcial1: 8.6,
          parcial2: 8.8,
          examen: 8.5,
          final: 8.66,
        },
        promedioFinal: 8.54,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '1B-040',
      name: 'Carolina Belén Rojas',
      grades: {
        quimestre1: {
          parcial1: 6.7,
          parcial2: 6.9,
          examen: 6.5,
          final: 6.74,
        },
        quimestre2: {
          parcial1: 7.0,
          parcial2: 6.8,
          examen: 7.1,
          final: 6.94,
        },
        promedioFinal: 6.84,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

  ], 
    '1ro BGU - Paralelo C': [
    {
      id: '1C-001',
      name: 'Ariel Santillán Vega',
      grades: {
        quimestre1: {
          parcial1: 8.8,
          parcial2: 9.0,
          examen: 8.5,
          final: 8.82,
        },
        quimestre2: {
          parcial1: 9.1,
          parcial2: 8.7,
          examen: 9.0,
          final: 8.88,
        },
        promedioFinal: 8.85,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '1C-002',
      name: 'Camila Esperanza Ríos',
      grades: {
        quimestre1: {
          parcial1: 9.2,
          parcial2: 9.0,
          examen: 9.1,
          final: 9.08,
        },
        quimestre2: {
          parcial1: 9.3,
          parcial2: 9.0,
          examen: 9.2,
          final: 9.12,
        },
        promedioFinal: 9.10,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '1C-003',
      name: 'Dylan Javier Mendieta',
      grades: {
        quimestre1: {
          parcial1: 7.0,
          parcial2: 7.2,
          examen: 6.8,
          final: 7.08,
        },
        quimestre2: {
          parcial1: 7.4,
          parcial2: 7.0,
          examen: 7.2,
          final: 7.20,
        },
        promedioFinal: 7.14,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '1C-004',
      name: 'Valentina Sofía Cedeño',
      grades: {
        quimestre1: {
          parcial1: 8.4,
          parcial2: 8.7,
          examen: 8.5,
          final: 8.66,
        },
        quimestre2: {
          parcial1: 8.8,
          parcial2: 8.6,
          examen: 8.9,
          final: 8.74,
        },
        promedioFinal: 8.70,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '1C-005',
      name: 'Mateo Alejandro Ponce',
      grades: {
        quimestre1: {
          parcial1: 7.8,
          parcial2: 8.0,
          examen: 7.5,
          final: 7.82,
        },
        quimestre2: {
          parcial1: 8.1,
          parcial2: 7.9,
          examen: 8.0,
          final: 8.00,
        },
        promedioFinal: 7.91,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '1C-006',
      name: 'Sofía Emilia Andrade',
      grades: {
        quimestre1: {
          parcial1: 9.0,
          parcial2: 8.8,
          examen: 9.2,
          final: 8.98,
        },
        quimestre2: {
          parcial1: 9.1,
          parcial2: 9.3,
          examen: 9.0,
          final: 9.18,
        },
        promedioFinal: 9.08,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '1C-007',
      name: 'Sebastián Andrés Mera',
      grades: {
        quimestre1: {
          parcial1: 6.8,
          parcial2: 7.1,
          examen: 6.5,
          final: 6.94,
        },
        quimestre2: {
          parcial1: 7.0,
          parcial2: 7.3,
          examen: 6.9,
          final: 7.12,
        },
        promedioFinal: 7.03,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '1C-008',
      name: 'Isabella Nicole Ruiz',
      grades: {
        quimestre1: {
          parcial1: 8.9,
          parcial2: 9.1,
          examen: 8.8,
          final: 8.98,
        },
        quimestre2: {
          parcial1: 9.2,
          parcial2: 9.0,
          examen: 9.1,
          final: 9.08,
        },
        promedioFinal: 9.03,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '1C-009',
      name: 'Nicolás Javier León',
      grades: {
        quimestre1: {
          parcial1: 7.5,
          parcial2: 7.8,
          examen: 7.2,
          final: 7.55,
        },
        quimestre2: {
          parcial1: 7.9,
          parcial2: 8.0,
          examen: 7.6,
          final: 7.88,
        },
        promedioFinal: 7.72,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '1C-010',
      name: 'María José Zambrano',
      grades: {
        quimestre1: {
          parcial1: 9.4,
          parcial2: 9.2,
          examen: 9.5,
          final: 9.34,
        },
        quimestre2: {
          parcial1: 9.6,
          parcial2: 9.3,
          examen: 9.4,
          final: 9.44,
        },
        promedioFinal: 9.39,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

        {
      id: '1C-011',
      name: 'Juan David Herrera',
      grades: {
        quimestre1: {
          parcial1: 8.2,
          parcial2: 8.4,
          examen: 8.0,
          final: 8.24,
        },
        quimestre2: {
          parcial1: 8.5,
          parcial2: 8.3,
          examen: 8.6,
          final: 8.44,
        },
        promedioFinal: 8.34,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '1C-012',
      name: 'Ana Paula Guerrero',
      grades: {
        quimestre1: {
          parcial1: 7.6,
          parcial2: 7.9,
          examen: 7.5,
          final: 7.70,
        },
        quimestre2: {
          parcial1: 7.8,
          parcial2: 8.1,
          examen: 7.9,
          final: 7.94,
        },
        promedioFinal: 7.82,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '1C-013',
      name: 'Martín Alejandro Vera',
      grades: {
        quimestre1: {
          parcial1: 9.1,
          parcial2: 8.9,
          examen: 9.0,
          final: 9.00,
        },
        quimestre2: {
          parcial1: 9.2,
          parcial2: 9.1,
          examen: 9.3,
          final: 9.18,
        },
        promedioFinal: 9.09,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '1C-014',
      name: 'Gabriela Fernanda Cárdenas',
      grades: {
        quimestre1: {
          parcial1: 8.0,
          parcial2: 8.2,
          examen: 7.8,
          final: 8.04,
        },
        quimestre2: {
          parcial1: 8.3,
          parcial2: 8.0,
          examen: 8.1,
          final: 8.14,
        },
        promedioFinal: 8.09,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '1C-015',
      name: 'Luis Fernando Molina',
      grades: {
        quimestre1: {
          parcial1: 6.9,
          parcial2: 7.2,
          examen: 7.0,
          final: 7.04,
        },
        quimestre2: {
          parcial1: 7.3,
          parcial2: 7.1,
          examen: 7.2,
          final: 7.20,
        },
        promedioFinal: 7.12,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '1C-016',
      name: 'Daniela Alejandra Torres',
      grades: {
        quimestre1: {
          parcial1: 8.7,
          parcial2: 8.5,
          examen: 8.9,
          final: 8.66,
        },
        quimestre2: {
          parcial1: 8.9,
          parcial2: 8.8,
          examen: 8.7,
          final: 8.82,
        },
        promedioFinal: 8.74,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '1C-017',
      name: 'Andrés Sebastián Vaca',
      grades: {
        quimestre1: {
          parcial1: 7.2,
          parcial2: 7.5,
          examen: 7.0,
          final: 7.28,
        },
        quimestre2: {
          parcial1: 7.6,
          parcial2: 7.4,
          examen: 7.8,
          final: 7.56,
        },
        promedioFinal: 7.42,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '1C-018',
      name: 'Renata Isabel Paredes',
      grades: {
        quimestre1: {
          parcial1: 9.5,
          parcial2: 9.3,
          examen: 9.6,
          final: 9.44,
        },
        quimestre2: {
          parcial1: 9.4,
          parcial2: 9.6,
          examen: 9.5,
          final: 9.50,
        },
        promedioFinal: 9.47,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '1C-019',
      name: 'Cristóbal Nicolás Salazar',
      grades: {
        quimestre1: {
          parcial1: 8.1,
          parcial2: 8.3,
          examen: 8.0,
          final: 8.16,
        },
        quimestre2: {
          parcial1: 8.2,
          parcial2: 8.4,
          examen: 8.3,
          final: 8.30,
        },
        promedioFinal: 8.23,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '1C-020',
      name: 'Alejandra Nicole Méndez',
      grades: {
        quimestre1: {
          parcial1: 7.7,
          parcial2: 7.9,
          examen: 7.6,
          final: 7.76,
        },
        quimestre2: {
          parcial1: 8.0,
          parcial2: 7.8,
          examen: 8.1,
          final: 7.94,
        },
        promedioFinal: 7.85,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '1C-021',
      name: 'José Miguel Espinoza',
      grades: {
        quimestre1: {
          parcial1: 8.6,
          parcial2: 8.8,
          examen: 8.4,
          final: 8.64,
        },
        quimestre2: {
          parcial1: 8.9,
          parcial2: 8.7,
          examen: 8.8,
          final: 8.80,
        },
        promedioFinal: 8.72,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

        {
      id: '1C-022',
      name: 'Paula Andrea Castillo',
      grades: {
        quimestre1: {
          parcial1: 8.3,
          parcial2: 8.1,
          examen: 8.2,
          final: 8.20,
        },
        quimestre2: {
          parcial1: 8.5,
          parcial2: 8.4,
          examen: 8.6,
          final: 8.48,
        },
        promedioFinal: 8.34,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '1C-023',
      name: 'Jorge Luis Acosta',
      grades: {
        quimestre1: {
          parcial1: 7.4,
          parcial2: 7.6,
          examen: 7.2,
          final: 7.44,
        },
        quimestre2: {
          parcial1: 7.7,
          parcial2: 7.5,
          examen: 7.6,
          final: 7.60,
        },
        promedioFinal: 7.52,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '1C-024',
      name: 'Micaela Fernanda Ortiz',
      grades: {
        quimestre1: {
          parcial1: 9.0,
          parcial2: 9.2,
          examen: 8.9,
          final: 9.06,
        },
        quimestre2: {
          parcial1: 9.1,
          parcial2: 9.3,
          examen: 9.0,
          final: 9.16,
        },
        promedioFinal: 9.11,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '1C-025',
      name: 'Diego Esteban Lema',
      grades: {
        quimestre1: {
          parcial1: 8.5,
          parcial2: 8.3,
          examen: 8.4,
          final: 8.42,
        },
        quimestre2: {
          parcial1: 8.6,
          parcial2: 8.8,
          examen: 8.5,
          final: 8.66,
        },
        promedioFinal: 8.54,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '1C-026',
      name: 'Carolina Belén Rojas',
      grades: {
        quimestre1: {
          parcial1: 6.7,
          parcial2: 6.9,
          examen: 6.5,
          final: 6.74,
        },
        quimestre2: {
          parcial1: 7.0,
          parcial2: 6.8,
          examen: 7.1,
          final: 6.94,
        },
        promedioFinal: 6.84,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

        {
      id: '1C-027',
      name: 'Fernando Javier Rosero',
      grades: {
        quimestre1: {
          parcial1: 8.7,
          parcial2: 8.9,
          examen: 8.6,
          final: 8.76,
        },
        quimestre2: {
          parcial1: 8.8,
          parcial2: 8.7,
          examen: 8.9,
          final: 8.78,
        },
        promedioFinal: 8.77,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '1C-028',
      name: 'Luciana Sofía Paredes',
      grades: {
        quimestre1: {
          parcial1: 9.3,
          parcial2: 9.1,
          examen: 9.2,
          final: 9.20,
        },
        quimestre2: {
          parcial1: 9.4,
          parcial2: 9.2,
          examen: 9.3,
          final: 9.30,
        },
        promedioFinal: 9.25,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '1C-029',
      name: 'Ricardo Andrés Yánez',
      grades: {
        quimestre1: {
          parcial1: 7.9,
          parcial2: 8.1,
          examen: 7.8,
          final: 8.00,
        },
        quimestre2: {
          parcial1: 8.2,
          parcial2: 8.0,
          examen: 8.1,
          final: 8.08,
        },
        promedioFinal: 8.04,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '1C-030',
      name: 'Natalia Elizabeth Viteri',
      grades: {
        quimestre1: {
          parcial1: 8.8,
          parcial2: 8.6,
          examen: 8.7,
          final: 8.70,
        },
        quimestre2: {
          parcial1: 8.9,
          parcial2: 9.0,
          examen: 8.8,
          final: 8.92,
        },
        promedioFinal: 8.81,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '1C-031',
      name: 'Emmanuel David Cárdenas',
      grades: {
        quimestre1: {
          parcial1: 6.8,
          parcial2: 7.0,
          examen: 6.7,
          final: 6.86,
        },
        quimestre2: {
          parcial1: 7.2,
          parcial2: 7.0,
          examen: 7.1,
          final: 7.10,
        },
        promedioFinal: 6.98,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '1C-032',
      name: 'Victoria Alejandra Núñez',
      grades: {
        quimestre1: {
          parcial1: 9.6,
          parcial2: 9.4,
          examen: 9.5,
          final: 9.50,
        },
        quimestre2: {
          parcial1: 9.7,
          parcial2: 9.5,
          examen: 9.6,
          final: 9.60,
        },
        promedioFinal: 9.55,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

        {
      id: '1C-033',
      name: 'Mateo Sebastián Hidalgo',
      grades: {
        quimestre1: {
          parcial1: 8.1,
          parcial2: 8.4,
          examen: 8.2,
          final: 8.24,
        },
        quimestre2: {
          parcial1: 8.5,
          parcial2: 8.3,
          examen: 8.4,
          final: 8.40,
        },
        promedioFinal: 8.32,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '1C-034',
      name: 'Daniela Sofía Cabrera',
      grades: {
        quimestre1: {
          parcial1: 7.3,
          parcial2: 7.5,
          examen: 7.2,
          final: 7.36,
        },
        quimestre2: {
          parcial1: 7.6,
          parcial2: 7.8,
          examen: 7.5,
          final: 7.66,
        },
        promedioFinal: 7.51,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '1C-035',
      name: 'Alejandro José Villacís',
      grades: {
        quimestre1: {
          parcial1: 8.9,
          parcial2: 9.0,
          examen: 8.8,
          final: 8.92,
        },
        quimestre2: {
          parcial1: 9.0,
          parcial2: 8.8,
          examen: 9.1,
          final: 8.94,
        },
        promedioFinal: 8.93,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '1C-036',
      name: 'Emilia Fernanda Ponce',
      grades: {
        quimestre1: {
          parcial1: 7.7,
          parcial2: 7.9,
          examen: 7.6,
          final: 7.76,
        },
        quimestre2: {
          parcial1: 8.0,
          parcial2: 7.8,
          examen: 7.9,
          final: 7.90,
        },
        promedioFinal: 7.83,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '1C-037',
      name: 'Gabriel Andrés Salinas',
      grades: {
        quimestre1: {
          parcial1: 8.4,
          parcial2: 8.2,
          examen: 8.3,
          final: 8.30,
        },
        quimestre2: {
          parcial1: 8.6,
          parcial2: 8.5,
          examen: 8.4,
          final: 8.52,
        },
        promedioFinal: 8.41,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '1C-038',
      name: 'Isabel Cristina Mora',
      grades: {
        quimestre1: {
          parcial1: 9.1,
          parcial2: 9.3,
          examen: 9.0,
          final: 9.16,
        },
        quimestre2: {
          parcial1: 9.2,
          parcial2: 9.4,
          examen: 9.3,
          final: 9.30,
        },
        promedioFinal: 9.23,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '1C-039',
      name: 'Kevin Alexander Guamán',
      grades: {
        quimestre1: {
          parcial1: 6.5,
          parcial2: 6.8,
          examen: 6.4,
          final: 6.60,
        },
        quimestre2: {
          parcial1: 6.9,
          parcial2: 6.7,
          examen: 6.8,
          final: 6.80,
        },
        promedioFinal: 6.70,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '1C-040',
      name: 'Mónica Valentina Cobo',
      grades: {
        quimestre1: {
          parcial1: 8.6,
          parcial2: 8.8,
          examen: 8.7,
          final: 8.70,
        },
        quimestre2: {
          parcial1: 8.9,
          parcial2: 8.7,
          examen: 8.8,
          final: 8.80,
        },
        promedioFinal: 8.75,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    
    },
  
  ],

    '1ro BGU - Paralelo D': [
    {
      id: '1D-001',
      name: 'Bruno Alejandro Díaz',
      grades: {
        quimestre1: {
          parcial1: 8.1,
          parcial2: 8.3,
          examen: 8.0,
          final: 8.18,
        },
        quimestre2: {
          parcial1: 8.4,
          parcial2: 8.2,
          examen: 8.3,
          final: 8.28,
        },
        promedioFinal: 8.23,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '1D-002',
      name: 'Elena Sofía Cisneros',
      grades: {
        quimestre1: {
          parcial1: 6.5,
          parcial2: 6.8,
          examen: 6.4,
          final: 6.62,
        },
        quimestre2: {
          parcial1: 6.9,
          parcial2: 6.7,
          examen: 6.8,
          final: 6.80,
        },
        promedioFinal: 6.71,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '1D-003',
      name: 'Ignacio Javier Paredes',
      grades: {
        quimestre1: {
          parcial1: 9.4,
          parcial2: 9.2,
          examen: 9.3,
          final: 9.28,
        },
        quimestre2: {
          parcial1: 9.5,
          parcial2: 9.3,
          examen: 9.4,
          final: 9.40,
        },
        promedioFinal: 9.34,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '1D-004',
      name: 'Mariana Belén Tapia',
      grades: {
        quimestre1: {
          parcial1: 8.7,
          parcial2: 8.5,
          examen: 8.6,
          final: 8.60,
        },
        quimestre2: {
          parcial1: 8.8,
          parcial2: 8.6,
          examen: 8.7,
          final: 8.68,
        },
        promedioFinal: 8.64,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '1D-005',
      name: 'Tomás Alejandro Lara',
      grades: {
        quimestre1: {
          parcial1: 7.6,
          parcial2: 7.8,
          examen: 7.5,
          final: 7.70,
        },
        quimestre2: {
          parcial1: 7.9,
          parcial2: 8.0,
          examen: 7.7,
          final: 7.88,
        },
        promedioFinal: 7.79,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '1D-006',
      name: 'Paula Andrea Villamar',
      grades: {
        quimestre1: {
          parcial1: 9.0,
          parcial2: 9.2,
          examen: 9.1,
          final: 9.12,
        },
        quimestre2: {
          parcial1: 9.1,
          parcial2: 9.3,
          examen: 9.2,
          final: 9.24,
        },
        promedioFinal: 9.18,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '1D-007',
      name: 'Samuel Esteban Ortiz',
      grades: {
        quimestre1: {
          parcial1: 7.1,
          parcial2: 7.3,
          examen: 7.0,
          final: 7.20,
        },
        quimestre2: {
          parcial1: 7.5,
          parcial2: 7.2,
          examen: 7.4,
          final: 7.36,
        },
        promedioFinal: 7.28,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '1D-008',
      name: 'Renata Nicole Flores',
      grades: {
        quimestre1: {
          parcial1: 8.8,
          parcial2: 8.9,
          examen: 8.7,
          final: 8.82,
        },
        quimestre2: {
          parcial1: 9.0,
          parcial2: 8.8,
          examen: 8.9,
          final: 8.90,
        },
        promedioFinal: 8.86,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '1D-009',
      name: 'David Andrés Cárdenas',
      grades: {
        quimestre1: {
          parcial1: 8.0,
          parcial2: 7.8,
          examen: 7.9,
          final: 7.90,
        },
        quimestre2: {
          parcial1: 8.2,
          parcial2: 8.0,
          examen: 8.1,
          final: 8.10,
        },
        promedioFinal: 8.00,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '1D-010',
      name: 'Valeria Isabel Molina',
      grades: {
        quimestre1: {
          parcial1: 9.3,
          parcial2: 9.1,
          examen: 9.2,
          final: 9.18,
        },
        quimestre2: {
          parcial1: 9.4,
          parcial2: 9.2,
          examen: 9.3,
          final: 9.30,
        },
        promedioFinal: 9.24,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

        {
      id: '1D-011',
      name: 'Joaquín Andrés Salazar',
      grades: {
        quimestre1: {
          parcial1: 8.2,
          parcial2: 8.4,
          examen: 8.0,
          final: 8.24,
        },
        quimestre2: {
          parcial1: 8.5,
          parcial2: 8.3,
          examen: 8.4,
          final: 8.42,
        },
        promedioFinal: 8.33,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '1D-012',
      name: 'Isabella Doménica Paredes',
      grades: {
        quimestre1: {
          parcial1: 9.1,
          parcial2: 9.3,
          examen: 9.0,
          final: 9.18,
        },
        quimestre2: {
          parcial1: 9.2,
          parcial2: 9.4,
          examen: 9.3,
          final: 9.32,
        },
        promedioFinal: 9.25,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '1D-013',
      name: 'Andrés Felipe Mora',
      grades: {
        quimestre1: {
          parcial1: 7.3,
          parcial2: 7.5,
          examen: 7.1,
          final: 7.36,
        },
        quimestre2: {
          parcial1: 7.6,
          parcial2: 7.4,
          examen: 7.5,
          final: 7.50,
        },
        promedioFinal: 7.43,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '1D-014',
      name: 'Gabriela Fernanda León',
      grades: {
        quimestre1: {
          parcial1: 8.6,
          parcial2: 8.8,
          examen: 8.5,
          final: 8.68,
        },
        quimestre2: {
          parcial1: 8.9,
          parcial2: 8.7,
          examen: 8.8,
          final: 8.80,
        },
        promedioFinal: 8.74,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

     {
      id: '1D-015',
      name: 'Ariel Santillán Vega',
      grades: {
        quimestre1: {
          parcial1: 8.8,
          parcial2: 9.0,
          examen: 8.5,
          final: 8.82,
        },
        quimestre2: {
          parcial1: 9.1,
          parcial2: 8.7,
          examen: 9.0,
          final: 8.88,
        },
        promedioFinal: 8.85,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '1D-016',
      name: 'Camila Esperanza Ríos',
      grades: {
        quimestre1: {
          parcial1: 9.2,
          parcial2: 9.0,
          examen: 9.1,
          final: 9.08,
        },
        quimestre2: {
          parcial1: 9.3,
          parcial2: 9.0,
          examen: 9.2,
          final: 9.12,
        },
        promedioFinal: 9.10,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '1D-017',
      name: 'Dylan Javier Mendieta',
      grades: {
        quimestre1: {
          parcial1: 7.0,
          parcial2: 7.2,
          examen: 6.8,
          final: 7.08,
        },
        quimestre2: {
          parcial1: 7.4,
          parcial2: 7.0,
          examen: 7.2,
          final: 7.20,
        },
        promedioFinal: 7.14,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '1D-018',
      name: 'Valentina Sofía Cedeño',
      grades: {
        quimestre1: {
          parcial1: 8.4,
          parcial2: 8.7,
          examen: 8.5,
          final: 8.66,
        },
        quimestre2: {
          parcial1: 8.8,
          parcial2: 8.6,
          examen: 8.9,
          final: 8.74,
        },
        promedioFinal: 8.70,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '1D-019',
      name: 'Mateo Alejandro Ponce',
      grades: {
        quimestre1: {
          parcial1: 7.8,
          parcial2: 8.0,
          examen: 7.5,
          final: 7.82,
        },
        quimestre2: {
          parcial1: 8.1,
          parcial2: 7.9,
          examen: 8.0,
          final: 8.00,
        },
        promedioFinal: 7.91,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '1D-020',
      name: 'Sofía Emilia Andrade',
      grades: {
        quimestre1: {
          parcial1: 9.0,
          parcial2: 8.8,
          examen: 9.2,
          final: 8.98,
        },
        quimestre2: {
          parcial1: 9.1,
          parcial2: 9.3,
          examen: 9.0,
          final: 9.18,
        },
        promedioFinal: 9.08,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '1D-021',
      name: 'Sebastián Andrés Mera',
      grades: {
        quimestre1: {
          parcial1: 6.8,
          parcial2: 7.1,
          examen: 6.5,
          final: 6.94,
        },
        quimestre2: {
          parcial1: 7.0,
          parcial2: 7.3,
          examen: 6.9,
          final: 7.12,
        },
        promedioFinal: 7.03,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '1D-022',
      name: 'Isabella Nicole Ruiz',
      grades: {
        quimestre1: {
          parcial1: 8.9,
          parcial2: 9.1,
          examen: 8.8,
          final: 8.98,
        },
        quimestre2: {
          parcial1: 9.2,
          parcial2: 9.0,
          examen: 9.1,
          final: 9.08,
        },
        promedioFinal: 9.03,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '1D-023',
      name: 'Nicolás Javier León',
      grades: {
        quimestre1: {
          parcial1: 7.5,
          parcial2: 7.8,
          examen: 7.2,
          final: 7.55,
        },
        quimestre2: {
          parcial1: 7.9,
          parcial2: 8.0,
          examen: 7.6,
          final: 7.88,
        },
        promedioFinal: 7.72,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '1D-024',
      name: 'María José Zambrano',
      grades: {
        quimestre1: {
          parcial1: 9.4,
          parcial2: 9.2,
          examen: 9.5,
          final: 9.34,
        },
        quimestre2: {
          parcial1: 9.6,
          parcial2: 9.3,
          examen: 9.4,
          final: 9.44,
        },
        promedioFinal: 9.39,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

        {
      id: '1D-025',
      name: 'Juan David Herrera',
      grades: {
        quimestre1: {
          parcial1: 8.2,
          parcial2: 8.4,
          examen: 8.0,
          final: 8.24,
        },
        quimestre2: {
          parcial1: 8.5,
          parcial2: 8.3,
          examen: 8.6,
          final: 8.44,
        },
        promedioFinal: 8.34,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '1D-026',
      name: 'Ana Paula Guerrero',
      grades: {
        quimestre1: {
          parcial1: 7.6,
          parcial2: 7.9,
          examen: 7.5,
          final: 7.70,
        },
        quimestre2: {
          parcial1: 7.8,
          parcial2: 8.1,
          examen: 7.9,
          final: 7.94,
        },
        promedioFinal: 7.82,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '1D-027',
      name: 'Martín Alejandro Vera',
      grades: {
        quimestre1: {
          parcial1: 9.1,
          parcial2: 8.9,
          examen: 9.0,
          final: 9.00,
        },
        quimestre2: {
          parcial1: 9.2,
          parcial2: 9.1,
          examen: 9.3,
          final: 9.18,
        },
        promedioFinal: 9.09,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '1D-028',
      name: 'Gabriela Fernanda Cárdenas',
      grades: {
        quimestre1: {
          parcial1: 8.0,
          parcial2: 8.2,
          examen: 7.8,
          final: 8.04,
        },
        quimestre2: {
          parcial1: 8.3,
          parcial2: 8.0,
          examen: 8.1,
          final: 8.14,
        },
        promedioFinal: 8.09,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '1D-029',
      name: 'Luis Fernando Molina',
      grades: {
        quimestre1: {
          parcial1: 6.9,
          parcial2: 7.2,
          examen: 7.0,
          final: 7.04,
        },
        quimestre2: {
          parcial1: 7.3,
          parcial2: 7.1,
          examen: 7.2,
          final: 7.20,
        },
        promedioFinal: 7.12,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '1D-030',
      name: 'Daniela Alejandra Torres',
      grades: {
        quimestre1: {
          parcial1: 8.7,
          parcial2: 8.5,
          examen: 8.9,
          final: 8.66,
        },
        quimestre2: {
          parcial1: 8.9,
          parcial2: 8.8,
          examen: 8.7,
          final: 8.82,
        },
        promedioFinal: 8.74,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '1D-031',
      name: 'Andrés Sebastián Vaca',
      grades: {
        quimestre1: {
          parcial1: 7.2,
          parcial2: 7.5,
          examen: 7.0,
          final: 7.28,
        },
        quimestre2: {
          parcial1: 7.6,
          parcial2: 7.4,
          examen: 7.8,
          final: 7.56,
        },
        promedioFinal: 7.42,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '1D-032',
      name: 'Renata Isabel Paredes',
      grades: {
        quimestre1: {
          parcial1: 9.5,
          parcial2: 9.3,
          examen: 9.6,
          final: 9.44,
        },
        quimestre2: {
          parcial1: 9.4,
          parcial2: 9.6,
          examen: 9.5,
          final: 9.50,
        },
        promedioFinal: 9.47,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '1D-033',
      name: 'Cristóbal Nicolás Salazar',
      grades: {
        quimestre1: {
          parcial1: 8.1,
          parcial2: 8.3,
          examen: 8.0,
          final: 8.16,
        },
        quimestre2: {
          parcial1: 8.2,
          parcial2: 8.4,
          examen: 8.3,
          final: 8.30,
        },
        promedioFinal: 8.23,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '1D-034',
      name: 'Alejandra Nicole Méndez',
      grades: {
        quimestre1: {
          parcial1: 7.7,
          parcial2: 7.9,
          examen: 7.6,
          final: 7.76,
        },
        quimestre2: {
          parcial1: 8.0,
          parcial2: 7.8,
          examen: 8.1,
          final: 7.94,
        },
        promedioFinal: 7.85,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '1D-035',
      name: 'José Miguel Espinoza',
      grades: {
        quimestre1: {
          parcial1: 8.6,
          parcial2: 8.8,
          examen: 8.4,
          final: 8.64,
        },
        quimestre2: {
          parcial1: 8.9,
          parcial2: 8.7,
          examen: 8.8,
          final: 8.80,
        },
        promedioFinal: 8.72,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

        {
      id: '1D-036',
      name: 'Paula Andrea Castillo',
      grades: {
        quimestre1: {
          parcial1: 8.3,
          parcial2: 8.1,
          examen: 8.2,
          final: 8.20,
        },
        quimestre2: {
          parcial1: 8.5,
          parcial2: 8.4,
          examen: 8.6,
          final: 8.48,
        },
        promedioFinal: 8.34,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '1D-037',
      name: 'Jorge Luis Acosta',
      grades: {
        quimestre1: {
          parcial1: 7.4,
          parcial2: 7.6,
          examen: 7.2,
          final: 7.44,
        },
        quimestre2: {
          parcial1: 7.7,
          parcial2: 7.5,
          examen: 7.6,
          final: 7.60,
        },
        promedioFinal: 7.52,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '1D-038',
      name: 'Micaela Fernanda Ortiz',
      grades: {
        quimestre1: {
          parcial1: 9.0,
          parcial2: 9.2,
          examen: 8.9,
          final: 9.06,
        },
        quimestre2: {
          parcial1: 9.1,
          parcial2: 9.3,
          examen: 9.0,
          final: 9.16,
        },
        promedioFinal: 9.11,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '1D-039',
      name: 'Diego Esteban Lema',
      grades: {
        quimestre1: {
          parcial1: 8.5,
          parcial2: 8.3,
          examen: 8.4,
          final: 8.42,
        },
        quimestre2: {
          parcial1: 8.6,
          parcial2: 8.8,
          examen: 8.5,
          final: 8.66,
        },
        promedioFinal: 8.54,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '1D-040',
      name: 'Carolina Belén Rojas',
      grades: {
        quimestre1: {
          parcial1: 6.7,
          parcial2: 6.9,
          examen: 6.5,
          final: 6.74,
        },
        quimestre2: {
          parcial1: 7.0,
          parcial2: 6.8,
          examen: 7.1,
          final: 6.94,
        },
        promedioFinal: 6.84,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

  ],   
  
    '2do BGU - Paralelo A': [
    {
      id: '2A-001',
      name: 'Ariel Santillán Vega',
      grades: {
        quimestre1: {
          parcial1: 8.8,
          parcial2: 9.0,
          examen: 8.5,
          final: 8.82,
        },
        quimestre2: {
          parcial1: 9.1,
          parcial2: 8.7,
          examen: 9.0,
          final: 8.88,
        },
        promedioFinal: 8.85,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '2A-002',
      name: 'Camila Esperanza Ríos',
      grades: {
        quimestre1: {
          parcial1: 9.2,
          parcial2: 9.0,
          examen: 9.1,
          final: 9.08,
        },
        quimestre2: {
          parcial1: 9.3,
          parcial2: 9.0,
          examen: 9.2,
          final: 9.12,
        },
        promedioFinal: 9.10,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '2A-003',
      name: 'Dylan Javier Mendieta',
      grades: {
        quimestre1: {
          parcial1: 7.0,
          parcial2: 7.2,
          examen: 6.8,
          final: 7.08,
        },
        quimestre2: {
          parcial1: 7.4,
          parcial2: 7.0,
          examen: 7.2,
          final: 7.20,
        },
        promedioFinal: 7.14,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '2A-004',
      name: 'Valentina Sofía Cedeño',
      grades: {
        quimestre1: {
          parcial1: 8.4,
          parcial2: 8.7,
          examen: 8.5,
          final: 8.66,
        },
        quimestre2: {
          parcial1: 8.8,
          parcial2: 8.6,
          examen: 8.9,
          final: 8.74,
        },
        promedioFinal: 8.70,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '2A-005',
      name: 'Mateo Alejandro Ponce',
      grades: {
        quimestre1: {
          parcial1: 7.8,
          parcial2: 8.0,
          examen: 7.5,
          final: 7.82,
        },
        quimestre2: {
          parcial1: 8.1,
          parcial2: 7.9,
          examen: 8.0,
          final: 8.00,
        },
        promedioFinal: 7.91,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '2A-006',
      name: 'Sofía Emilia Andrade',
      grades: {
        quimestre1: {
          parcial1: 9.0,
          parcial2: 8.8,
          examen: 9.2,
          final: 8.98,
        },
        quimestre2: {
          parcial1: 9.1,
          parcial2: 9.3,
          examen: 9.0,
          final: 9.18,
        },
        promedioFinal: 9.08,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '2A-007',
      name: 'Sebastián Andrés Mera',
      grades: {
        quimestre1: {
          parcial1: 6.8,
          parcial2: 7.1,
          examen: 6.5,
          final: 6.94,
        },
        quimestre2: {
          parcial1: 7.0,
          parcial2: 7.3,
          examen: 6.9,
          final: 7.12,
        },
        promedioFinal: 7.03,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '2A-008',
      name: 'Isabella Nicole Ruiz',
      grades: {
        quimestre1: {
          parcial1: 8.9,
          parcial2: 9.1,
          examen: 8.8,
          final: 8.98,
        },
        quimestre2: {
          parcial1: 9.2,
          parcial2: 9.0,
          examen: 9.1,
          final: 9.08,
        },
        promedioFinal: 9.03,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '2A-009',
      name: 'Nicolás Javier León',
      grades: {
        quimestre1: {
          parcial1: 7.5,
          parcial2: 7.8,
          examen: 7.2,
          final: 7.55,
        },
        quimestre2: {
          parcial1: 7.9,
          parcial2: 8.0,
          examen: 7.6,
          final: 7.88,
        },
        promedioFinal: 7.72,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '2A-010',
      name: 'María José Zambrano',
      grades: {
        quimestre1: {
          parcial1: 9.4,
          parcial2: 9.2,
          examen: 9.5,
          final: 9.34,
        },
        quimestre2: {
          parcial1: 9.6,
          parcial2: 9.3,
          examen: 9.4,
          final: 9.44,
        },
        promedioFinal: 9.39,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

        {
      id: '2A-011',
      name: 'Juan David Herrera',
      grades: {
        quimestre1: {
          parcial1: 8.2,
          parcial2: 8.4,
          examen: 8.0,
          final: 8.24,
        },
        quimestre2: {
          parcial1: 8.5,
          parcial2: 8.3,
          examen: 8.6,
          final: 8.44,
        },
        promedioFinal: 8.34,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '2A-012',
      name: 'Ana Paula Guerrero',
      grades: {
        quimestre1: {
          parcial1: 7.6,
          parcial2: 7.9,
          examen: 7.5,
          final: 7.70,
        },
        quimestre2: {
          parcial1: 7.8,
          parcial2: 8.1,
          examen: 7.9,
          final: 7.94,
        },
        promedioFinal: 7.82,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '2A-013',
      name: 'Martín Alejandro Vera',
      grades: {
        quimestre1: {
          parcial1: 9.1,
          parcial2: 8.9,
          examen: 9.0,
          final: 9.00,
        },
        quimestre2: {
          parcial1: 9.2,
          parcial2: 9.1,
          examen: 9.3,
          final: 9.18,
        },
        promedioFinal: 9.09,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '2A-014',
      name: 'Gabriela Fernanda Cárdenas',
      grades: {
        quimestre1: {
          parcial1: 8.0,
          parcial2: 8.2,
          examen: 7.8,
          final: 8.04,
        },
        quimestre2: {
          parcial1: 8.3,
          parcial2: 8.0,
          examen: 8.1,
          final: 8.14,
        },
        promedioFinal: 8.09,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '2A-015',
      name: 'Luis Fernando Molina',
      grades: {
        quimestre1: {
          parcial1: 6.9,
          parcial2: 7.2,
          examen: 7.0,
          final: 7.04,
        },
        quimestre2: {
          parcial1: 7.3,
          parcial2: 7.1,
          examen: 7.2,
          final: 7.20,
        },
        promedioFinal: 7.12,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '2A-016',
      name: 'Daniela Alejandra Torres',
      grades: {
        quimestre1: {
          parcial1: 8.7,
          parcial2: 8.5,
          examen: 8.9,
          final: 8.66,
        },
        quimestre2: {
          parcial1: 8.9,
          parcial2: 8.8,
          examen: 8.7,
          final: 8.82,
        },
        promedioFinal: 8.74,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '2A-017',
      name: 'Andrés Sebastián Vaca',
      grades: {
        quimestre1: {
          parcial1: 7.2,
          parcial2: 7.5,
          examen: 7.0,
          final: 7.28,
        },
        quimestre2: {
          parcial1: 7.6,
          parcial2: 7.4,
          examen: 7.8,
          final: 7.56,
        },
        promedioFinal: 7.42,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '2A-018',
      name: 'Renata Isabel Paredes',
      grades: {
        quimestre1: {
          parcial1: 9.5,
          parcial2: 9.3,
          examen: 9.6,
          final: 9.44,
        },
        quimestre2: {
          parcial1: 9.4,
          parcial2: 9.6,
          examen: 9.5,
          final: 9.50,
        },
        promedioFinal: 9.47,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '2A-019',
      name: 'Cristóbal Nicolás Salazar',
      grades: {
        quimestre1: {
          parcial1: 8.1,
          parcial2: 8.3,
          examen: 8.0,
          final: 8.16,
        },
        quimestre2: {
          parcial1: 8.2,
          parcial2: 8.4,
          examen: 8.3,
          final: 8.30,
        },
        promedioFinal: 8.23,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '2A-020',
      name: 'Alejandra Nicole Méndez',
      grades: {
        quimestre1: {
          parcial1: 7.7,
          parcial2: 7.9,
          examen: 7.6,
          final: 7.76,
        },
        quimestre2: {
          parcial1: 8.0,
          parcial2: 7.8,
          examen: 8.1,
          final: 7.94,
        },
        promedioFinal: 7.85,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '2A-021',
      name: 'José Miguel Espinoza',
      grades: {
        quimestre1: {
          parcial1: 8.6,
          parcial2: 8.8,
          examen: 8.4,
          final: 8.64,
        },
        quimestre2: {
          parcial1: 8.9,
          parcial2: 8.7,
          examen: 8.8,
          final: 8.80,
        },
        promedioFinal: 8.72,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

        {
      id: '2A-022',
      name: 'Paula Andrea Castillo',
      grades: {
        quimestre1: {
          parcial1: 8.3,
          parcial2: 8.1,
          examen: 8.2,
          final: 8.20,
        },
        quimestre2: {
          parcial1: 8.5,
          parcial2: 8.4,
          examen: 8.6,
          final: 8.48,
        },
        promedioFinal: 8.34,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '2A-023',
      name: 'Jorge Luis Acosta',
      grades: {
        quimestre1: {
          parcial1: 7.4,
          parcial2: 7.6,
          examen: 7.2,
          final: 7.44,
        },
        quimestre2: {
          parcial1: 7.7,
          parcial2: 7.5,
          examen: 7.6,
          final: 7.60,
        },
        promedioFinal: 7.52,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '2A-024',
      name: 'Micaela Fernanda Ortiz',
      grades: {
        quimestre1: {
          parcial1: 9.0,
          parcial2: 9.2,
          examen: 8.9,
          final: 9.06,
        },
        quimestre2: {
          parcial1: 9.1,
          parcial2: 9.3,
          examen: 9.0,
          final: 9.16,
        },
        promedioFinal: 9.11,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '2A-025',
      name: 'Diego Esteban Lema',
      grades: {
        quimestre1: {
          parcial1: 8.5,
          parcial2: 8.3,
          examen: 8.4,
          final: 8.42,
        },
        quimestre2: {
          parcial1: 8.6,
          parcial2: 8.8,
          examen: 8.5,
          final: 8.66,
        },
        promedioFinal: 8.54,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '2A-026',
      name: 'Carolina Belén Rojas',
      grades: {
        quimestre1: {
          parcial1: 6.7,
          parcial2: 6.9,
          examen: 6.5,
          final: 6.74,
        },
        quimestre2: {
          parcial1: 7.0,
          parcial2: 6.8,
          examen: 7.1,
          final: 6.94,
        },
        promedioFinal: 6.84,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

        {
      id: '2A-027',
      name: 'Fernando Javier Rosero',
      grades: {
        quimestre1: {
          parcial1: 8.7,
          parcial2: 8.9,
          examen: 8.6,
          final: 8.76,
        },
        quimestre2: {
          parcial1: 8.8,
          parcial2: 8.7,
          examen: 8.9,
          final: 8.78,
        },
        promedioFinal: 8.77,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '2A-028',
      name: 'Luciana Sofía Paredes',
      grades: {
        quimestre1: {
          parcial1: 9.3,
          parcial2: 9.1,
          examen: 9.2,
          final: 9.20,
        },
        quimestre2: {
          parcial1: 9.4,
          parcial2: 9.2,
          examen: 9.3,
          final: 9.30,
        },
        promedioFinal: 9.25,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '2A-029',
      name: 'Ricardo Andrés Yánez',
      grades: {
        quimestre1: {
          parcial1: 7.9,
          parcial2: 8.1,
          examen: 7.8,
          final: 8.00,
        },
        quimestre2: {
          parcial1: 8.2,
          parcial2: 8.0,
          examen: 8.1,
          final: 8.08,
        },
        promedioFinal: 8.04,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '2A-030',
      name: 'Natalia Elizabeth Viteri',
      grades: {
        quimestre1: {
          parcial1: 8.8,
          parcial2: 8.6,
          examen: 8.7,
          final: 8.70,
        },
        quimestre2: {
          parcial1: 8.9,
          parcial2: 9.0,
          examen: 8.8,
          final: 8.92,
        },
        promedioFinal: 8.81,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '2A-031',
      name: 'Emmanuel David Cárdenas',
      grades: {
        quimestre1: {
          parcial1: 6.8,
          parcial2: 7.0,
          examen: 6.7,
          final: 6.86,
        },
        quimestre2: {
          parcial1: 7.2,
          parcial2: 7.0,
          examen: 7.1,
          final: 7.10,
        },
        promedioFinal: 6.98,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '2A-032',
      name: 'Victoria Alejandra Núñez',
      grades: {
        quimestre1: {
          parcial1: 9.6,
          parcial2: 9.4,
          examen: 9.5,
          final: 9.50,
        },
        quimestre2: {
          parcial1: 9.7,
          parcial2: 9.5,
          examen: 9.6,
          final: 9.60,
        },
        promedioFinal: 9.55,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

        {
      id: '2A-033',
      name: 'Mateo Sebastián Hidalgo',
      grades: {
        quimestre1: {
          parcial1: 8.1,
          parcial2: 8.4,
          examen: 8.2,
          final: 8.24,
        },
        quimestre2: {
          parcial1: 8.5,
          parcial2: 8.3,
          examen: 8.4,
          final: 8.40,
        },
        promedioFinal: 8.32,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '2A-034',
      name: 'Daniela Sofía Cabrera',
      grades: {
        quimestre1: {
          parcial1: 7.3,
          parcial2: 7.5,
          examen: 7.2,
          final: 7.36,
        },
        quimestre2: {
          parcial1: 7.6,
          parcial2: 7.8,
          examen: 7.5,
          final: 7.66,
        },
        promedioFinal: 7.51,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '2A-035',
      name: 'Alejandro José Villacís',
      grades: {
        quimestre1: {
          parcial1: 8.9,
          parcial2: 9.0,
          examen: 8.8,
          final: 8.92,
        },
        quimestre2: {
          parcial1: 9.0,
          parcial2: 8.8,
          examen: 9.1,
          final: 8.94,
        },
        promedioFinal: 8.93,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '2A-036',
      name: 'Emilia Fernanda Ponce',
      grades: {
        quimestre1: {
          parcial1: 7.7,
          parcial2: 7.9,
          examen: 7.6,
          final: 7.76,
        },
        quimestre2: {
          parcial1: 8.0,
          parcial2: 7.8,
          examen: 7.9,
          final: 7.90,
        },
        promedioFinal: 7.83,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '2A-037',
      name: 'Gabriel Andrés Salinas',
      grades: {
        quimestre1: {
          parcial1: 8.4,
          parcial2: 8.2,
          examen: 8.3,
          final: 8.30,
        },
        quimestre2: {
          parcial1: 8.6,
          parcial2: 8.5,
          examen: 8.4,
          final: 8.52,
        },
        promedioFinal: 8.41,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '2A-038',
      name: 'Isabel Cristina Mora',
      grades: {
        quimestre1: {
          parcial1: 9.1,
          parcial2: 9.3,
          examen: 9.0,
          final: 9.16,
        },
        quimestre2: {
          parcial1: 9.2,
          parcial2: 9.4,
          examen: 9.3,
          final: 9.30,
        },
        promedioFinal: 9.23,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '2A-039',
      name: 'Kevin Alexander Guamán',
      grades: {
        quimestre1: {
          parcial1: 6.5,
          parcial2: 6.8,
          examen: 6.4,
          final: 6.60,
        },
        quimestre2: {
          parcial1: 6.9,
          parcial2: 6.7,
          examen: 6.8,
          final: 6.80,
        },
        promedioFinal: 6.70,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '2A-040',
      name: 'Mónica Valentina Cobo',
      grades: {
        quimestre1: {
          parcial1: 8.6,
          parcial2: 8.8,
          examen: 8.7,
          final: 8.70,
        },
        quimestre2: {
          parcial1: 8.9,
          parcial2: 8.7,
          examen: 8.8,
          final: 8.80,
        },
        promedioFinal: 8.75,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },
  ],

    '2do BGU - Paralelo B': [
    {
      id: '2B-001',
      name: 'Bruno Alejandro Díaz',
      grades: {
        quimestre1: {
          parcial1: 8.1,
          parcial2: 8.3,
          examen: 8.0,
          final: 8.18,
        },
        quimestre2: {
          parcial1: 8.4,
          parcial2: 8.2,
          examen: 8.3,
          final: 8.28,
        },
        promedioFinal: 8.23,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '2B-002',
      name: 'Elena Sofía Cisneros',
      grades: {
        quimestre1: {
          parcial1: 6.5,
          parcial2: 6.8,
          examen: 6.4,
          final: 6.62,
        },
        quimestre2: {
          parcial1: 6.9,
          parcial2: 6.7,
          examen: 6.8,
          final: 6.80,
        },
        promedioFinal: 6.71,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '2B-003',
      name: 'Ignacio Javier Paredes',
      grades: {
        quimestre1: {
          parcial1: 9.4,
          parcial2: 9.2,
          examen: 9.3,
          final: 9.28,
        },
        quimestre2: {
          parcial1: 9.5,
          parcial2: 9.3,
          examen: 9.4,
          final: 9.40,
        },
        promedioFinal: 9.34,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '2B-004',
      name: 'Mariana Belén Tapia',
      grades: {
        quimestre1: {
          parcial1: 8.7,
          parcial2: 8.5,
          examen: 8.6,
          final: 8.60,
        },
        quimestre2: {
          parcial1: 8.8,
          parcial2: 8.6,
          examen: 8.7,
          final: 8.68,
        },
        promedioFinal: 8.64,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '2B-005',
      name: 'Tomás Alejandro Lara',
      grades: {
        quimestre1: {
          parcial1: 7.6,
          parcial2: 7.8,
          examen: 7.5,
          final: 7.70,
        },
        quimestre2: {
          parcial1: 7.9,
          parcial2: 8.0,
          examen: 7.7,
          final: 7.88,
        },
        promedioFinal: 7.79,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '2B-006',
      name: 'Paula Andrea Villamar',
      grades: {
        quimestre1: {
          parcial1: 9.0,
          parcial2: 9.2,
          examen: 9.1,
          final: 9.12,
        },
        quimestre2: {
          parcial1: 9.1,
          parcial2: 9.3,
          examen: 9.2,
          final: 9.24,
        },
        promedioFinal: 9.18,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '2B-007',
      name: 'Samuel Esteban Ortiz',
      grades: {
        quimestre1: {
          parcial1: 7.1,
          parcial2: 7.3,
          examen: 7.0,
          final: 7.20,
        },
        quimestre2: {
          parcial1: 7.5,
          parcial2: 7.2,
          examen: 7.4,
          final: 7.36,
        },
        promedioFinal: 7.28,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '2B-008',
      name: 'Renata Nicole Flores',
      grades: {
        quimestre1: {
          parcial1: 8.8,
          parcial2: 8.9,
          examen: 8.7,
          final: 8.82,
        },
        quimestre2: {
          parcial1: 9.0,
          parcial2: 8.8,
          examen: 8.9,
          final: 8.90,
        },
        promedioFinal: 8.86,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '2B-009',
      name: 'David Andrés Cárdenas',
      grades: {
        quimestre1: {
          parcial1: 8.0,
          parcial2: 7.8,
          examen: 7.9,
          final: 7.90,
        },
        quimestre2: {
          parcial1: 8.2,
          parcial2: 8.0,
          examen: 8.1,
          final: 8.10,
        },
        promedioFinal: 8.00,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '2B-010',
      name: 'Valeria Isabel Molina',
      grades: {
        quimestre1: {
          parcial1: 9.3,
          parcial2: 9.1,
          examen: 9.2,
          final: 9.18,
        },
        quimestre2: {
          parcial1: 9.4,
          parcial2: 9.2,
          examen: 9.3,
          final: 9.30,
        },
        promedioFinal: 9.24,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

        {
      id: '2B-011',
      name: 'Joaquín Andrés Salazar',
      grades: {
        quimestre1: {
          parcial1: 8.2,
          parcial2: 8.4,
          examen: 8.0,
          final: 8.24,
        },
        quimestre2: {
          parcial1: 8.5,
          parcial2: 8.3,
          examen: 8.4,
          final: 8.42,
        },
        promedioFinal: 8.33,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '2B-012',
      name: 'Isabella Doménica Paredes',
      grades: {
        quimestre1: {
          parcial1: 9.1,
          parcial2: 9.3,
          examen: 9.0,
          final: 9.18,
        },
        quimestre2: {
          parcial1: 9.2,
          parcial2: 9.4,
          examen: 9.3,
          final: 9.32,
        },
        promedioFinal: 9.25,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '2B-013',
      name: 'Andrés Felipe Mora',
      grades: {
        quimestre1: {
          parcial1: 7.3,
          parcial2: 7.5,
          examen: 7.1,
          final: 7.36,
        },
        quimestre2: {
          parcial1: 7.6,
          parcial2: 7.4,
          examen: 7.5,
          final: 7.50,
        },
        promedioFinal: 7.43,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '2B-014',
      name: 'Gabriela Fernanda León',
      grades: {
        quimestre1: {
          parcial1: 8.6,
          parcial2: 8.8,
          examen: 8.5,
          final: 8.68,
        },
        quimestre2: {
          parcial1: 8.9,
          parcial2: 8.7,
          examen: 8.8,
          final: 8.80,
        },
        promedioFinal: 8.74,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

     {
      id: '2B-015',
      name: 'Ariel Santillán Vega',
      grades: {
        quimestre1: {
          parcial1: 8.8,
          parcial2: 9.0,
          examen: 8.5,
          final: 8.82,
        },
        quimestre2: {
          parcial1: 9.1,
          parcial2: 8.7,
          examen: 9.0,
          final: 8.88,
        },
        promedioFinal: 8.85,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '2B-016',
      name: 'Camila Esperanza Ríos',
      grades: {
        quimestre1: {
          parcial1: 9.2,
          parcial2: 9.0,
          examen: 9.1,
          final: 9.08,
        },
        quimestre2: {
          parcial1: 9.3,
          parcial2: 9.0,
          examen: 9.2,
          final: 9.12,
        },
        promedioFinal: 9.10,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '2B-017',
      name: 'Dylan Javier Mendieta',
      grades: {
        quimestre1: {
          parcial1: 7.0,
          parcial2: 7.2,
          examen: 6.8,
          final: 7.08,
        },
        quimestre2: {
          parcial1: 7.4,
          parcial2: 7.0,
          examen: 7.2,
          final: 7.20,
        },
        promedioFinal: 7.14,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '2B-018',
      name: 'Valentina Sofía Cedeño',
      grades: {
        quimestre1: {
          parcial1: 8.4,
          parcial2: 8.7,
          examen: 8.5,
          final: 8.66,
        },
        quimestre2: {
          parcial1: 8.8,
          parcial2: 8.6,
          examen: 8.9,
          final: 8.74,
        },
        promedioFinal: 8.70,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '2B-019',
      name: 'Mateo Alejandro Ponce',
      grades: {
        quimestre1: {
          parcial1: 7.8,
          parcial2: 8.0,
          examen: 7.5,
          final: 7.82,
        },
        quimestre2: {
          parcial1: 8.1,
          parcial2: 7.9,
          examen: 8.0,
          final: 8.00,
        },
        promedioFinal: 7.91,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '2B-020',
      name: 'Sofía Emilia Andrade',
      grades: {
        quimestre1: {
          parcial1: 9.0,
          parcial2: 8.8,
          examen: 9.2,
          final: 8.98,
        },
        quimestre2: {
          parcial1: 9.1,
          parcial2: 9.3,
          examen: 9.0,
          final: 9.18,
        },
        promedioFinal: 9.08,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '2B-021',
      name: 'Sebastián Andrés Mera',
      grades: {
        quimestre1: {
          parcial1: 6.8,
          parcial2: 7.1,
          examen: 6.5,
          final: 6.94,
        },
        quimestre2: {
          parcial1: 7.0,
          parcial2: 7.3,
          examen: 6.9,
          final: 7.12,
        },
        promedioFinal: 7.03,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '2B-022',
      name: 'Isabella Nicole Ruiz',
      grades: {
        quimestre1: {
          parcial1: 8.9,
          parcial2: 9.1,
          examen: 8.8,
          final: 8.98,
        },
        quimestre2: {
          parcial1: 9.2,
          parcial2: 9.0,
          examen: 9.1,
          final: 9.08,
        },
        promedioFinal: 9.03,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '2B-023',
      name: 'Nicolás Javier León',
      grades: {
        quimestre1: {
          parcial1: 7.5,
          parcial2: 7.8,
          examen: 7.2,
          final: 7.55,
        },
        quimestre2: {
          parcial1: 7.9,
          parcial2: 8.0,
          examen: 7.6,
          final: 7.88,
        },
        promedioFinal: 7.72,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '2B-024',
      name: 'María José Zambrano',
      grades: {
        quimestre1: {
          parcial1: 9.4,
          parcial2: 9.2,
          examen: 9.5,
          final: 9.34,
        },
        quimestre2: {
          parcial1: 9.6,
          parcial2: 9.3,
          examen: 9.4,
          final: 9.44,
        },
        promedioFinal: 9.39,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

        {
      id: '2B-025',
      name: 'Juan David Herrera',
      grades: {
        quimestre1: {
          parcial1: 8.2,
          parcial2: 8.4,
          examen: 8.0,
          final: 8.24,
        },
        quimestre2: {
          parcial1: 8.5,
          parcial2: 8.3,
          examen: 8.6,
          final: 8.44,
        },
        promedioFinal: 8.34,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '2B-026',
      name: 'Ana Paula Guerrero',
      grades: {
        quimestre1: {
          parcial1: 7.6,
          parcial2: 7.9,
          examen: 7.5,
          final: 7.70,
        },
        quimestre2: {
          parcial1: 7.8,
          parcial2: 8.1,
          examen: 7.9,
          final: 7.94,
        },
        promedioFinal: 7.82,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '2B-027',
      name: 'Martín Alejandro Vera',
      grades: {
        quimestre1: {
          parcial1: 9.1,
          parcial2: 8.9,
          examen: 9.0,
          final: 9.00,
        },
        quimestre2: {
          parcial1: 9.2,
          parcial2: 9.1,
          examen: 9.3,
          final: 9.18,
        },
        promedioFinal: 9.09,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '2B-028',
      name: 'Gabriela Fernanda Cárdenas',
      grades: {
        quimestre1: {
          parcial1: 8.0,
          parcial2: 8.2,
          examen: 7.8,
          final: 8.04,
        },
        quimestre2: {
          parcial1: 8.3,
          parcial2: 8.0,
          examen: 8.1,
          final: 8.14,
        },
        promedioFinal: 8.09,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '2B-029',
      name: 'Luis Fernando Molina',
      grades: {
        quimestre1: {
          parcial1: 6.9,
          parcial2: 7.2,
          examen: 7.0,
          final: 7.04,
        },
        quimestre2: {
          parcial1: 7.3,
          parcial2: 7.1,
          examen: 7.2,
          final: 7.20,
        },
        promedioFinal: 7.12,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '2B-030',
      name: 'Daniela Alejandra Torres',
      grades: {
        quimestre1: {
          parcial1: 8.7,
          parcial2: 8.5,
          examen: 8.9,
          final: 8.66,
        },
        quimestre2: {
          parcial1: 8.9,
          parcial2: 8.8,
          examen: 8.7,
          final: 8.82,
        },
        promedioFinal: 8.74,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '2B-031',
      name: 'Andrés Sebastián Vaca',
      grades: {
        quimestre1: {
          parcial1: 7.2,
          parcial2: 7.5,
          examen: 7.0,
          final: 7.28,
        },
        quimestre2: {
          parcial1: 7.6,
          parcial2: 7.4,
          examen: 7.8,
          final: 7.56,
        },
        promedioFinal: 7.42,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '2B-032',
      name: 'Renata Isabel Paredes',
      grades: {
        quimestre1: {
          parcial1: 9.5,
          parcial2: 9.3,
          examen: 9.6,
          final: 9.44,
        },
        quimestre2: {
          parcial1: 9.4,
          parcial2: 9.6,
          examen: 9.5,
          final: 9.50,
        },
        promedioFinal: 9.47,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '2B-033',
      name: 'Cristóbal Nicolás Salazar',
      grades: {
        quimestre1: {
          parcial1: 8.1,
          parcial2: 8.3,
          examen: 8.0,
          final: 8.16,
        },
        quimestre2: {
          parcial1: 8.2,
          parcial2: 8.4,
          examen: 8.3,
          final: 8.30,
        },
        promedioFinal: 8.23,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '2B-034',
      name: 'Alejandra Nicole Méndez',
      grades: {
        quimestre1: {
          parcial1: 7.7,
          parcial2: 7.9,
          examen: 7.6,
          final: 7.76,
        },
        quimestre2: {
          parcial1: 8.0,
          parcial2: 7.8,
          examen: 8.1,
          final: 7.94,
        },
        promedioFinal: 7.85,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '2B-035',
      name: 'José Miguel Espinoza',
      grades: {
        quimestre1: {
          parcial1: 8.6,
          parcial2: 8.8,
          examen: 8.4,
          final: 8.64,
        },
        quimestre2: {
          parcial1: 8.9,
          parcial2: 8.7,
          examen: 8.8,
          final: 8.80,
        },
        promedioFinal: 8.72,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

        {
      id: '2B-036',
      name: 'Paula Andrea Castillo',
      grades: {
        quimestre1: {
          parcial1: 8.3,
          parcial2: 8.1,
          examen: 8.2,
          final: 8.20,
        },
        quimestre2: {
          parcial1: 8.5,
          parcial2: 8.4,
          examen: 8.6,
          final: 8.48,
        },
        promedioFinal: 8.34,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '2B-037',
      name: 'Jorge Luis Acosta',
      grades: {
        quimestre1: {
          parcial1: 7.4,
          parcial2: 7.6,
          examen: 7.2,
          final: 7.44,
        },
        quimestre2: {
          parcial1: 7.7,
          parcial2: 7.5,
          examen: 7.6,
          final: 7.60,
        },
        promedioFinal: 7.52,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '2B-038',
      name: 'Micaela Fernanda Ortiz',
      grades: {
        quimestre1: {
          parcial1: 9.0,
          parcial2: 9.2,
          examen: 8.9,
          final: 9.06,
        },
        quimestre2: {
          parcial1: 9.1,
          parcial2: 9.3,
          examen: 9.0,
          final: 9.16,
        },
        promedioFinal: 9.11,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '2B-039',
      name: 'Diego Esteban Lema',
      grades: {
        quimestre1: {
          parcial1: 8.5,
          parcial2: 8.3,
          examen: 8.4,
          final: 8.42,
        },
        quimestre2: {
          parcial1: 8.6,
          parcial2: 8.8,
          examen: 8.5,
          final: 8.66,
        },
        promedioFinal: 8.54,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '2B-040',
      name: 'Carolina Belén Rojas',
      grades: {
        quimestre1: {
          parcial1: 6.7,
          parcial2: 6.9,
          examen: 6.5,
          final: 6.74,
        },
        quimestre2: {
          parcial1: 7.0,
          parcial2: 6.8,
          examen: 7.1,
          final: 6.94,
        },
        promedioFinal: 6.84,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

  ], 
    '2do BGU - Paralelo C': [
    {
      id: '2C-001',
      name: 'Ariel Santillán Vega',
      grades: {
        quimestre1: {
          parcial1: 8.8,
          parcial2: 9.0,
          examen: 8.5,
          final: 8.82,
        },
        quimestre2: {
          parcial1: 9.1,
          parcial2: 8.7,
          examen: 9.0,
          final: 8.88,
        },
        promedioFinal: 8.85,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '2C-002',
      name: 'Camila Esperanza Ríos',
      grades: {
        quimestre1: {
          parcial1: 9.2,
          parcial2: 9.0,
          examen: 9.1,
          final: 9.08,
        },
        quimestre2: {
          parcial1: 9.3,
          parcial2: 9.0,
          examen: 9.2,
          final: 9.12,
        },
        promedioFinal: 9.10,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '2C-003',
      name: 'Dylan Javier Mendieta',
      grades: {
        quimestre1: {
          parcial1: 7.0,
          parcial2: 7.2,
          examen: 6.8,
          final: 7.08,
        },
        quimestre2: {
          parcial1: 7.4,
          parcial2: 7.0,
          examen: 7.2,
          final: 7.20,
        },
        promedioFinal: 7.14,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '2C-004',
      name: 'Valentina Sofía Cedeño',
      grades: {
        quimestre1: {
          parcial1: 8.4,
          parcial2: 8.7,
          examen: 8.5,
          final: 8.66,
        },
        quimestre2: {
          parcial1: 8.8,
          parcial2: 8.6,
          examen: 8.9,
          final: 8.74,
        },
        promedioFinal: 8.70,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '2C-005',
      name: 'Mateo Alejandro Ponce',
      grades: {
        quimestre1: {
          parcial1: 7.8,
          parcial2: 8.0,
          examen: 7.5,
          final: 7.82,
        },
        quimestre2: {
          parcial1: 8.1,
          parcial2: 7.9,
          examen: 8.0,
          final: 8.00,
        },
        promedioFinal: 7.91,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '2C-006',
      name: 'Sofía Emilia Andrade',
      grades: {
        quimestre1: {
          parcial1: 9.0,
          parcial2: 8.8,
          examen: 9.2,
          final: 8.98,
        },
        quimestre2: {
          parcial1: 9.1,
          parcial2: 9.3,
          examen: 9.0,
          final: 9.18,
        },
        promedioFinal: 9.08,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '2C-007',
      name: 'Sebastián Andrés Mera',
      grades: {
        quimestre1: {
          parcial1: 6.8,
          parcial2: 7.1,
          examen: 6.5,
          final: 6.94,
        },
        quimestre2: {
          parcial1: 7.0,
          parcial2: 7.3,
          examen: 6.9,
          final: 7.12,
        },
        promedioFinal: 7.03,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '2C-008',
      name: 'Isabella Nicole Ruiz',
      grades: {
        quimestre1: {
          parcial1: 8.9,
          parcial2: 9.1,
          examen: 8.8,
          final: 8.98,
        },
        quimestre2: {
          parcial1: 9.2,
          parcial2: 9.0,
          examen: 9.1,
          final: 9.08,
        },
        promedioFinal: 9.03,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '2C-009',
      name: 'Nicolás Javier León',
      grades: {
        quimestre1: {
          parcial1: 7.5,
          parcial2: 7.8,
          examen: 7.2,
          final: 7.55,
        },
        quimestre2: {
          parcial1: 7.9,
          parcial2: 8.0,
          examen: 7.6,
          final: 7.88,
        },
        promedioFinal: 7.72,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '2C-010',
      name: 'María José Zambrano',
      grades: {
        quimestre1: {
          parcial1: 9.4,
          parcial2: 9.2,
          examen: 9.5,
          final: 9.34,
        },
        quimestre2: {
          parcial1: 9.6,
          parcial2: 9.3,
          examen: 9.4,
          final: 9.44,
        },
        promedioFinal: 9.39,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

        {
      id: '2C-011',
      name: 'Juan David Herrera',
      grades: {
        quimestre1: {
          parcial1: 8.2,
          parcial2: 8.4,
          examen: 8.0,
          final: 8.24,
        },
        quimestre2: {
          parcial1: 8.5,
          parcial2: 8.3,
          examen: 8.6,
          final: 8.44,
        },
        promedioFinal: 8.34,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '2C-012',
      name: 'Ana Paula Guerrero',
      grades: {
        quimestre1: {
          parcial1: 7.6,
          parcial2: 7.9,
          examen: 7.5,
          final: 7.70,
        },
        quimestre2: {
          parcial1: 7.8,
          parcial2: 8.1,
          examen: 7.9,
          final: 7.94,
        },
        promedioFinal: 7.82,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '2C-013',
      name: 'Martín Alejandro Vera',
      grades: {
        quimestre1: {
          parcial1: 9.1,
          parcial2: 8.9,
          examen: 9.0,
          final: 9.00,
        },
        quimestre2: {
          parcial1: 9.2,
          parcial2: 9.1,
          examen: 9.3,
          final: 9.18,
        },
        promedioFinal: 9.09,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '2C-014',
      name: 'Gabriela Fernanda Cárdenas',
      grades: {
        quimestre1: {
          parcial1: 8.0,
          parcial2: 8.2,
          examen: 7.8,
          final: 8.04,
        },
        quimestre2: {
          parcial1: 8.3,
          parcial2: 8.0,
          examen: 8.1,
          final: 8.14,
        },
        promedioFinal: 8.09,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '2C-015',
      name: 'Luis Fernando Molina',
      grades: {
        quimestre1: {
          parcial1: 6.9,
          parcial2: 7.2,
          examen: 7.0,
          final: 7.04,
        },
        quimestre2: {
          parcial1: 7.3,
          parcial2: 7.1,
          examen: 7.2,
          final: 7.20,
        },
        promedioFinal: 7.12,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '2C-016',
      name: 'Daniela Alejandra Torres',
      grades: {
        quimestre1: {
          parcial1: 8.7,
          parcial2: 8.5,
          examen: 8.9,
          final: 8.66,
        },
        quimestre2: {
          parcial1: 8.9,
          parcial2: 8.8,
          examen: 8.7,
          final: 8.82,
        },
        promedioFinal: 8.74,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '2C-017',
      name: 'Andrés Sebastián Vaca',
      grades: {
        quimestre1: {
          parcial1: 7.2,
          parcial2: 7.5,
          examen: 7.0,
          final: 7.28,
        },
        quimestre2: {
          parcial1: 7.6,
          parcial2: 7.4,
          examen: 7.8,
          final: 7.56,
        },
        promedioFinal: 7.42,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '2C-018',
      name: 'Renata Isabel Paredes',
      grades: {
        quimestre1: {
          parcial1: 9.5,
          parcial2: 9.3,
          examen: 9.6,
          final: 9.44,
        },
        quimestre2: {
          parcial1: 9.4,
          parcial2: 9.6,
          examen: 9.5,
          final: 9.50,
        },
        promedioFinal: 9.47,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '2C-019',
      name: 'Cristóbal Nicolás Salazar',
      grades: {
        quimestre1: {
          parcial1: 8.1,
          parcial2: 8.3,
          examen: 8.0,
          final: 8.16,
        },
        quimestre2: {
          parcial1: 8.2,
          parcial2: 8.4,
          examen: 8.3,
          final: 8.30,
        },
        promedioFinal: 8.23,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '2C-020',
      name: 'Alejandra Nicole Méndez',
      grades: {
        quimestre1: {
          parcial1: 7.7,
          parcial2: 7.9,
          examen: 7.6,
          final: 7.76,
        },
        quimestre2: {
          parcial1: 8.0,
          parcial2: 7.8,
          examen: 8.1,
          final: 7.94,
        },
        promedioFinal: 7.85,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '2C-021',
      name: 'José Miguel Espinoza',
      grades: {
        quimestre1: {
          parcial1: 8.6,
          parcial2: 8.8,
          examen: 8.4,
          final: 8.64,
        },
        quimestre2: {
          parcial1: 8.9,
          parcial2: 8.7,
          examen: 8.8,
          final: 8.80,
        },
        promedioFinal: 8.72,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

        {
      id: '2C-022',
      name: 'Paula Andrea Castillo',
      grades: {
        quimestre1: {
          parcial1: 8.3,
          parcial2: 8.1,
          examen: 8.2,
          final: 8.20,
        },
        quimestre2: {
          parcial1: 8.5,
          parcial2: 8.4,
          examen: 8.6,
          final: 8.48,
        },
        promedioFinal: 8.34,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '2C-023',
      name: 'Jorge Luis Acosta',
      grades: {
        quimestre1: {
          parcial1: 7.4,
          parcial2: 7.6,
          examen: 7.2,
          final: 7.44,
        },
        quimestre2: {
          parcial1: 7.7,
          parcial2: 7.5,
          examen: 7.6,
          final: 7.60,
        },
        promedioFinal: 7.52,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '2C-024',
      name: 'Micaela Fernanda Ortiz',
      grades: {
        quimestre1: {
          parcial1: 9.0,
          parcial2: 9.2,
          examen: 8.9,
          final: 9.06,
        },
        quimestre2: {
          parcial1: 9.1,
          parcial2: 9.3,
          examen: 9.0,
          final: 9.16,
        },
        promedioFinal: 9.11,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '2C-025',
      name: 'Diego Esteban Lema',
      grades: {
        quimestre1: {
          parcial1: 8.5,
          parcial2: 8.3,
          examen: 8.4,
          final: 8.42,
        },
        quimestre2: {
          parcial1: 8.6,
          parcial2: 8.8,
          examen: 8.5,
          final: 8.66,
        },
        promedioFinal: 8.54,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '2C-026',
      name: 'Carolina Belén Rojas',
      grades: {
        quimestre1: {
          parcial1: 6.7,
          parcial2: 6.9,
          examen: 6.5,
          final: 6.74,
        },
        quimestre2: {
          parcial1: 7.0,
          parcial2: 6.8,
          examen: 7.1,
          final: 6.94,
        },
        promedioFinal: 6.84,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

        {
      id: '2C-027',
      name: 'Fernando Javier Rosero',
      grades: {
        quimestre1: {
          parcial1: 8.7,
          parcial2: 8.9,
          examen: 8.6,
          final: 8.76,
        },
        quimestre2: {
          parcial1: 8.8,
          parcial2: 8.7,
          examen: 8.9,
          final: 8.78,
        },
        promedioFinal: 8.77,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '2C-028',
      name: 'Luciana Sofía Paredes',
      grades: {
        quimestre1: {
          parcial1: 9.3,
          parcial2: 9.1,
          examen: 9.2,
          final: 9.20,
        },
        quimestre2: {
          parcial1: 9.4,
          parcial2: 9.2,
          examen: 9.3,
          final: 9.30,
        },
        promedioFinal: 9.25,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '2C-029',
      name: 'Ricardo Andrés Yánez',
      grades: {
        quimestre1: {
          parcial1: 7.9,
          parcial2: 8.1,
          examen: 7.8,
          final: 8.00,
        },
        quimestre2: {
          parcial1: 8.2,
          parcial2: 8.0,
          examen: 8.1,
          final: 8.08,
        },
        promedioFinal: 8.04,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '2C-030',
      name: 'Natalia Elizabeth Viteri',
      grades: {
        quimestre1: {
          parcial1: 8.8,
          parcial2: 8.6,
          examen: 8.7,
          final: 8.70,
        },
        quimestre2: {
          parcial1: 8.9,
          parcial2: 9.0,
          examen: 8.8,
          final: 8.92,
        },
        promedioFinal: 8.81,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '2C-031',
      name: 'Emmanuel David Cárdenas',
      grades: {
        quimestre1: {
          parcial1: 6.8,
          parcial2: 7.0,
          examen: 6.7,
          final: 6.86,
        },
        quimestre2: {
          parcial1: 7.2,
          parcial2: 7.0,
          examen: 7.1,
          final: 7.10,
        },
        promedioFinal: 6.98,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '2C-032',
      name: 'Victoria Alejandra Núñez',
      grades: {
        quimestre1: {
          parcial1: 9.6,
          parcial2: 9.4,
          examen: 9.5,
          final: 9.50,
        },
        quimestre2: {
          parcial1: 9.7,
          parcial2: 9.5,
          examen: 9.6,
          final: 9.60,
        },
        promedioFinal: 9.55,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

        {
      id: '2C-033',
      name: 'Mateo Sebastián Hidalgo',
      grades: {
        quimestre1: {
          parcial1: 8.1,
          parcial2: 8.4,
          examen: 8.2,
          final: 8.24,
        },
        quimestre2: {
          parcial1: 8.5,
          parcial2: 8.3,
          examen: 8.4,
          final: 8.40,
        },
        promedioFinal: 8.32,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '2C-034',
      name: 'Daniela Sofía Cabrera',
      grades: {
        quimestre1: {
          parcial1: 7.3,
          parcial2: 7.5,
          examen: 7.2,
          final: 7.36,
        },
        quimestre2: {
          parcial1: 7.6,
          parcial2: 7.8,
          examen: 7.5,
          final: 7.66,
        },
        promedioFinal: 7.51,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '2C-035',
      name: 'Alejandro José Villacís',
      grades: {
        quimestre1: {
          parcial1: 8.9,
          parcial2: 9.0,
          examen: 8.8,
          final: 8.92,
        },
        quimestre2: {
          parcial1: 9.0,
          parcial2: 8.8,
          examen: 9.1,
          final: 8.94,
        },
        promedioFinal: 8.93,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '2C-036',
      name: 'Emilia Fernanda Ponce',
      grades: {
        quimestre1: {
          parcial1: 7.7,
          parcial2: 7.9,
          examen: 7.6,
          final: 7.76,
        },
        quimestre2: {
          parcial1: 8.0,
          parcial2: 7.8,
          examen: 7.9,
          final: 7.90,
        },
        promedioFinal: 7.83,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '2C-037',
      name: 'Gabriel Andrés Salinas',
      grades: {
        quimestre1: {
          parcial1: 8.4,
          parcial2: 8.2,
          examen: 8.3,
          final: 8.30,
        },
        quimestre2: {
          parcial1: 8.6,
          parcial2: 8.5,
          examen: 8.4,
          final: 8.52,
        },
        promedioFinal: 8.41,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '2C-038',
      name: 'Isabel Cristina Mora',
      grades: {
        quimestre1: {
          parcial1: 9.1,
          parcial2: 9.3,
          examen: 9.0,
          final: 9.16,
        },
        quimestre2: {
          parcial1: 9.2,
          parcial2: 9.4,
          examen: 9.3,
          final: 9.30,
        },
        promedioFinal: 9.23,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '2C-039',
      name: 'Kevin Alexander Guamán',
      grades: {
        quimestre1: {
          parcial1: 6.5,
          parcial2: 6.8,
          examen: 6.4,
          final: 6.60,
        },
        quimestre2: {
          parcial1: 6.9,
          parcial2: 6.7,
          examen: 6.8,
          final: 6.80,
        },
        promedioFinal: 6.70,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '2C-040',
      name: 'Mónica Valentina Cobo',
      grades: {
        quimestre1: {
          parcial1: 8.6,
          parcial2: 8.8,
          examen: 8.7,
          final: 8.70,
        },
        quimestre2: {
          parcial1: 8.9,
          parcial2: 8.7,
          examen: 8.8,
          final: 8.80,
        },
        promedioFinal: 8.75,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    
    },
  
  ],

    '2do BGU - Paralelo D': [
    {
      id: '2D-001',
      name: 'Bruno Alejandro Díaz',
      grades: {
        quimestre1: {
          parcial1: 8.1,
          parcial2: 8.3,
          examen: 8.0,
          final: 8.18,
        },
        quimestre2: {
          parcial1: 8.4,
          parcial2: 8.2,
          examen: 8.3,
          final: 8.28,
        },
        promedioFinal: 8.23,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '2D-002',
      name: 'Elena Sofía Cisneros',
      grades: {
        quimestre1: {
          parcial1: 6.5,
          parcial2: 6.8,
          examen: 6.4,
          final: 6.62,
        },
        quimestre2: {
          parcial1: 6.9,
          parcial2: 6.7,
          examen: 6.8,
          final: 6.80,
        },
        promedioFinal: 6.71,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '2D-003',
      name: 'Ignacio Javier Paredes',
      grades: {
        quimestre1: {
          parcial1: 9.4,
          parcial2: 9.2,
          examen: 9.3,
          final: 9.28,
        },
        quimestre2: {
          parcial1: 9.5,
          parcial2: 9.3,
          examen: 9.4,
          final: 9.40,
        },
        promedioFinal: 9.34,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '2D-004',
      name: 'Mariana Belén Tapia',
      grades: {
        quimestre1: {
          parcial1: 8.7,
          parcial2: 8.5,
          examen: 8.6,
          final: 8.60,
        },
        quimestre2: {
          parcial1: 8.8,
          parcial2: 8.6,
          examen: 8.7,
          final: 8.68,
        },
        promedioFinal: 8.64,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '2D-005',
      name: 'Tomás Alejandro Lara',
      grades: {
        quimestre1: {
          parcial1: 7.6,
          parcial2: 7.8,
          examen: 7.5,
          final: 7.70,
        },
        quimestre2: {
          parcial1: 7.9,
          parcial2: 8.0,
          examen: 7.7,
          final: 7.88,
        },
        promedioFinal: 7.79,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '2D-006',
      name: 'Paula Andrea Villamar',
      grades: {
        quimestre1: {
          parcial1: 9.0,
          parcial2: 9.2,
          examen: 9.1,
          final: 9.12,
        },
        quimestre2: {
          parcial1: 9.1,
          parcial2: 9.3,
          examen: 9.2,
          final: 9.24,
        },
        promedioFinal: 9.18,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '2D-007',
      name: 'Samuel Esteban Ortiz',
      grades: {
        quimestre1: {
          parcial1: 7.1,
          parcial2: 7.3,
          examen: 7.0,
          final: 7.20,
        },
        quimestre2: {
          parcial1: 7.5,
          parcial2: 7.2,
          examen: 7.4,
          final: 7.36,
        },
        promedioFinal: 7.28,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '2D-008',
      name: 'Renata Nicole Flores',
      grades: {
        quimestre1: {
          parcial1: 8.8,
          parcial2: 8.9,
          examen: 8.7,
          final: 8.82,
        },
        quimestre2: {
          parcial1: 9.0,
          parcial2: 8.8,
          examen: 8.9,
          final: 8.90,
        },
        promedioFinal: 8.86,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '2D-009',
      name: 'David Andrés Cárdenas',
      grades: {
        quimestre1: {
          parcial1: 8.0,
          parcial2: 7.8,
          examen: 7.9,
          final: 7.90,
        },
        quimestre2: {
          parcial1: 8.2,
          parcial2: 8.0,
          examen: 8.1,
          final: 8.10,
        },
        promedioFinal: 8.00,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '2D-010',
      name: 'Valeria Isabel Molina',
      grades: {
        quimestre1: {
          parcial1: 9.3,
          parcial2: 9.1,
          examen: 9.2,
          final: 9.18,
        },
        quimestre2: {
          parcial1: 9.4,
          parcial2: 9.2,
          examen: 9.3,
          final: 9.30,
        },
        promedioFinal: 9.24,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

        {
      id: '2D-011',
      name: 'Joaquín Andrés Salazar',
      grades: {
        quimestre1: {
          parcial1: 8.2,
          parcial2: 8.4,
          examen: 8.0,
          final: 8.24,
        },
        quimestre2: {
          parcial1: 8.5,
          parcial2: 8.3,
          examen: 8.4,
          final: 8.42,
        },
        promedioFinal: 8.33,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '2D-012',
      name: 'Isabella Doménica Paredes',
      grades: {
        quimestre1: {
          parcial1: 9.1,
          parcial2: 9.3,
          examen: 9.0,
          final: 9.18,
        },
        quimestre2: {
          parcial1: 9.2,
          parcial2: 9.4,
          examen: 9.3,
          final: 9.32,
        },
        promedioFinal: 9.25,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '2D-013',
      name: 'Andrés Felipe Mora',
      grades: {
        quimestre1: {
          parcial1: 7.3,
          parcial2: 7.5,
          examen: 7.1,
          final: 7.36,
        },
        quimestre2: {
          parcial1: 7.6,
          parcial2: 7.4,
          examen: 7.5,
          final: 7.50,
        },
        promedioFinal: 7.43,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '2D-014',
      name: 'Gabriela Fernanda León',
      grades: {
        quimestre1: {
          parcial1: 8.6,
          parcial2: 8.8,
          examen: 8.5,
          final: 8.68,
        },
        quimestre2: {
          parcial1: 8.9,
          parcial2: 8.7,
          examen: 8.8,
          final: 8.80,
        },
        promedioFinal: 8.74,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

     {
      id: '2D-015',
      name: 'Ariel Santillán Vega',
      grades: {
        quimestre1: {
          parcial1: 8.8,
          parcial2: 9.0,
          examen: 8.5,
          final: 8.82,
        },
        quimestre2: {
          parcial1: 9.1,
          parcial2: 8.7,
          examen: 9.0,
          final: 8.88,
        },
        promedioFinal: 8.85,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '2D-016',
      name: 'Camila Esperanza Ríos',
      grades: {
        quimestre1: {
          parcial1: 9.2,
          parcial2: 9.0,
          examen: 9.1,
          final: 9.08,
        },
        quimestre2: {
          parcial1: 9.3,
          parcial2: 9.0,
          examen: 9.2,
          final: 9.12,
        },
        promedioFinal: 9.10,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '2D-017',
      name: 'Dylan Javier Mendieta',
      grades: {
        quimestre1: {
          parcial1: 7.0,
          parcial2: 7.2,
          examen: 6.8,
          final: 7.08,
        },
        quimestre2: {
          parcial1: 7.4,
          parcial2: 7.0,
          examen: 7.2,
          final: 7.20,
        },
        promedioFinal: 7.14,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '2D-018',
      name: 'Valentina Sofía Cedeño',
      grades: {
        quimestre1: {
          parcial1: 8.4,
          parcial2: 8.7,
          examen: 8.5,
          final: 8.66,
        },
        quimestre2: {
          parcial1: 8.8,
          parcial2: 8.6,
          examen: 8.9,
          final: 8.74,
        },
        promedioFinal: 8.70,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '2D-019',
      name: 'Mateo Alejandro Ponce',
      grades: {
        quimestre1: {
          parcial1: 7.8,
          parcial2: 8.0,
          examen: 7.5,
          final: 7.82,
        },
        quimestre2: {
          parcial1: 8.1,
          parcial2: 7.9,
          examen: 8.0,
          final: 8.00,
        },
        promedioFinal: 7.91,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '2D-020',
      name: 'Sofía Emilia Andrade',
      grades: {
        quimestre1: {
          parcial1: 9.0,
          parcial2: 8.8,
          examen: 9.2,
          final: 8.98,
        },
        quimestre2: {
          parcial1: 9.1,
          parcial2: 9.3,
          examen: 9.0,
          final: 9.18,
        },
        promedioFinal: 9.08,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '2D-021',
      name: 'Sebastián Andrés Mera',
      grades: {
        quimestre1: {
          parcial1: 6.8,
          parcial2: 7.1,
          examen: 6.5,
          final: 6.94,
        },
        quimestre2: {
          parcial1: 7.0,
          parcial2: 7.3,
          examen: 6.9,
          final: 7.12,
        },
        promedioFinal: 7.03,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '2D-022',
      name: 'Isabella Nicole Ruiz',
      grades: {
        quimestre1: {
          parcial1: 8.9,
          parcial2: 9.1,
          examen: 8.8,
          final: 8.98,
        },
        quimestre2: {
          parcial1: 9.2,
          parcial2: 9.0,
          examen: 9.1,
          final: 9.08,
        },
        promedioFinal: 9.03,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '2D-023',
      name: 'Nicolás Javier León',
      grades: {
        quimestre1: {
          parcial1: 7.5,
          parcial2: 7.8,
          examen: 7.2,
          final: 7.55,
        },
        quimestre2: {
          parcial1: 7.9,
          parcial2: 8.0,
          examen: 7.6,
          final: 7.88,
        },
        promedioFinal: 7.72,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '2D-024',
      name: 'María José Zambrano',
      grades: {
        quimestre1: {
          parcial1: 9.4,
          parcial2: 9.2,
          examen: 9.5,
          final: 9.34,
        },
        quimestre2: {
          parcial1: 9.6,
          parcial2: 9.3,
          examen: 9.4,
          final: 9.44,
        },
        promedioFinal: 9.39,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

        {
      id: '2D-025',
      name: 'Juan David Herrera',
      grades: {
        quimestre1: {
          parcial1: 8.2,
          parcial2: 8.4,
          examen: 8.0,
          final: 8.24,
        },
        quimestre2: {
          parcial1: 8.5,
          parcial2: 8.3,
          examen: 8.6,
          final: 8.44,
        },
        promedioFinal: 8.34,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '2D-026',
      name: 'Ana Paula Guerrero',
      grades: {
        quimestre1: {
          parcial1: 7.6,
          parcial2: 7.9,
          examen: 7.5,
          final: 7.70,
        },
        quimestre2: {
          parcial1: 7.8,
          parcial2: 8.1,
          examen: 7.9,
          final: 7.94,
        },
        promedioFinal: 7.82,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '2D-027',
      name: 'Martín Alejandro Vera',
      grades: {
        quimestre1: {
          parcial1: 9.1,
          parcial2: 8.9,
          examen: 9.0,
          final: 9.00,
        },
        quimestre2: {
          parcial1: 9.2,
          parcial2: 9.1,
          examen: 9.3,
          final: 9.18,
        },
        promedioFinal: 9.09,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '2D-028',
      name: 'Gabriela Fernanda Cárdenas',
      grades: {
        quimestre1: {
          parcial1: 8.0,
          parcial2: 8.2,
          examen: 7.8,
          final: 8.04,
        },
        quimestre2: {
          parcial1: 8.3,
          parcial2: 8.0,
          examen: 8.1,
          final: 8.14,
        },
        promedioFinal: 8.09,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '2D-029',
      name: 'Luis Fernando Molina',
      grades: {
        quimestre1: {
          parcial1: 6.9,
          parcial2: 7.2,
          examen: 7.0,
          final: 7.04,
        },
        quimestre2: {
          parcial1: 7.3,
          parcial2: 7.1,
          examen: 7.2,
          final: 7.20,
        },
        promedioFinal: 7.12,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '2D-030',
      name: 'Daniela Alejandra Torres',
      grades: {
        quimestre1: {
          parcial1: 8.7,
          parcial2: 8.5,
          examen: 8.9,
          final: 8.66,
        },
        quimestre2: {
          parcial1: 8.9,
          parcial2: 8.8,
          examen: 8.7,
          final: 8.82,
        },
        promedioFinal: 8.74,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '2D-031',
      name: 'Andrés Sebastián Vaca',
      grades: {
        quimestre1: {
          parcial1: 7.2,
          parcial2: 7.5,
          examen: 7.0,
          final: 7.28,
        },
        quimestre2: {
          parcial1: 7.6,
          parcial2: 7.4,
          examen: 7.8,
          final: 7.56,
        },
        promedioFinal: 7.42,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '2D-032',
      name: 'Renata Isabel Paredes',
      grades: {
        quimestre1: {
          parcial1: 9.5,
          parcial2: 9.3,
          examen: 9.6,
          final: 9.44,
        },
        quimestre2: {
          parcial1: 9.4,
          parcial2: 9.6,
          examen: 9.5,
          final: 9.50,
        },
        promedioFinal: 9.47,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '2D-033',
      name: 'Cristóbal Nicolás Salazar',
      grades: {
        quimestre1: {
          parcial1: 8.1,
          parcial2: 8.3,
          examen: 8.0,
          final: 8.16,
        },
        quimestre2: {
          parcial1: 8.2,
          parcial2: 8.4,
          examen: 8.3,
          final: 8.30,
        },
        promedioFinal: 8.23,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '2D-034',
      name: 'Alejandra Nicole Méndez',
      grades: {
        quimestre1: {
          parcial1: 7.7,
          parcial2: 7.9,
          examen: 7.6,
          final: 7.76,
        },
        quimestre2: {
          parcial1: 8.0,
          parcial2: 7.8,
          examen: 8.1,
          final: 7.94,
        },
        promedioFinal: 7.85,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '2D-035',
      name: 'José Miguel Espinoza',
      grades: {
        quimestre1: {
          parcial1: 8.6,
          parcial2: 8.8,
          examen: 8.4,
          final: 8.64,
        },
        quimestre2: {
          parcial1: 8.9,
          parcial2: 8.7,
          examen: 8.8,
          final: 8.80,
        },
        promedioFinal: 8.72,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

        {
      id: '2D-036',
      name: 'Paula Andrea Castillo',
      grades: {
        quimestre1: {
          parcial1: 8.3,
          parcial2: 8.1,
          examen: 8.2,
          final: 8.20,
        },
        quimestre2: {
          parcial1: 8.5,
          parcial2: 8.4,
          examen: 8.6,
          final: 8.48,
        },
        promedioFinal: 8.34,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '2D-037',
      name: 'Jorge Luis Acosta',
      grades: {
        quimestre1: {
          parcial1: 7.4,
          parcial2: 7.6,
          examen: 7.2,
          final: 7.44,
        },
        quimestre2: {
          parcial1: 7.7,
          parcial2: 7.5,
          examen: 7.6,
          final: 7.60,
        },
        promedioFinal: 7.52,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '2D-038',
      name: 'Micaela Fernanda Ortiz',
      grades: {
        quimestre1: {
          parcial1: 9.0,
          parcial2: 9.2,
          examen: 8.9,
          final: 9.06,
        },
        quimestre2: {
          parcial1: 9.1,
          parcial2: 9.3,
          examen: 9.0,
          final: 9.16,
        },
        promedioFinal: 9.11,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '2D-039',
      name: 'Diego Esteban Lema',
      grades: {
        quimestre1: {
          parcial1: 8.5,
          parcial2: 8.3,
          examen: 8.4,
          final: 8.42,
        },
        quimestre2: {
          parcial1: 8.6,
          parcial2: 8.8,
          examen: 8.5,
          final: 8.66,
        },
        promedioFinal: 8.54,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '2D-040',
      name: 'Carolina Belén Rojas',
      grades: {
        quimestre1: {
          parcial1: 6.7,
          parcial2: 6.9,
          examen: 6.5,
          final: 6.74,
        },
        quimestre2: {
          parcial1: 7.0,
          parcial2: 6.8,
          examen: 7.1,
          final: 6.94,
        },
        promedioFinal: 6.84,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

  ],   
  

    '3ro BGU - Paralelo A': [
    {
      id: '3A-001',
      name: 'Ariel Santillán Vega',
      grades: {
        quimestre1: {
          parcial1: 8.8,
          parcial2: 9.0,
          examen: 8.5,
          final: 8.82,
        },
        quimestre2: {
          parcial1: 9.1,
          parcial2: 8.7,
          examen: 9.0,
          final: 8.88,
        },
        promedioFinal: 8.85,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '3A-002',
      name: 'Camila Esperanza Ríos',
      grades: {
        quimestre1: {
          parcial1: 9.2,
          parcial2: 9.0,
          examen: 9.1,
          final: 9.08,
        },
        quimestre2: {
          parcial1: 9.3,
          parcial2: 9.0,
          examen: 9.2,
          final: 9.12,
        },
        promedioFinal: 9.10,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '3A-003',
      name: 'Dylan Javier Mendieta',
      grades: {
        quimestre1: {
          parcial1: 7.0,
          parcial2: 7.2,
          examen: 6.8,
          final: 7.08,
        },
        quimestre2: {
          parcial1: 7.4,
          parcial2: 7.0,
          examen: 7.2,
          final: 7.20,
        },
        promedioFinal: 7.14,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '3A-004',
      name: 'Valentina Sofía Cedeño',
      grades: {
        quimestre1: {
          parcial1: 8.4,
          parcial2: 8.7,
          examen: 8.5,
          final: 8.66,
        },
        quimestre2: {
          parcial1: 8.8,
          parcial2: 8.6,
          examen: 8.9,
          final: 8.74,
        },
        promedioFinal: 8.70,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '3A-005',
      name: 'Mateo Alejandro Ponce',
      grades: {
        quimestre1: {
          parcial1: 7.8,
          parcial2: 8.0,
          examen: 7.5,
          final: 7.82,
        },
        quimestre2: {
          parcial1: 8.1,
          parcial2: 7.9,
          examen: 8.0,
          final: 8.00,
        },
        promedioFinal: 7.91,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '3A-006',
      name: 'Sofía Emilia Andrade',
      grades: {
        quimestre1: {
          parcial1: 9.0,
          parcial2: 8.8,
          examen: 9.2,
          final: 8.98,
        },
        quimestre2: {
          parcial1: 9.1,
          parcial2: 9.3,
          examen: 9.0,
          final: 9.18,
        },
        promedioFinal: 9.08,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '3A-007',
      name: 'Sebastián Andrés Mera',
      grades: {
        quimestre1: {
          parcial1: 6.8,
          parcial2: 7.1,
          examen: 6.5,
          final: 6.94,
        },
        quimestre2: {
          parcial1: 7.0,
          parcial2: 7.3,
          examen: 6.9,
          final: 7.12,
        },
        promedioFinal: 7.03,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '3A-008',
      name: 'Isabella Nicole Ruiz',
      grades: {
        quimestre1: {
          parcial1: 8.9,
          parcial2: 9.1,
          examen: 8.8,
          final: 8.98,
        },
        quimestre2: {
          parcial1: 9.2,
          parcial2: 9.0,
          examen: 9.1,
          final: 9.08,
        },
        promedioFinal: 9.03,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '3A-009',
      name: 'Nicolás Javier León',
      grades: {
        quimestre1: {
          parcial1: 7.5,
          parcial2: 7.8,
          examen: 7.2,
          final: 7.55,
        },
        quimestre2: {
          parcial1: 7.9,
          parcial2: 8.0,
          examen: 7.6,
          final: 7.88,
        },
        promedioFinal: 7.72,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '3A-010',
      name: 'María José Zambrano',
      grades: {
        quimestre1: {
          parcial1: 9.4,
          parcial2: 9.2,
          examen: 9.5,
          final: 9.34,
        },
        quimestre2: {
          parcial1: 9.6,
          parcial2: 9.3,
          examen: 9.4,
          final: 9.44,
        },
        promedioFinal: 9.39,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

        {
      id: '3A-011',
      name: 'Juan David Herrera',
      grades: {
        quimestre1: {
          parcial1: 8.2,
          parcial2: 8.4,
          examen: 8.0,
          final: 8.24,
        },
        quimestre2: {
          parcial1: 8.5,
          parcial2: 8.3,
          examen: 8.6,
          final: 8.44,
        },
        promedioFinal: 8.34,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '3A-012',
      name: 'Ana Paula Guerrero',
      grades: {
        quimestre1: {
          parcial1: 7.6,
          parcial2: 7.9,
          examen: 7.5,
          final: 7.70,
        },
        quimestre2: {
          parcial1: 7.8,
          parcial2: 8.1,
          examen: 7.9,
          final: 7.94,
        },
        promedioFinal: 7.82,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '3A-013',
      name: 'Martín Alejandro Vera',
      grades: {
        quimestre1: {
          parcial1: 9.1,
          parcial2: 8.9,
          examen: 9.0,
          final: 9.00,
        },
        quimestre2: {
          parcial1: 9.2,
          parcial2: 9.1,
          examen: 9.3,
          final: 9.18,
        },
        promedioFinal: 9.09,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '3A-014',
      name: 'Gabriela Fernanda Cárdenas',
      grades: {
        quimestre1: {
          parcial1: 8.0,
          parcial2: 8.2,
          examen: 7.8,
          final: 8.04,
        },
        quimestre2: {
          parcial1: 8.3,
          parcial2: 8.0,
          examen: 8.1,
          final: 8.14,
        },
        promedioFinal: 8.09,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '3A-015',
      name: 'Luis Fernando Molina',
      grades: {
        quimestre1: {
          parcial1: 6.9,
          parcial2: 7.2,
          examen: 7.0,
          final: 7.04,
        },
        quimestre2: {
          parcial1: 7.3,
          parcial2: 7.1,
          examen: 7.2,
          final: 7.20,
        },
        promedioFinal: 7.12,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '3A-016',
      name: 'Daniela Alejandra Torres',
      grades: {
        quimestre1: {
          parcial1: 8.7,
          parcial2: 8.5,
          examen: 8.9,
          final: 8.66,
        },
        quimestre2: {
          parcial1: 8.9,
          parcial2: 8.8,
          examen: 8.7,
          final: 8.82,
        },
        promedioFinal: 8.74,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '3A-017',
      name: 'Andrés Sebastián Vaca',
      grades: {
        quimestre1: {
          parcial1: 7.2,
          parcial2: 7.5,
          examen: 7.0,
          final: 7.28,
        },
        quimestre2: {
          parcial1: 7.6,
          parcial2: 7.4,
          examen: 7.8,
          final: 7.56,
        },
        promedioFinal: 7.42,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '3A-018',
      name: 'Renata Isabel Paredes',
      grades: {
        quimestre1: {
          parcial1: 9.5,
          parcial2: 9.3,
          examen: 9.6,
          final: 9.44,
        },
        quimestre2: {
          parcial1: 9.4,
          parcial2: 9.6,
          examen: 9.5,
          final: 9.50,
        },
        promedioFinal: 9.47,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '3A-019',
      name: 'Cristóbal Nicolás Salazar',
      grades: {
        quimestre1: {
          parcial1: 8.1,
          parcial2: 8.3,
          examen: 8.0,
          final: 8.16,
        },
        quimestre2: {
          parcial1: 8.2,
          parcial2: 8.4,
          examen: 8.3,
          final: 8.30,
        },
        promedioFinal: 8.23,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '3A-020',
      name: 'Alejandra Nicole Méndez',
      grades: {
        quimestre1: {
          parcial1: 7.7,
          parcial2: 7.9,
          examen: 7.6,
          final: 7.76,
        },
        quimestre2: {
          parcial1: 8.0,
          parcial2: 7.8,
          examen: 8.1,
          final: 7.94,
        },
        promedioFinal: 7.85,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '3A-021',
      name: 'José Miguel Espinoza',
      grades: {
        quimestre1: {
          parcial1: 8.6,
          parcial2: 8.8,
          examen: 8.4,
          final: 8.64,
        },
        quimestre2: {
          parcial1: 8.9,
          parcial2: 8.7,
          examen: 8.8,
          final: 8.80,
        },
        promedioFinal: 8.72,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

        {
      id: '3A-022',
      name: 'Paula Andrea Castillo',
      grades: {
        quimestre1: {
          parcial1: 8.3,
          parcial2: 8.1,
          examen: 8.2,
          final: 8.20,
        },
        quimestre2: {
          parcial1: 8.5,
          parcial2: 8.4,
          examen: 8.6,
          final: 8.48,
        },
        promedioFinal: 8.34,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '3A-023',
      name: 'Jorge Luis Acosta',
      grades: {
        quimestre1: {
          parcial1: 7.4,
          parcial2: 7.6,
          examen: 7.2,
          final: 7.44,
        },
        quimestre2: {
          parcial1: 7.7,
          parcial2: 7.5,
          examen: 7.6,
          final: 7.60,
        },
        promedioFinal: 7.52,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '3A-024',
      name: 'Micaela Fernanda Ortiz',
      grades: {
        quimestre1: {
          parcial1: 9.0,
          parcial2: 9.2,
          examen: 8.9,
          final: 9.06,
        },
        quimestre2: {
          parcial1: 9.1,
          parcial2: 9.3,
          examen: 9.0,
          final: 9.16,
        },
        promedioFinal: 9.11,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '3A-025',
      name: 'Diego Esteban Lema',
      grades: {
        quimestre1: {
          parcial1: 8.5,
          parcial2: 8.3,
          examen: 8.4,
          final: 8.42,
        },
        quimestre2: {
          parcial1: 8.6,
          parcial2: 8.8,
          examen: 8.5,
          final: 8.66,
        },
        promedioFinal: 8.54,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '3A-026',
      name: 'Carolina Belén Rojas',
      grades: {
        quimestre1: {
          parcial1: 6.7,
          parcial2: 6.9,
          examen: 6.5,
          final: 6.74,
        },
        quimestre2: {
          parcial1: 7.0,
          parcial2: 6.8,
          examen: 7.1,
          final: 6.94,
        },
        promedioFinal: 6.84,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

        {
      id: '3A-027',
      name: 'Fernando Javier Rosero',
      grades: {
        quimestre1: {
          parcial1: 8.7,
          parcial2: 8.9,
          examen: 8.6,
          final: 8.76,
        },
        quimestre2: {
          parcial1: 8.8,
          parcial2: 8.7,
          examen: 8.9,
          final: 8.78,
        },
        promedioFinal: 8.77,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '3A-028',
      name: 'Luciana Sofía Paredes',
      grades: {
        quimestre1: {
          parcial1: 9.3,
          parcial2: 9.1,
          examen: 9.2,
          final: 9.20,
        },
        quimestre2: {
          parcial1: 9.4,
          parcial2: 9.2,
          examen: 9.3,
          final: 9.30,
        },
        promedioFinal: 9.25,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '3A-029',
      name: 'Ricardo Andrés Yánez',
      grades: {
        quimestre1: {
          parcial1: 7.9,
          parcial2: 8.1,
          examen: 7.8,
          final: 8.00,
        },
        quimestre2: {
          parcial1: 8.2,
          parcial2: 8.0,
          examen: 8.1,
          final: 8.08,
        },
        promedioFinal: 8.04,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '3A-030',
      name: 'Natalia Elizabeth Viteri',
      grades: {
        quimestre1: {
          parcial1: 8.8,
          parcial2: 8.6,
          examen: 8.7,
          final: 8.70,
        },
        quimestre2: {
          parcial1: 8.9,
          parcial2: 9.0,
          examen: 8.8,
          final: 8.92,
        },
        promedioFinal: 8.81,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '3A-031',
      name: 'Emmanuel David Cárdenas',
      grades: {
        quimestre1: {
          parcial1: 6.8,
          parcial2: 7.0,
          examen: 6.7,
          final: 6.86,
        },
        quimestre2: {
          parcial1: 7.2,
          parcial2: 7.0,
          examen: 7.1,
          final: 7.10,
        },
        promedioFinal: 6.98,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '3A-032',
      name: 'Victoria Alejandra Núñez',
      grades: {
        quimestre1: {
          parcial1: 9.6,
          parcial2: 9.4,
          examen: 9.5,
          final: 9.50,
        },
        quimestre2: {
          parcial1: 9.7,
          parcial2: 9.5,
          examen: 9.6,
          final: 9.60,
        },
        promedioFinal: 9.55,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

        {
      id: '3A-033',
      name: 'Mateo Sebastián Hidalgo',
      grades: {
        quimestre1: {
          parcial1: 8.1,
          parcial2: 8.4,
          examen: 8.2,
          final: 8.24,
        },
        quimestre2: {
          parcial1: 8.5,
          parcial2: 8.3,
          examen: 8.4,
          final: 8.40,
        },
        promedioFinal: 8.32,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '3A-034',
      name: 'Daniela Sofía Cabrera',
      grades: {
        quimestre1: {
          parcial1: 7.3,
          parcial2: 7.5,
          examen: 7.2,
          final: 7.36,
        },
        quimestre2: {
          parcial1: 7.6,
          parcial2: 7.8,
          examen: 7.5,
          final: 7.66,
        },
        promedioFinal: 7.51,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '3A-035',
      name: 'Alejandro José Villacís',
      grades: {
        quimestre1: {
          parcial1: 8.9,
          parcial2: 9.0,
          examen: 8.8,
          final: 8.92,
        },
        quimestre2: {
          parcial1: 9.0,
          parcial2: 8.8,
          examen: 9.1,
          final: 8.94,
        },
        promedioFinal: 8.93,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '3A-036',
      name: 'Emilia Fernanda Ponce',
      grades: {
        quimestre1: {
          parcial1: 7.7,
          parcial2: 7.9,
          examen: 7.6,
          final: 7.76,
        },
        quimestre2: {
          parcial1: 8.0,
          parcial2: 7.8,
          examen: 7.9,
          final: 7.90,
        },
        promedioFinal: 7.83,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '3A-037',
      name: 'Gabriel Andrés Salinas',
      grades: {
        quimestre1: {
          parcial1: 8.4,
          parcial2: 8.2,
          examen: 8.3,
          final: 8.30,
        },
        quimestre2: {
          parcial1: 8.6,
          parcial2: 8.5,
          examen: 8.4,
          final: 8.52,
        },
        promedioFinal: 8.41,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '3A-038',
      name: 'Isabel Cristina Mora',
      grades: {
        quimestre1: {
          parcial1: 9.1,
          parcial2: 9.3,
          examen: 9.0,
          final: 9.16,
        },
        quimestre2: {
          parcial1: 9.2,
          parcial2: 9.4,
          examen: 9.3,
          final: 9.30,
        },
        promedioFinal: 9.23,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '3A-039',
      name: 'Kevin Alexander Guamán',
      grades: {
        quimestre1: {
          parcial1: 6.5,
          parcial2: 6.8,
          examen: 6.4,
          final: 6.60,
        },
        quimestre2: {
          parcial1: 6.9,
          parcial2: 6.7,
          examen: 6.8,
          final: 6.80,
        },
        promedioFinal: 6.70,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '3A-040',
      name: 'Mónica Valentina Cobo',
      grades: {
        quimestre1: {
          parcial1: 8.6,
          parcial2: 8.8,
          examen: 8.7,
          final: 8.70,
        },
        quimestre2: {
          parcial1: 8.9,
          parcial2: 8.7,
          examen: 8.8,
          final: 8.80,
        },
        promedioFinal: 8.75,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },
  ],

    '3ro BGU - Paralelo B': [
    {
      id: '3B-001',
      name: 'Bruno Alejandro Díaz',
      grades: {
        quimestre1: {
          parcial1: 8.1,
          parcial2: 8.3,
          examen: 8.0,
          final: 8.18,
        },
        quimestre2: {
          parcial1: 8.4,
          parcial2: 8.2,
          examen: 8.3,
          final: 8.28,
        },
        promedioFinal: 8.23,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '3B-002',
      name: 'Elena Sofía Cisneros',
      grades: {
        quimestre1: {
          parcial1: 6.5,
          parcial2: 6.8,
          examen: 6.4,
          final: 6.62,
        },
        quimestre2: {
          parcial1: 6.9,
          parcial2: 6.7,
          examen: 6.8,
          final: 6.80,
        },
        promedioFinal: 6.71,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '3B-003',
      name: 'Ignacio Javier Paredes',
      grades: {
        quimestre1: {
          parcial1: 9.4,
          parcial2: 9.2,
          examen: 9.3,
          final: 9.28,
        },
        quimestre2: {
          parcial1: 9.5,
          parcial2: 9.3,
          examen: 9.4,
          final: 9.40,
        },
        promedioFinal: 9.34,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '3B-004',
      name: 'Mariana Belén Tapia',
      grades: {
        quimestre1: {
          parcial1: 8.7,
          parcial2: 8.5,
          examen: 8.6,
          final: 8.60,
        },
        quimestre2: {
          parcial1: 8.8,
          parcial2: 8.6,
          examen: 8.7,
          final: 8.68,
        },
        promedioFinal: 8.64,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '3B-005',
      name: 'Tomás Alejandro Lara',
      grades: {
        quimestre1: {
          parcial1: 7.6,
          parcial2: 7.8,
          examen: 7.5,
          final: 7.70,
        },
        quimestre2: {
          parcial1: 7.9,
          parcial2: 8.0,
          examen: 7.7,
          final: 7.88,
        },
        promedioFinal: 7.79,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '3B-006',
      name: 'Paula Andrea Villamar',
      grades: {
        quimestre1: {
          parcial1: 9.0,
          parcial2: 9.2,
          examen: 9.1,
          final: 9.12,
        },
        quimestre2: {
          parcial1: 9.1,
          parcial2: 9.3,
          examen: 9.2,
          final: 9.24,
        },
        promedioFinal: 9.18,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '3B-007',
      name: 'Samuel Esteban Ortiz',
      grades: {
        quimestre1: {
          parcial1: 7.1,
          parcial2: 7.3,
          examen: 7.0,
          final: 7.20,
        },
        quimestre2: {
          parcial1: 7.5,
          parcial2: 7.2,
          examen: 7.4,
          final: 7.36,
        },
        promedioFinal: 7.28,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '3B-008',
      name: 'Renata Nicole Flores',
      grades: {
        quimestre1: {
          parcial1: 8.8,
          parcial2: 8.9,
          examen: 8.7,
          final: 8.82,
        },
        quimestre2: {
          parcial1: 9.0,
          parcial2: 8.8,
          examen: 8.9,
          final: 8.90,
        },
        promedioFinal: 8.86,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '3B-009',
      name: 'David Andrés Cárdenas',
      grades: {
        quimestre1: {
          parcial1: 8.0,
          parcial2: 7.8,
          examen: 7.9,
          final: 7.90,
        },
        quimestre2: {
          parcial1: 8.2,
          parcial2: 8.0,
          examen: 8.1,
          final: 8.10,
        },
        promedioFinal: 8.00,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '3B-010',
      name: 'Valeria Isabel Molina',
      grades: {
        quimestre1: {
          parcial1: 9.3,
          parcial2: 9.1,
          examen: 9.2,
          final: 9.18,
        },
        quimestre2: {
          parcial1: 9.4,
          parcial2: 9.2,
          examen: 9.3,
          final: 9.30,
        },
        promedioFinal: 9.24,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

        {
      id: '3B-011',
      name: 'Joaquín Andrés Salazar',
      grades: {
        quimestre1: {
          parcial1: 8.2,
          parcial2: 8.4,
          examen: 8.0,
          final: 8.24,
        },
        quimestre2: {
          parcial1: 8.5,
          parcial2: 8.3,
          examen: 8.4,
          final: 8.42,
        },
        promedioFinal: 8.33,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '3B-012',
      name: 'Isabella Doménica Paredes',
      grades: {
        quimestre1: {
          parcial1: 9.1,
          parcial2: 9.3,
          examen: 9.0,
          final: 9.18,
        },
        quimestre2: {
          parcial1: 9.2,
          parcial2: 9.4,
          examen: 9.3,
          final: 9.32,
        },
        promedioFinal: 9.25,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '3B-013',
      name: 'Andrés Felipe Mora',
      grades: {
        quimestre1: {
          parcial1: 7.3,
          parcial2: 7.5,
          examen: 7.1,
          final: 7.36,
        },
        quimestre2: {
          parcial1: 7.6,
          parcial2: 7.4,
          examen: 7.5,
          final: 7.50,
        },
        promedioFinal: 7.43,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '3B-014',
      name: 'Gabriela Fernanda León',
      grades: {
        quimestre1: {
          parcial1: 8.6,
          parcial2: 8.8,
          examen: 8.5,
          final: 8.68,
        },
        quimestre2: {
          parcial1: 8.9,
          parcial2: 8.7,
          examen: 8.8,
          final: 8.80,
        },
        promedioFinal: 8.74,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

     {
      id: '3B-015',
      name: 'Ariel Santillán Vega',
      grades: {
        quimestre1: {
          parcial1: 8.8,
          parcial2: 9.0,
          examen: 8.5,
          final: 8.82,
        },
        quimestre2: {
          parcial1: 9.1,
          parcial2: 8.7,
          examen: 9.0,
          final: 8.88,
        },
        promedioFinal: 8.85,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '3B-016',
      name: 'Camila Esperanza Ríos',
      grades: {
        quimestre1: {
          parcial1: 9.2,
          parcial2: 9.0,
          examen: 9.1,
          final: 9.08,
        },
        quimestre2: {
          parcial1: 9.3,
          parcial2: 9.0,
          examen: 9.2,
          final: 9.12,
        },
        promedioFinal: 9.10,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '3B-017',
      name: 'Dylan Javier Mendieta',
      grades: {
        quimestre1: {
          parcial1: 7.0,
          parcial2: 7.2,
          examen: 6.8,
          final: 7.08,
        },
        quimestre2: {
          parcial1: 7.4,
          parcial2: 7.0,
          examen: 7.2,
          final: 7.20,
        },
        promedioFinal: 7.14,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '3B-018',
      name: 'Valentina Sofía Cedeño',
      grades: {
        quimestre1: {
          parcial1: 8.4,
          parcial2: 8.7,
          examen: 8.5,
          final: 8.66,
        },
        quimestre2: {
          parcial1: 8.8,
          parcial2: 8.6,
          examen: 8.9,
          final: 8.74,
        },
        promedioFinal: 8.70,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '3B-019',
      name: 'Mateo Alejandro Ponce',
      grades: {
        quimestre1: {
          parcial1: 7.8,
          parcial2: 8.0,
          examen: 7.5,
          final: 7.82,
        },
        quimestre2: {
          parcial1: 8.1,
          parcial2: 7.9,
          examen: 8.0,
          final: 8.00,
        },
        promedioFinal: 7.91,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '3B-020',
      name: 'Sofía Emilia Andrade',
      grades: {
        quimestre1: {
          parcial1: 9.0,
          parcial2: 8.8,
          examen: 9.2,
          final: 8.98,
        },
        quimestre2: {
          parcial1: 9.1,
          parcial2: 9.3,
          examen: 9.0,
          final: 9.18,
        },
        promedioFinal: 9.08,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '3B-021',
      name: 'Sebastián Andrés Mera',
      grades: {
        quimestre1: {
          parcial1: 6.8,
          parcial2: 7.1,
          examen: 6.5,
          final: 6.94,
        },
        quimestre2: {
          parcial1: 7.0,
          parcial2: 7.3,
          examen: 6.9,
          final: 7.12,
        },
        promedioFinal: 7.03,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '3B-022',
      name: 'Isabella Nicole Ruiz',
      grades: {
        quimestre1: {
          parcial1: 8.9,
          parcial2: 9.1,
          examen: 8.8,
          final: 8.98,
        },
        quimestre2: {
          parcial1: 9.2,
          parcial2: 9.0,
          examen: 9.1,
          final: 9.08,
        },
        promedioFinal: 9.03,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '3B-023',
      name: 'Nicolás Javier León',
      grades: {
        quimestre1: {
          parcial1: 7.5,
          parcial2: 7.8,
          examen: 7.2,
          final: 7.55,
        },
        quimestre2: {
          parcial1: 7.9,
          parcial2: 8.0,
          examen: 7.6,
          final: 7.88,
        },
        promedioFinal: 7.72,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '3B-024',
      name: 'María José Zambrano',
      grades: {
        quimestre1: {
          parcial1: 9.4,
          parcial2: 9.2,
          examen: 9.5,
          final: 9.34,
        },
        quimestre2: {
          parcial1: 9.6,
          parcial2: 9.3,
          examen: 9.4,
          final: 9.44,
        },
        promedioFinal: 9.39,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

        {
      id: '3B-025',
      name: 'Juan David Herrera',
      grades: {
        quimestre1: {
          parcial1: 8.2,
          parcial2: 8.4,
          examen: 8.0,
          final: 8.24,
        },
        quimestre2: {
          parcial1: 8.5,
          parcial2: 8.3,
          examen: 8.6,
          final: 8.44,
        },
        promedioFinal: 8.34,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '3B-026',
      name: 'Ana Paula Guerrero',
      grades: {
        quimestre1: {
          parcial1: 7.6,
          parcial2: 7.9,
          examen: 7.5,
          final: 7.70,
        },
        quimestre2: {
          parcial1: 7.8,
          parcial2: 8.1,
          examen: 7.9,
          final: 7.94,
        },
        promedioFinal: 7.82,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '3B-027',
      name: 'Martín Alejandro Vera',
      grades: {
        quimestre1: {
          parcial1: 9.1,
          parcial2: 8.9,
          examen: 9.0,
          final: 9.00,
        },
        quimestre2: {
          parcial1: 9.2,
          parcial2: 9.1,
          examen: 9.3,
          final: 9.18,
        },
        promedioFinal: 9.09,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '3B-028',
      name: 'Gabriela Fernanda Cárdenas',
      grades: {
        quimestre1: {
          parcial1: 8.0,
          parcial2: 8.2,
          examen: 7.8,
          final: 8.04,
        },
        quimestre2: {
          parcial1: 8.3,
          parcial2: 8.0,
          examen: 8.1,
          final: 8.14,
        },
        promedioFinal: 8.09,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '3B-029',
      name: 'Luis Fernando Molina',
      grades: {
        quimestre1: {
          parcial1: 6.9,
          parcial2: 7.2,
          examen: 7.0,
          final: 7.04,
        },
        quimestre2: {
          parcial1: 7.3,
          parcial2: 7.1,
          examen: 7.2,
          final: 7.20,
        },
        promedioFinal: 7.12,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '3B-030',
      name: 'Daniela Alejandra Torres',
      grades: {
        quimestre1: {
          parcial1: 8.7,
          parcial2: 8.5,
          examen: 8.9,
          final: 8.66,
        },
        quimestre2: {
          parcial1: 8.9,
          parcial2: 8.8,
          examen: 8.7,
          final: 8.82,
        },
        promedioFinal: 8.74,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '3B-031',
      name: 'Andrés Sebastián Vaca',
      grades: {
        quimestre1: {
          parcial1: 7.2,
          parcial2: 7.5,
          examen: 7.0,
          final: 7.28,
        },
        quimestre2: {
          parcial1: 7.6,
          parcial2: 7.4,
          examen: 7.8,
          final: 7.56,
        },
        promedioFinal: 7.42,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '3B-032',
      name: 'Renata Isabel Paredes',
      grades: {
        quimestre1: {
          parcial1: 9.5,
          parcial2: 9.3,
          examen: 9.6,
          final: 9.44,
        },
        quimestre2: {
          parcial1: 9.4,
          parcial2: 9.6,
          examen: 9.5,
          final: 9.50,
        },
        promedioFinal: 9.47,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '3B-033',
      name: 'Cristóbal Nicolás Salazar',
      grades: {
        quimestre1: {
          parcial1: 8.1,
          parcial2: 8.3,
          examen: 8.0,
          final: 8.16,
        },
        quimestre2: {
          parcial1: 8.2,
          parcial2: 8.4,
          examen: 8.3,
          final: 8.30,
        },
        promedioFinal: 8.23,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '3B-034',
      name: 'Alejandra Nicole Méndez',
      grades: {
        quimestre1: {
          parcial1: 7.7,
          parcial2: 7.9,
          examen: 7.6,
          final: 7.76,
        },
        quimestre2: {
          parcial1: 8.0,
          parcial2: 7.8,
          examen: 8.1,
          final: 7.94,
        },
        promedioFinal: 7.85,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '3B-035',
      name: 'José Miguel Espinoza',
      grades: {
        quimestre1: {
          parcial1: 8.6,
          parcial2: 8.8,
          examen: 8.4,
          final: 8.64,
        },
        quimestre2: {
          parcial1: 8.9,
          parcial2: 8.7,
          examen: 8.8,
          final: 8.80,
        },
        promedioFinal: 8.72,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

        {
      id: '3B-036',
      name: 'Paula Andrea Castillo',
      grades: {
        quimestre1: {
          parcial1: 8.3,
          parcial2: 8.1,
          examen: 8.2,
          final: 8.20,
        },
        quimestre2: {
          parcial1: 8.5,
          parcial2: 8.4,
          examen: 8.6,
          final: 8.48,
        },
        promedioFinal: 8.34,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '3B-037',
      name: 'Jorge Luis Acosta',
      grades: {
        quimestre1: {
          parcial1: 7.4,
          parcial2: 7.6,
          examen: 7.2,
          final: 7.44,
        },
        quimestre2: {
          parcial1: 7.7,
          parcial2: 7.5,
          examen: 7.6,
          final: 7.60,
        },
        promedioFinal: 7.52,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '3B-038',
      name: 'Micaela Fernanda Ortiz',
      grades: {
        quimestre1: {
          parcial1: 9.0,
          parcial2: 9.2,
          examen: 8.9,
          final: 9.06,
        },
        quimestre2: {
          parcial1: 9.1,
          parcial2: 9.3,
          examen: 9.0,
          final: 9.16,
        },
        promedioFinal: 9.11,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '3B-039',
      name: 'Diego Esteban Lema',
      grades: {
        quimestre1: {
          parcial1: 8.5,
          parcial2: 8.3,
          examen: 8.4,
          final: 8.42,
        },
        quimestre2: {
          parcial1: 8.6,
          parcial2: 8.8,
          examen: 8.5,
          final: 8.66,
        },
        promedioFinal: 8.54,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '3B-040',
      name: 'Carolina Belén Rojas',
      grades: {
        quimestre1: {
          parcial1: 6.7,
          parcial2: 6.9,
          examen: 6.5,
          final: 6.74,
        },
        quimestre2: {
          parcial1: 7.0,
          parcial2: 6.8,
          examen: 7.1,
          final: 6.94,
        },
        promedioFinal: 6.84,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

  ], 
    '3ro BGU - Paralelo C': [
    {
      id: '3C-001',
      name: 'Ariel Santillán Vega',
      grades: {
        quimestre1: {
          parcial1: 8.8,
          parcial2: 9.0,
          examen: 8.5,
          final: 8.82,
        },
        quimestre2: {
          parcial1: 9.1,
          parcial2: 8.7,
          examen: 9.0,
          final: 8.88,
        },
        promedioFinal: 8.85,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '3C-002',
      name: 'Camila Esperanza Ríos',
      grades: {
        quimestre1: {
          parcial1: 9.2,
          parcial2: 9.0,
          examen: 9.1,
          final: 9.08,
        },
        quimestre2: {
          parcial1: 9.3,
          parcial2: 9.0,
          examen: 9.2,
          final: 9.12,
        },
        promedioFinal: 9.10,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '3C-003',
      name: 'Dylan Javier Mendieta',
      grades: {
        quimestre1: {
          parcial1: 7.0,
          parcial2: 7.2,
          examen: 6.8,
          final: 7.08,
        },
        quimestre2: {
          parcial1: 7.4,
          parcial2: 7.0,
          examen: 7.2,
          final: 7.20,
        },
        promedioFinal: 7.14,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '3C-004',
      name: 'Valentina Sofía Cedeño',
      grades: {
        quimestre1: {
          parcial1: 8.4,
          parcial2: 8.7,
          examen: 8.5,
          final: 8.66,
        },
        quimestre2: {
          parcial1: 8.8,
          parcial2: 8.6,
          examen: 8.9,
          final: 8.74,
        },
        promedioFinal: 8.70,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '3C-005',
      name: 'Mateo Alejandro Ponce',
      grades: {
        quimestre1: {
          parcial1: 7.8,
          parcial2: 8.0,
          examen: 7.5,
          final: 7.82,
        },
        quimestre2: {
          parcial1: 8.1,
          parcial2: 7.9,
          examen: 8.0,
          final: 8.00,
        },
        promedioFinal: 7.91,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '3C-006',
      name: 'Sofía Emilia Andrade',
      grades: {
        quimestre1: {
          parcial1: 9.0,
          parcial2: 8.8,
          examen: 9.2,
          final: 8.98,
        },
        quimestre2: {
          parcial1: 9.1,
          parcial2: 9.3,
          examen: 9.0,
          final: 9.18,
        },
        promedioFinal: 9.08,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '3C-007',
      name: 'Sebastián Andrés Mera',
      grades: {
        quimestre1: {
          parcial1: 6.8,
          parcial2: 7.1,
          examen: 6.5,
          final: 6.94,
        },
        quimestre2: {
          parcial1: 7.0,
          parcial2: 7.3,
          examen: 6.9,
          final: 7.12,
        },
        promedioFinal: 7.03,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '3C-008',
      name: 'Isabella Nicole Ruiz',
      grades: {
        quimestre1: {
          parcial1: 8.9,
          parcial2: 9.1,
          examen: 8.8,
          final: 8.98,
        },
        quimestre2: {
          parcial1: 9.2,
          parcial2: 9.0,
          examen: 9.1,
          final: 9.08,
        },
        promedioFinal: 9.03,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '3C-009',
      name: 'Nicolás Javier León',
      grades: {
        quimestre1: {
          parcial1: 7.5,
          parcial2: 7.8,
          examen: 7.2,
          final: 7.55,
        },
        quimestre2: {
          parcial1: 7.9,
          parcial2: 8.0,
          examen: 7.6,
          final: 7.88,
        },
        promedioFinal: 7.72,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '3C-010',
      name: 'María José Zambrano',
      grades: {
        quimestre1: {
          parcial1: 9.4,
          parcial2: 9.2,
          examen: 9.5,
          final: 9.34,
        },
        quimestre2: {
          parcial1: 9.6,
          parcial2: 9.3,
          examen: 9.4,
          final: 9.44,
        },
        promedioFinal: 9.39,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

        {
      id: '3C-011',
      name: 'Juan David Herrera',
      grades: {
        quimestre1: {
          parcial1: 8.2,
          parcial2: 8.4,
          examen: 8.0,
          final: 8.24,
        },
        quimestre2: {
          parcial1: 8.5,
          parcial2: 8.3,
          examen: 8.6,
          final: 8.44,
        },
        promedioFinal: 8.34,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '3C-012',
      name: 'Ana Paula Guerrero',
      grades: {
        quimestre1: {
          parcial1: 7.6,
          parcial2: 7.9,
          examen: 7.5,
          final: 7.70,
        },
        quimestre2: {
          parcial1: 7.8,
          parcial2: 8.1,
          examen: 7.9,
          final: 7.94,
        },
        promedioFinal: 7.82,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '3C-013',
      name: 'Martín Alejandro Vera',
      grades: {
        quimestre1: {
          parcial1: 9.1,
          parcial2: 8.9,
          examen: 9.0,
          final: 9.00,
        },
        quimestre2: {
          parcial1: 9.2,
          parcial2: 9.1,
          examen: 9.3,
          final: 9.18,
        },
        promedioFinal: 9.09,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '3C-014',
      name: 'Gabriela Fernanda Cárdenas',
      grades: {
        quimestre1: {
          parcial1: 8.0,
          parcial2: 8.2,
          examen: 7.8,
          final: 8.04,
        },
        quimestre2: {
          parcial1: 8.3,
          parcial2: 8.0,
          examen: 8.1,
          final: 8.14,
        },
        promedioFinal: 8.09,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '3C-015',
      name: 'Luis Fernando Molina',
      grades: {
        quimestre1: {
          parcial1: 6.9,
          parcial2: 7.2,
          examen: 7.0,
          final: 7.04,
        },
        quimestre2: {
          parcial1: 7.3,
          parcial2: 7.1,
          examen: 7.2,
          final: 7.20,
        },
        promedioFinal: 7.12,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '3C-016',
      name: 'Daniela Alejandra Torres',
      grades: {
        quimestre1: {
          parcial1: 8.7,
          parcial2: 8.5,
          examen: 8.9,
          final: 8.66,
        },
        quimestre2: {
          parcial1: 8.9,
          parcial2: 8.8,
          examen: 8.7,
          final: 8.82,
        },
        promedioFinal: 8.74,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '3C-017',
      name: 'Andrés Sebastián Vaca',
      grades: {
        quimestre1: {
          parcial1: 7.2,
          parcial2: 7.5,
          examen: 7.0,
          final: 7.28,
        },
        quimestre2: {
          parcial1: 7.6,
          parcial2: 7.4,
          examen: 7.8,
          final: 7.56,
        },
        promedioFinal: 7.42,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '3C-018',
      name: 'Renata Isabel Paredes',
      grades: {
        quimestre1: {
          parcial1: 9.5,
          parcial2: 9.3,
          examen: 9.6,
          final: 9.44,
        },
        quimestre2: {
          parcial1: 9.4,
          parcial2: 9.6,
          examen: 9.5,
          final: 9.50,
        },
        promedioFinal: 9.47,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '3C-019',
      name: 'Cristóbal Nicolás Salazar',
      grades: {
        quimestre1: {
          parcial1: 8.1,
          parcial2: 8.3,
          examen: 8.0,
          final: 8.16,
        },
        quimestre2: {
          parcial1: 8.2,
          parcial2: 8.4,
          examen: 8.3,
          final: 8.30,
        },
        promedioFinal: 8.23,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '3C-020',
      name: 'Alejandra Nicole Méndez',
      grades: {
        quimestre1: {
          parcial1: 7.7,
          parcial2: 7.9,
          examen: 7.6,
          final: 7.76,
        },
        quimestre2: {
          parcial1: 8.0,
          parcial2: 7.8,
          examen: 8.1,
          final: 7.94,
        },
        promedioFinal: 7.85,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '3C-021',
      name: 'José Miguel Espinoza',
      grades: {
        quimestre1: {
          parcial1: 8.6,
          parcial2: 8.8,
          examen: 8.4,
          final: 8.64,
        },
        quimestre2: {
          parcial1: 8.9,
          parcial2: 8.7,
          examen: 8.8,
          final: 8.80,
        },
        promedioFinal: 8.72,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

        {
      id: '3C-022',
      name: 'Paula Andrea Castillo',
      grades: {
        quimestre1: {
          parcial1: 8.3,
          parcial2: 8.1,
          examen: 8.2,
          final: 8.20,
        },
        quimestre2: {
          parcial1: 8.5,
          parcial2: 8.4,
          examen: 8.6,
          final: 8.48,
        },
        promedioFinal: 8.34,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '3C-023',
      name: 'Jorge Luis Acosta',
      grades: {
        quimestre1: {
          parcial1: 7.4,
          parcial2: 7.6,
          examen: 7.2,
          final: 7.44,
        },
        quimestre2: {
          parcial1: 7.7,
          parcial2: 7.5,
          examen: 7.6,
          final: 7.60,
        },
        promedioFinal: 7.52,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '3C-024',
      name: 'Micaela Fernanda Ortiz',
      grades: {
        quimestre1: {
          parcial1: 9.0,
          parcial2: 9.2,
          examen: 8.9,
          final: 9.06,
        },
        quimestre2: {
          parcial1: 9.1,
          parcial2: 9.3,
          examen: 9.0,
          final: 9.16,
        },
        promedioFinal: 9.11,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '3C-025',
      name: 'Diego Esteban Lema',
      grades: {
        quimestre1: {
          parcial1: 8.5,
          parcial2: 8.3,
          examen: 8.4,
          final: 8.42,
        },
        quimestre2: {
          parcial1: 8.6,
          parcial2: 8.8,
          examen: 8.5,
          final: 8.66,
        },
        promedioFinal: 8.54,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '3C-026',
      name: 'Carolina Belén Rojas',
      grades: {
        quimestre1: {
          parcial1: 6.7,
          parcial2: 6.9,
          examen: 6.5,
          final: 6.74,
        },
        quimestre2: {
          parcial1: 7.0,
          parcial2: 6.8,
          examen: 7.1,
          final: 6.94,
        },
        promedioFinal: 6.84,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

        {
      id: '3C-027',
      name: 'Fernando Javier Rosero',
      grades: {
        quimestre1: {
          parcial1: 8.7,
          parcial2: 8.9,
          examen: 8.6,
          final: 8.76,
        },
        quimestre2: {
          parcial1: 8.8,
          parcial2: 8.7,
          examen: 8.9,
          final: 8.78,
        },
        promedioFinal: 8.77,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '3C-028',
      name: 'Luciana Sofía Paredes',
      grades: {
        quimestre1: {
          parcial1: 9.3,
          parcial2: 9.1,
          examen: 9.2,
          final: 9.20,
        },
        quimestre2: {
          parcial1: 9.4,
          parcial2: 9.2,
          examen: 9.3,
          final: 9.30,
        },
        promedioFinal: 9.25,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '3C-029',
      name: 'Ricardo Andrés Yánez',
      grades: {
        quimestre1: {
          parcial1: 7.9,
          parcial2: 8.1,
          examen: 7.8,
          final: 8.00,
        },
        quimestre2: {
          parcial1: 8.2,
          parcial2: 8.0,
          examen: 8.1,
          final: 8.08,
        },
        promedioFinal: 8.04,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '3C-030',
      name: 'Natalia Elizabeth Viteri',
      grades: {
        quimestre1: {
          parcial1: 8.8,
          parcial2: 8.6,
          examen: 8.7,
          final: 8.70,
        },
        quimestre2: {
          parcial1: 8.9,
          parcial2: 9.0,
          examen: 8.8,
          final: 8.92,
        },
        promedioFinal: 8.81,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '3C-031',
      name: 'Emmanuel David Cárdenas',
      grades: {
        quimestre1: {
          parcial1: 6.8,
          parcial2: 7.0,
          examen: 6.7,
          final: 6.86,
        },
        quimestre2: {
          parcial1: 7.2,
          parcial2: 7.0,
          examen: 7.1,
          final: 7.10,
        },
        promedioFinal: 6.98,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '3C-032',
      name: 'Victoria Alejandra Núñez',
      grades: {
        quimestre1: {
          parcial1: 9.6,
          parcial2: 9.4,
          examen: 9.5,
          final: 9.50,
        },
        quimestre2: {
          parcial1: 9.7,
          parcial2: 9.5,
          examen: 9.6,
          final: 9.60,
        },
        promedioFinal: 9.55,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

        {
      id: '3C-033',
      name: 'Mateo Sebastián Hidalgo',
      grades: {
        quimestre1: {
          parcial1: 8.1,
          parcial2: 8.4,
          examen: 8.2,
          final: 8.24,
        },
        quimestre2: {
          parcial1: 8.5,
          parcial2: 8.3,
          examen: 8.4,
          final: 8.40,
        },
        promedioFinal: 8.32,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '3C-034',
      name: 'Daniela Sofía Cabrera',
      grades: {
        quimestre1: {
          parcial1: 7.3,
          parcial2: 7.5,
          examen: 7.2,
          final: 7.36,
        },
        quimestre2: {
          parcial1: 7.6,
          parcial2: 7.8,
          examen: 7.5,
          final: 7.66,
        },
        promedioFinal: 7.51,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '3C-035',
      name: 'Alejandro José Villacís',
      grades: {
        quimestre1: {
          parcial1: 8.9,
          parcial2: 9.0,
          examen: 8.8,
          final: 8.92,
        },
        quimestre2: {
          parcial1: 9.0,
          parcial2: 8.8,
          examen: 9.1,
          final: 8.94,
        },
        promedioFinal: 8.93,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '3C-036',
      name: 'Emilia Fernanda Ponce',
      grades: {
        quimestre1: {
          parcial1: 7.7,
          parcial2: 7.9,
          examen: 7.6,
          final: 7.76,
        },
        quimestre2: {
          parcial1: 8.0,
          parcial2: 7.8,
          examen: 7.9,
          final: 7.90,
        },
        promedioFinal: 7.83,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '3C-037',
      name: 'Gabriel Andrés Salinas',
      grades: {
        quimestre1: {
          parcial1: 8.4,
          parcial2: 8.2,
          examen: 8.3,
          final: 8.30,
        },
        quimestre2: {
          parcial1: 8.6,
          parcial2: 8.5,
          examen: 8.4,
          final: 8.52,
        },
        promedioFinal: 8.41,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '3C-038',
      name: 'Isabel Cristina Mora',
      grades: {
        quimestre1: {
          parcial1: 9.1,
          parcial2: 9.3,
          examen: 9.0,
          final: 9.16,
        },
        quimestre2: {
          parcial1: 9.2,
          parcial2: 9.4,
          examen: 9.3,
          final: 9.30,
        },
        promedioFinal: 9.23,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '3C-039',
      name: 'Kevin Alexander Guamán',
      grades: {
        quimestre1: {
          parcial1: 6.5,
          parcial2: 6.8,
          examen: 6.4,
          final: 6.60,
        },
        quimestre2: {
          parcial1: 6.9,
          parcial2: 6.7,
          examen: 6.8,
          final: 6.80,
        },
        promedioFinal: 6.70,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '3C-040',
      name: 'Mónica Valentina Cobo',
      grades: {
        quimestre1: {
          parcial1: 8.6,
          parcial2: 8.8,
          examen: 8.7,
          final: 8.70,
        },
        quimestre2: {
          parcial1: 8.9,
          parcial2: 8.7,
          examen: 8.8,
          final: 8.80,
        },
        promedioFinal: 8.75,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    
    },
  
  ],

    '3ro BGU - Paralelo D': [
    {
      id: '3D-001',
      name: 'Bruno Alejandro Díaz',
      grades: {
        quimestre1: {
          parcial1: 8.1,
          parcial2: 8.3,
          examen: 8.0,
          final: 8.18,
        },
        quimestre2: {
          parcial1: 8.4,
          parcial2: 8.2,
          examen: 8.3,
          final: 8.28,
        },
        promedioFinal: 8.23,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '3D-002',
      name: 'Elena Sofía Cisneros',
      grades: {
        quimestre1: {
          parcial1: 6.5,
          parcial2: 6.8,
          examen: 6.4,
          final: 6.62,
        },
        quimestre2: {
          parcial1: 6.9,
          parcial2: 6.7,
          examen: 6.8,
          final: 6.80,
        },
        promedioFinal: 6.71,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '3D-003',
      name: 'Ignacio Javier Paredes',
      grades: {
        quimestre1: {
          parcial1: 9.4,
          parcial2: 9.2,
          examen: 9.3,
          final: 9.28,
        },
        quimestre2: {
          parcial1: 9.5,
          parcial2: 9.3,
          examen: 9.4,
          final: 9.40,
        },
        promedioFinal: 9.34,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '3D-004',
      name: 'Mariana Belén Tapia',
      grades: {
        quimestre1: {
          parcial1: 8.7,
          parcial2: 8.5,
          examen: 8.6,
          final: 8.60,
        },
        quimestre2: {
          parcial1: 8.8,
          parcial2: 8.6,
          examen: 8.7,
          final: 8.68,
        },
        promedioFinal: 8.64,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '3D-005',
      name: 'Tomás Alejandro Lara',
      grades: {
        quimestre1: {
          parcial1: 7.6,
          parcial2: 7.8,
          examen: 7.5,
          final: 7.70,
        },
        quimestre2: {
          parcial1: 7.9,
          parcial2: 8.0,
          examen: 7.7,
          final: 7.88,
        },
        promedioFinal: 7.79,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '3D-006',
      name: 'Paula Andrea Villamar',
      grades: {
        quimestre1: {
          parcial1: 9.0,
          parcial2: 9.2,
          examen: 9.1,
          final: 9.12,
        },
        quimestre2: {
          parcial1: 9.1,
          parcial2: 9.3,
          examen: 9.2,
          final: 9.24,
        },
        promedioFinal: 9.18,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '3D-007',
      name: 'Samuel Esteban Ortiz',
      grades: {
        quimestre1: {
          parcial1: 7.1,
          parcial2: 7.3,
          examen: 7.0,
          final: 7.20,
        },
        quimestre2: {
          parcial1: 7.5,
          parcial2: 7.2,
          examen: 7.4,
          final: 7.36,
        },
        promedioFinal: 7.28,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '3D-008',
      name: 'Renata Nicole Flores',
      grades: {
        quimestre1: {
          parcial1: 8.8,
          parcial2: 8.9,
          examen: 8.7,
          final: 8.82,
        },
        quimestre2: {
          parcial1: 9.0,
          parcial2: 8.8,
          examen: 8.9,
          final: 8.90,
        },
        promedioFinal: 8.86,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '3D-009',
      name: 'David Andrés Cárdenas',
      grades: {
        quimestre1: {
          parcial1: 8.0,
          parcial2: 7.8,
          examen: 7.9,
          final: 7.90,
        },
        quimestre2: {
          parcial1: 8.2,
          parcial2: 8.0,
          examen: 8.1,
          final: 8.10,
        },
        promedioFinal: 8.00,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '3D-010',
      name: 'Valeria Isabel Molina',
      grades: {
        quimestre1: {
          parcial1: 9.3,
          parcial2: 9.1,
          examen: 9.2,
          final: 9.18,
        },
        quimestre2: {
          parcial1: 9.4,
          parcial2: 9.2,
          examen: 9.3,
          final: 9.30,
        },
        promedioFinal: 9.24,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

        {
      id: '3D-011',
      name: 'Joaquín Andrés Salazar',
      grades: {
        quimestre1: {
          parcial1: 8.2,
          parcial2: 8.4,
          examen: 8.0,
          final: 8.24,
        },
        quimestre2: {
          parcial1: 8.5,
          parcial2: 8.3,
          examen: 8.4,
          final: 8.42,
        },
        promedioFinal: 8.33,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '3D-012',
      name: 'Isabella Doménica Paredes',
      grades: {
        quimestre1: {
          parcial1: 9.1,
          parcial2: 9.3,
          examen: 9.0,
          final: 9.18,
        },
        quimestre2: {
          parcial1: 9.2,
          parcial2: 9.4,
          examen: 9.3,
          final: 9.32,
        },
        promedioFinal: 9.25,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '3D-013',
      name: 'Andrés Felipe Mora',
      grades: {
        quimestre1: {
          parcial1: 7.3,
          parcial2: 7.5,
          examen: 7.1,
          final: 7.36,
        },
        quimestre2: {
          parcial1: 7.6,
          parcial2: 7.4,
          examen: 7.5,
          final: 7.50,
        },
        promedioFinal: 7.43,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '3D-014',
      name: 'Gabriela Fernanda León',
      grades: {
        quimestre1: {
          parcial1: 8.6,
          parcial2: 8.8,
          examen: 8.5,
          final: 8.68,
        },
        quimestre2: {
          parcial1: 8.9,
          parcial2: 8.7,
          examen: 8.8,
          final: 8.80,
        },
        promedioFinal: 8.74,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

     {
      id: '3D-015',
      name: 'Ariel Santillán Vega',
      grades: {
        quimestre1: {
          parcial1: 8.8,
          parcial2: 9.0,
          examen: 8.5,
          final: 8.82,
        },
        quimestre2: {
          parcial1: 9.1,
          parcial2: 8.7,
          examen: 9.0,
          final: 8.88,
        },
        promedioFinal: 8.85,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '3D-016',
      name: 'Camila Esperanza Ríos',
      grades: {
        quimestre1: {
          parcial1: 9.2,
          parcial2: 9.0,
          examen: 9.1,
          final: 9.08,
        },
        quimestre2: {
          parcial1: 9.3,
          parcial2: 9.0,
          examen: 9.2,
          final: 9.12,
        },
        promedioFinal: 9.10,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '3D-017',
      name: 'Dylan Javier Mendieta',
      grades: {
        quimestre1: {
          parcial1: 7.0,
          parcial2: 7.2,
          examen: 6.8,
          final: 7.08,
        },
        quimestre2: {
          parcial1: 7.4,
          parcial2: 7.0,
          examen: 7.2,
          final: 7.20,
        },
        promedioFinal: 7.14,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '3D-018',
      name: 'Valentina Sofía Cedeño',
      grades: {
        quimestre1: {
          parcial1: 8.4,
          parcial2: 8.7,
          examen: 8.5,
          final: 8.66,
        },
        quimestre2: {
          parcial1: 8.8,
          parcial2: 8.6,
          examen: 8.9,
          final: 8.74,
        },
        promedioFinal: 8.70,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '3D-019',
      name: 'Mateo Alejandro Ponce',
      grades: {
        quimestre1: {
          parcial1: 7.8,
          parcial2: 8.0,
          examen: 7.5,
          final: 7.82,
        },
        quimestre2: {
          parcial1: 8.1,
          parcial2: 7.9,
          examen: 8.0,
          final: 8.00,
        },
        promedioFinal: 7.91,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '3D-020',
      name: 'Sofía Emilia Andrade',
      grades: {
        quimestre1: {
          parcial1: 9.0,
          parcial2: 8.8,
          examen: 9.2,
          final: 8.98,
        },
        quimestre2: {
          parcial1: 9.1,
          parcial2: 9.3,
          examen: 9.0,
          final: 9.18,
        },
        promedioFinal: 9.08,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '3D-021',
      name: 'Sebastián Andrés Mera',
      grades: {
        quimestre1: {
          parcial1: 6.8,
          parcial2: 7.1,
          examen: 6.5,
          final: 6.94,
        },
        quimestre2: {
          parcial1: 7.0,
          parcial2: 7.3,
          examen: 6.9,
          final: 7.12,
        },
        promedioFinal: 7.03,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '3D-022',
      name: 'Isabella Nicole Ruiz',
      grades: {
        quimestre1: {
          parcial1: 8.9,
          parcial2: 9.1,
          examen: 8.8,
          final: 8.98,
        },
        quimestre2: {
          parcial1: 9.2,
          parcial2: 9.0,
          examen: 9.1,
          final: 9.08,
        },
        promedioFinal: 9.03,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '3D-023',
      name: 'Nicolás Javier León',
      grades: {
        quimestre1: {
          parcial1: 7.5,
          parcial2: 7.8,
          examen: 7.2,
          final: 7.55,
        },
        quimestre2: {
          parcial1: 7.9,
          parcial2: 8.0,
          examen: 7.6,
          final: 7.88,
        },
        promedioFinal: 7.72,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '3D-024',
      name: 'María José Zambrano',
      grades: {
        quimestre1: {
          parcial1: 9.4,
          parcial2: 9.2,
          examen: 9.5,
          final: 9.34,
        },
        quimestre2: {
          parcial1: 9.6,
          parcial2: 9.3,
          examen: 9.4,
          final: 9.44,
        },
        promedioFinal: 9.39,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

        {
      id: '3D-025',
      name: 'Juan David Herrera',
      grades: {
        quimestre1: {
          parcial1: 8.2,
          parcial2: 8.4,
          examen: 8.0,
          final: 8.24,
        },
        quimestre2: {
          parcial1: 8.5,
          parcial2: 8.3,
          examen: 8.6,
          final: 8.44,
        },
        promedioFinal: 8.34,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '3D-026',
      name: 'Ana Paula Guerrero',
      grades: {
        quimestre1: {
          parcial1: 7.6,
          parcial2: 7.9,
          examen: 7.5,
          final: 7.70,
        },
        quimestre2: {
          parcial1: 7.8,
          parcial2: 8.1,
          examen: 7.9,
          final: 7.94,
        },
        promedioFinal: 7.82,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '3D-027',
      name: 'Martín Alejandro Vera',
      grades: {
        quimestre1: {
          parcial1: 9.1,
          parcial2: 8.9,
          examen: 9.0,
          final: 9.00,
        },
        quimestre2: {
          parcial1: 9.2,
          parcial2: 9.1,
          examen: 9.3,
          final: 9.18,
        },
        promedioFinal: 9.09,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '3D-028',
      name: 'Gabriela Fernanda Cárdenas',
      grades: {
        quimestre1: {
          parcial1: 8.0,
          parcial2: 8.2,
          examen: 7.8,
          final: 8.04,
        },
        quimestre2: {
          parcial1: 8.3,
          parcial2: 8.0,
          examen: 8.1,
          final: 8.14,
        },
        promedioFinal: 8.09,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '3D-029',
      name: 'Luis Fernando Molina',
      grades: {
        quimestre1: {
          parcial1: 6.9,
          parcial2: 7.2,
          examen: 7.0,
          final: 7.04,
        },
        quimestre2: {
          parcial1: 7.3,
          parcial2: 7.1,
          examen: 7.2,
          final: 7.20,
        },
        promedioFinal: 7.12,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '3D-030',
      name: 'Daniela Alejandra Torres',
      grades: {
        quimestre1: {
          parcial1: 8.7,
          parcial2: 8.5,
          examen: 8.9,
          final: 8.66,
        },
        quimestre2: {
          parcial1: 8.9,
          parcial2: 8.8,
          examen: 8.7,
          final: 8.82,
        },
        promedioFinal: 8.74,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '3D-031',
      name: 'Andrés Sebastián Vaca',
      grades: {
        quimestre1: {
          parcial1: 7.2,
          parcial2: 7.5,
          examen: 7.0,
          final: 7.28,
        },
        quimestre2: {
          parcial1: 7.6,
          parcial2: 7.4,
          examen: 7.8,
          final: 7.56,
        },
        promedioFinal: 7.42,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

    {
      id: '3D-032',
      name: 'Renata Isabel Paredes',
      grades: {
        quimestre1: {
          parcial1: 9.5,
          parcial2: 9.3,
          examen: 9.6,
          final: 9.44,
        },
        quimestre2: {
          parcial1: 9.4,
          parcial2: 9.6,
          examen: 9.5,
          final: 9.50,
        },
        promedioFinal: 9.47,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '3D-033',
      name: 'Cristóbal Nicolás Salazar',
      grades: {
        quimestre1: {
          parcial1: 8.1,
          parcial2: 8.3,
          examen: 8.0,
          final: 8.16,
        },
        quimestre2: {
          parcial1: 8.2,
          parcial2: 8.4,
          examen: 8.3,
          final: 8.30,
        },
        promedioFinal: 8.23,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '3D-034',
      name: 'Alejandra Nicole Méndez',
      grades: {
        quimestre1: {
          parcial1: 7.7,
          parcial2: 7.9,
          examen: 7.6,
          final: 7.76,
        },
        quimestre2: {
          parcial1: 8.0,
          parcial2: 7.8,
          examen: 8.1,
          final: 7.94,
        },
        promedioFinal: 7.85,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '3D-035',
      name: 'José Miguel Espinoza',
      grades: {
        quimestre1: {
          parcial1: 8.6,
          parcial2: 8.8,
          examen: 8.4,
          final: 8.64,
        },
        quimestre2: {
          parcial1: 8.9,
          parcial2: 8.7,
          examen: 8.8,
          final: 8.80,
        },
        promedioFinal: 8.72,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

        {
      id: '3D-036',
      name: 'Paula Andrea Castillo',
      grades: {
        quimestre1: {
          parcial1: 8.3,
          parcial2: 8.1,
          examen: 8.2,
          final: 8.20,
        },
        quimestre2: {
          parcial1: 8.5,
          parcial2: 8.4,
          examen: 8.6,
          final: 8.48,
        },
        promedioFinal: 8.34,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: false,
        viernes: true,
      },
    },

    {
      id: '3D-037',
      name: 'Jorge Luis Acosta',
      grades: {
        quimestre1: {
          parcial1: 7.4,
          parcial2: 7.6,
          examen: 7.2,
          final: 7.44,
        },
        quimestre2: {
          parcial1: 7.7,
          parcial2: 7.5,
          examen: 7.6,
          final: 7.60,
        },
        promedioFinal: 7.52,
      },
      attendance: {
        lunes: true,
        martes: false,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '3D-038',
      name: 'Micaela Fernanda Ortiz',
      grades: {
        quimestre1: {
          parcial1: 9.0,
          parcial2: 9.2,
          examen: 8.9,
          final: 9.06,
        },
        quimestre2: {
          parcial1: 9.1,
          parcial2: 9.3,
          examen: 9.0,
          final: 9.16,
        },
        promedioFinal: 9.11,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '3D-039',
      name: 'Diego Esteban Lema',
      grades: {
        quimestre1: {
          parcial1: 8.5,
          parcial2: 8.3,
          examen: 8.4,
          final: 8.42,
        },
        quimestre2: {
          parcial1: 8.6,
          parcial2: 8.8,
          examen: 8.5,
          final: 8.66,
        },
        promedioFinal: 8.54,
      },
      attendance: {
        lunes: true,
        martes: true,
        miercoles: false,
        jueves: true,
        viernes: true,
      },
    },

    {
      id: '3D-040',
      name: 'Carolina Belén Rojas',
      grades: {
        quimestre1: {
          parcial1: 6.7,
          parcial2: 6.9,
          examen: 6.5,
          final: 6.74,
        },
        quimestre2: {
          parcial1: 7.0,
          parcial2: 6.8,
          examen: 7.1,
          final: 6.94,
        },
        promedioFinal: 6.84,
      },
      attendance: {
        lunes: false,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: false,
      },
    },

  ],   
};


const ALL_COURSES: string[] = [
  '8vo EGB - Paralelo A',
  '8vo EGB - Paralelo B',
  '8vo EGB - Paralelo C',
  '8vo EGB - Paralelo D',
  '9no EGB - Paralelo A',
  '9no EGB - Paralelo B',
  '9no EGB - Paralelo C',
  '9no EGB - Paralelo D',
  '10mo EGB - Paralelo A',
  '10mo EGB - Paralelo B',
  '10mo EGB - Paralelo C',
  '10mo EGB - Paralelo D',
  '1ro BGU - Paralelo A',
  '1ro BGU - Paralelo B',
  '1ro BGU - Paralelo C',
  '1ro BGU - Paralelo D',
  '2do BGU - Paralelo A',
  '2do BGU - Paralelo B',
  '2do BGU - Paralelo C',
  '2do BGU - Paralelo D',
  '3ro BGU - Paralelo A',
  '3ro BGU - Paralelo B',
  '3ro BGU - Paralelo C',
  '3ro BGU - Paralelo D',
];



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
  const [teacherRecipient, setTeacherRecipient] = useState('');
  const [expediente, setExpediente] = useState('');
  const [historial, setHistorial] = useState<HistorialItem[]>([]);
  const [loading, setLoading] = useState(false);

  const cargarHistorial = async () => {
  try {
    const response = await fetch(
      `${getApiUrl()}/api/v1/comunicaciones/panel/todas`,
      {
        headers: {
          ...defaultHeaders,
          Accept: 'application/json',
        },
      }
    );

    if (!response.ok) {
      throw new Error(`Error ${response.status}`);
    }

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

  const selectedTeacher = TEACHER_RECIPIENTS.find(
  (teacher) => teacher.username === teacherRecipient
);


  const enviarComunicado = async () => {
    if (!comunicado.trim()) {
      alert('Escribe un comunicado antes de enviarlo.');
      return;
    }

    setLoading(true);

    try {
  const response = await fetch(
  `${getApiUrl()}/api/v1/comunicaciones`,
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

      receptor_username:
        destino === 'DOCENTES' && selectedTeacher
          ? selectedTeacher.username
          : null,

      receptor_nombre:
        destino === 'DOCENTES' && selectedTeacher
          ? selectedTeacher.name
          : null,

      receptor_materia:
        destino === 'DOCENTES' && selectedTeacher
          ? selectedTeacher.subject
          : null,

      archivo_url: null,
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
            type="text"
            value={expediente}
            onChange={(event) => setExpediente(event.target.value)}
            placeholder="Código de expediente"
            className="w-full bg-slate-950 border border-slate-800 rounded p-2 mb-3"
          />


          <select
            value={destino}
            onChange={(event) => {
              const newDestination = event.target.value;
              setDestino(newDestination);

              if (newDestination !== 'DOCENTES') {
                setTeacherRecipient('');
              }
            }}

            className="w-full bg-slate-950 border border-slate-800 rounded p-2 mb-3"
          >
            <option value="DECE">DECE</option>
            <option value="VICERRECTORADO">VICERRECTORADO</option>
            <option value="RECTORADO">RECTORADO</option>
            <option value="DOCENTES">DOCENTES</option>
          </select>

          {destino === 'DOCENTES' && (
            <select
              value={teacherRecipient}
              onChange={(event) => setTeacherRecipient(event.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded p-2 mb-3"
            >
              <option value="">Selecciona un docente...</option>

              {TEACHER_RECIPIENTS.map((teacher) => (
                <option key={teacher.username} value={teacher.username}>
                  {teacher.name} — {teacher.subject}
                </option>
              ))}
            </select>
          )}

          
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

                  <p className="text-sm">
                    {item.comunicado}
                  </p>

                  <p className="text-xs text-slate-400">
                    Destino: {item.receptor_rol || 'No especificado'}
                  </p>

                  {item.receptor_nombre && (
                    <p className="text-xs text-emerald-400">
                      Receptor: {item.receptor_nombre}
                      {item.receptor_materia
                        ? ` — ${item.receptor_materia}`
                        : ''}
                    </p>
                  )}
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
      if (student.id !== studentId) {
        return student;
      }

      const oldPeriod = student.grades[period];

      const parcial1 =
        field === 'parcial1'
          ? numericValue
          : oldPeriod.parcial1;

      const parcial2 =
        field === 'parcial2'
          ? numericValue
          : oldPeriod.parcial2;

      const examen =
        field === 'examen'
          ? numericValue
          : oldPeriod.examen;

      const promedioParciales = (parcial1 + parcial2) / 2;

      const final = Number(
        (promedioParciales * 0.8 + examen * 0.2).toFixed(2)
      );

      const updatedPeriod: QuimestreGrades = {
        parcial1,
        parcial2,
        examen,
        final,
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
  const subject = userProfile?.subject || 'General';
  const academicYear = '2026-2027';

  const today = new Date();
  const day = today.getDay();
  const daysSinceMonday = day === 0 ? 6 : day - 1;

  const weekStartDate = new Date(today);
  weekStartDate.setDate(today.getDate() - daysSinceMonday);

  const weekStart = [
    weekStartDate.getFullYear(),
    String(weekStartDate.getMonth() + 1).padStart(2, '0'),
    String(weekStartDate.getDate()).padStart(2, '0'),
  ].join('-');

  try {
    const payloadGrades = {
      course_id: selectedCourse,
      teacher_username: userProfile?.username || 'teacher_math',
      subject,
      academic_year: academicYear,
      students: currentStudents.map((student) => ({
        id: student.id,
        name: student.name,
        grades: student.grades,
      })),
    };

    const payloadAttendance = {
      course_id: selectedCourse,
      teacher_username: userProfile?.username || 'teacher_math',
      subject,
      academic_year: academicYear,
      week_start: weekStart,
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
    };

    const [gradesResponse, attendanceResponse] = await Promise.all([
      fetch(`${API_URL}/api/v1/courses/update-grades`, {
        method: 'PUT',
        headers,
        body: JSON.stringify(payloadGrades),
      }),
      fetch(`${API_URL}/api/v1/courses/update-attendance`, {
        method: 'PUT',
        headers,
        body: JSON.stringify(payloadAttendance),
      }),
    ]);

    const gradesData = await gradesResponse.json();
    const attendanceData = await attendanceResponse.json();

    if (!gradesResponse.ok || !attendanceResponse.ok) {
      throw new Error(
        gradesData.detail ||
          attendanceData.detail ||
          `Servidor: ${gradesResponse.status} / ${attendanceResponse.status}`
      );
    }

    alert(
      `Datos guardados correctamente.\n\n` +
        `Calificaciones: ${gradesData.inserted} nuevas, ${gradesData.updated} actualizadas.\n` +
        `Asistencia: ${attendanceData.inserted} nueva, ${attendanceData.updated} actualizada.\n` +
        `Semana: ${weekStart}`
    );
  } catch (error) {
    console.error('Error al guardar:', error);

    const message =
      error instanceof Error ? error.message : 'Error desconocido';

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

