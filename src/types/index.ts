export type Department = "Caja" | "Almacén" | "Limpieza" | "Ventas" | "Marketing" | "TI" | "Diseño" | "Finanzas" | "Operaciones";

export const departmentOptions: Department[] = ["Caja", "Almacén", "Limpieza", "Ventas", "Marketing", "TI", "Diseño", "Finanzas", "Operaciones"];

export type Personnel = {
  id: string;
  name: string;
  avatarUrl: string;
  position: string;
  department: Department;
  joinDate: string; 
};

export const evaluationCriteria = [
  'goalCompliance',
  'workQuality',
  'punctuality',
  'proactivity',
  'customerService',
  'teamwork',
  'adaptability',
  'resourceManagement'
] as const;

export type EvaluationCriterion = typeof evaluationCriteria[number];

export const criteriaLabels: Record<EvaluationCriterion, string> = {
  goalCompliance: 'Cumplimiento de Metas y KPIs',
  workQuality: 'Calidad del Trabajo',
  punctuality: 'Puntualidad y Asistencia',
  proactivity: 'Proactividad e Iniciativa',
  customerService: 'Servicio al Cliente',
  teamwork: 'Trabajo en Equipo y Comunicación',
  adaptability: 'Adaptabilidad al Cambio',
  resourceManagement: 'Manejo de Recursos'
};

export type Evaluation = {
  id: string;
  personnelId: string;
  personnelName: string;
  evaluator: string;
  date: string;
  scores: Record<EvaluationCriterion, number>;
  averageScore: number;
};

export type Announcement = {
  id:string;
  title: string;
  content: string;
  author: string;
  date: string;
};

export type UserProfile = {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  role: 'Gerente';
};
