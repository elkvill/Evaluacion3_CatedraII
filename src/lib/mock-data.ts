import { Personnel, Evaluation, Announcement, EvaluationCriterion, getCriteriaForPosition, QuarterlySale, InventoryProduct, QuickSale } from '@/types';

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


export let MOCK_INVENTORY: InventoryProduct[] = [
    { id: 'prod-001', productName: 'Laptop Gamer Alienware', sku: 'ALIEN-X17-R2', currentStock: 15, minStock: 5 },
    { id: 'prod-002', productName: 'Monitor Curvo Samsung 49"', sku: 'SAM-ODYS-G9', currentStock: 8, minStock: 10 },
    { id: 'prod-003', productName: 'Teclado Mecánico Corsair', sku: 'COR-K95-RGB', currentStock: 30, minStock: 15 },
    { id: 'prod-004', productName: 'Mouse inalámbrico Logitech', sku: 'LOG-MX-M3', currentStock: 50, minStock: 20 },
    { id: 'prod-005', productName: 'Silla Gamer Secretlab', sku: 'SEC-TITAN-EVO', currentStock: 4, minStock: 5 },
];

export let MOCK_QUICK_SALES: QuickSale[] = [
    { id: 'sale-001', productId: 'prod-001', productName: 'Laptop Gamer Alienware', quantity: 2, saleDate: formatDate(new Date(new Date().setDate(today.getDate() - 1))) },
    { id: 'sale-002', productId: 'prod-003', productName: 'Teclado Mecánico Corsair', quantity: 5, saleDate: formatDate(new Date(new Date().setDate(today.getDate() - 2))) },
    { id: 'sale-003', productId: 'prod-004', productName: 'Mouse inalámbrico Logitech', quantity: 10, saleDate: formatDate(new Date(new Date().setDate(today.getDate() - 3))) },
    { id: 'sale-004', productId: 'prod-001', productName: 'Laptop Gamer Alienware', quantity: 1, saleDate: formatDate(new Date(new Date().setDate(today.getDate() - 5))) },
    { id: 'sale-005', productId: 'prod-005', productName: 'Silla Gamer Secretlab', quantity: 3, saleDate: formatDate(new Date(new Date().setDate(today.getDate() - 7))) },
    { id: 'sale-006', productId: 'prod-002', productName: 'Monitor Curvo Samsung 49"', quantity: 1, saleDate: formatDate(new Date(new Date().setDate(today.getDate() - 8))) },
    { id: 'sale-007', productId: 'prod-003', productName: 'Teclado Mecánico Corsair', quantity: 3, saleDate: formatDate(new Date(new Date().setDate(today.getDate() - 10))) },
    { id: 'sale-008', productId: 'prod-004', productName: 'Mouse inalámbrico Logitech', quantity: 8, saleDate: formatDate(new Date(new Date().setDate(today.getDate() - 12))) },
];
