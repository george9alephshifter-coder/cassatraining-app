const RAW_API_BASE_URL =
  typeof window !== "undefined"
    ? (process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000").replace(
        "127.0.0.1",
        window.location.hostname
      )
    : process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

export const API_BASE_URL = RAW_API_BASE_URL;

export const defaultHeaders = {
  "Content-Type": "application/json",
  "ngrok-skip-browser-warning": "true",
};

export function getApiUrl(): string {
  return API_BASE_URL;
}

// Types & Interfaces
export interface CalificacionPayload {
  estudiante_id: number;
  asignatura_id: number;
  nota: number;
}

export interface GradeItem {
  codigo: string;
  estudiante: string;
  calificacion: number;
}

export interface AttendanceItem {
  codigo: string;
  estudiante: string;
  asistencia: Record<string, boolean>;
}

export interface UpdateGradesRequest {
  course_id: string;
  grades: GradeItem[];
}

export interface UpdateAttendanceRequest {
  course_id: string;
  attendance: AttendanceItem[];
}

async function apiRequest<T>(
  path: string,
  init: RequestInit = {}
): Promise<T> {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const url = `${getApiUrl()}${normalizedPath}`;

  const response = await fetch(url, {
    ...init,
    headers: {
      ...defaultHeaders,
      ...(init.headers || {}),
    },
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => "");
    throw new Error(
      errorText || `Error HTTP ${response.status} en ${normalizedPath}`
    );
  }

  return response.json() as Promise<T>;
}

export function getCalificaciones<T = unknown[]>(): Promise<T> {
  return apiRequest<T>("/api/v1/calificaciones", { method: "GET" });
}

export function getAsistencia<T = unknown[]>(): Promise<T> {
  return apiRequest<T>("/api/v1/asistencia", { method: "GET" });
}

export function updateGrades<T = unknown>(
  payload: UpdateGradesRequest | GradeItem[]
): Promise<T> {
  return apiRequest<T>("/api/v1/courses/update-grades", {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export function updateAttendance<T = unknown>(
  payload: UpdateAttendanceRequest | AttendanceItem[]
): Promise<T> {
  return apiRequest<T>("/api/v1/courses/update-attendance", {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}