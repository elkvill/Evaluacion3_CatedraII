import { Personnel, Evaluation, Announcement, EvaluationCriterion, getCriteriaForPosition, QuarterlySale } from '@/types';

const today = new Date();
const formatDate = (date: Date) => date.toISOString().split('T')[0];

export const MOCK_PERSONNEL: Personnel[] = [
  { id: '1', name: 'Ana Morales', avatarUrl: 'https://picsum.photos/seed/1/200/200', position: 'Cajero Principal', department: 'Caja', joinDate: '2020-01-15' },
  { id: '2', name: 'Luis Jiménez', avatarUrl: 'https://picsum.photos/seed/2/200/200', position: 'Jefe de Almacén', department: 'Almacén', joinDate: '2021-03-22' },
  { id: '3', name: 'Carla Solís', avatarUrl: 'https://picsum.photos/seed/3/200/200', position: 'Supervisora de Limpieza', department: 'Limpieza', joinDate: '2019-07-30' },
  { id: '4', name: 'Jorge Núñez', avatarUrl: 'https://picsum.photos/seed/4/200/200', position: 'Cajero', department: 'Caja', joinDate: '2022-11-01' },
  { id: '5', name: 'Elena Campos', avatarUrl: 'https://picsum.photos/seed/5/200/200', position: 'Operario de Almacén', department: 'Almacén', joinDate: '2021-08-12' },
  { id: '6', name: 'Marcos Peña', avatarUrl: 'https://picsum.photos/seed/6/200/200', position: 'Personal de Limpieza', department: 'Limpieza', joinDate: '2018-05-20' },
  { id: '7', name: 'Sofía Rojas', avatarUrl: 'https://picsum.photos/seed/7/200/200', position: 'Gerente de Ventas', department: 'Ventas', joinDate: '2019-02-10' },
];

const generateRandomScores = (criteria: Record<string, string>): Record<EvaluationCriterion, number> => {
  const scores = {} as Record<EvaluationCriterion, number>;
  Object.keys(criteria).forEach(key => {
    scores[key] = Math.floor(Math.random() * 5) + 1;
  });
  return scores;
};

const calculateAverage = (scores: Record<EvaluationCriterion, number>): number => {
  const scoreValues = Object.values(scores);
  if(scoreValues.length === 0) return 0;
  const total = scoreValues.reduce((sum, score) => sum + score, 0);
  return parseFloat((total / scoreValues.length).toFixed(2));
};

const createEvaluation = (personnel: Personnel, index: number): Evaluation => {
  const criteria = getCriteriaForPosition(personnel.position) ?? {};
  const scores = generateRandomScores(criteria);
  const averageScore = calculateAverage(scores);
  const date = new Date();
  date.setDate(today.getDate() - (index * 15 + 5));

  return {
    id: `${personnel.id}-${index}`,
    personnelId: personnel.id,
    personnelName: personnel.name,
    evaluator: 'Ricardo Mendoza',
    date: formatDate(date),
    scores,
    averageScore,
    comments: 'Desempeño consistente con las expectativas del puesto. Se recomienda seguir desarrollando habilidades de liderazgo.',
    criteria,
  };
};

export let MOCK_EVALUATIONS: Evaluation[] = MOCK_PERSONNEL.flatMap(p => [createEvaluation(p, 1), createEvaluation(p, 2)]).filter(e => Object.keys(e.criteria).length > 0);


export const MOCK_ANNOUNCEMENTS: Announcement[] = [
    {
        id: '1',
        title: 'Reunión General Trimestral',
        content: 'Recordatorio: La reunión general de este trimestre será el próximo viernes a las 10:00 AM en la sala de conferencias principal. La asistencia es obligatoria.',
        author: 'Dirección',
        date: formatDate(new Date(new Date().setDate(today.getDate() - 2))),
    },
    {
        id: '2',
        title: 'Actualización de Políticas de Trabajo Remoto',
        content: 'Se han actualizado las políticas de trabajo remoto. Por favor, revisen el documento compartido por correo electrónico y confirmen de recibido.',
        author: 'Recursos Humanos',
        date: formatDate(new Date(new Date().setDate(today.getDate() - 5))),
    },
    {
        id: '3',
        title: 'Celebración de Fin de Año',
        content: '¡Están todos invitados a nuestra celebración de fin de año! Será el 15 de Diciembre en el Salón Imperial. Más detalles próximamente.',
        author: 'Comité de Eventos',
        date: formatDate(new Date(new Date().setDate(today.getDate() - 10))),
    },
];

export const MOCK_SALES_DATA: QuarterlySale[] = [
  // Ana Morales (Cajero Principal)
  { personnelId: '1', personnelName: 'Ana Morales', year: 2023, quarter: 'Q1', sales: 25000 },
  { personnelId: '1', personnelName: 'Ana Morales', year: 2023, quarter: 'Q2', sales: 28000 },
  { personnelId: '1', personnelName: 'Ana Morales', year: 2023, quarter: 'Q3', sales: 32000 },
  { personnelId: '1', personnelName: 'Ana Morales', year: 2023, quarter: 'Q4', sales: 35000 },
  // Jorge Núñez (Cajero)
  { personnelId: '4', personnelName: 'Jorge Núñez', year: 2023, quarter: 'Q1', sales: 18000 },
  { personnelId: '4', personnelName: 'Jorge Núñez', year: 2023, quarter: 'Q2', sales: 21000 },
  { personnelId: '4', personnelName: 'Jorge Núñez', year: 2023, quarter: 'Q3', sales: 19000 },
  { personnelId: '4', personnelName: 'Jorge Núñez', year: 2023, quarter: 'Q4', sales: 24000 },
];


// Function to update evaluations, useful for forms
export const updateEvaluations = (newEvaluations: Evaluation[]) => {
  MOCK_EVALUATIONS = newEvaluations;
};
