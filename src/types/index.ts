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

// Generic criterion type
export type EvaluationCriterion = string;

// Role-specific criteria
export const cashierCriteria = {
  transactionHandling: 'Manejo de Transacciones (Velocidad y Precisión)',
  upsellGoals: 'Cumplimiento de Metas de Venta Sugerida',
  cashBalancing: 'Conteo y Cuadre de Caja (Nivel de Error)',
  promoKnowledge: 'Conocimiento de Promociones Vigentes',
  customerProtocol: 'Protocolo de Servicio al Cliente en el punto de venta',
};

export const cleaningCriteria = {
  areaCoverage: 'Cobertura y Profundidad de Áreas Asignadas',
  supplyUsage: 'Uso Eficiente de Insumos y Equipos',
  scheduleAdherence: 'Adherencia a Calendarios de Mantenimiento',
  damageReporting: 'Reporte de Daños o Necesidades de Reparación',
  toolOrganization: 'Organización y almacenamiento de herramientas',
};

export const warehouseCriteria = {
  dispatchSpeed: 'Velocidad y Precisión en Despacho de Pedidos',
  inventoryControl: 'Control de Inventario (Exactitud del conteo)',
  merchandiseRotation: 'Organización y Rotación de Mercancía (PEPS/FIFO)',
  equipmentHandling: 'Manejo de Equipos de Carga y Seguridad',
  supplierReception: 'Recepción y Verificación de Proveedores',
};

export const allCriteria: Record<string, Record<string, string>> = {
  Cajero: cashierCriteria,
  'Cajero Principal': cashierCriteria,
  'Personal de Limpieza': cleaningCriteria,
  'Supervisora de Limpieza': cleaningCriteria,
  Almacenista: warehouseCriteria,
  'Operario de Almacén': warehouseCriteria,
  'Jefe de Almacén': warehouseCriteria,
};

export function getCriteriaForPosition(position: string): Record<string, string> | null {
  for (const key in allCriteria) {
    if (position.includes(key) || key.includes(position)) {
      return allCriteria[key];
    }
  }
  // Default criteria for other roles like "Gerente de Ventas"
  return {
    goalCompliance: 'Cumplimiento de Metas y KPIs',
    workQuality: 'Calidad del Trabajo',
    punctuality: 'Puntualidad y Asistencia',
    proactivity: 'Proactividad e Iniciativa',
    teamwork: 'Trabajo en Equipo y Comunicación',
  };
}


export type Evaluation = {
  id: string;
  personnelId: string;
  personnelName: string;
  evaluator: string;
  date: string;
  scores: Record<EvaluationCriterion, number>;
  averageScore: number;
  comments: string;
  criteria: Record<string, string>;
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

export type QuarterlySale = {
  personnelId: string;
  personnelName: string;
  year: number;
  quarter: 'Q1' | 'Q2' | 'Q3' | 'Q4';
  sales: number;
};

export type InventoryProduct = {
  id: string;
  productName: string;
  sku: string;
  currentStock: number;
  minStock: number;
};

export type QuickSale = {
  id: string;
  productId: string;
  productName: string;
  quantity: number;
  saleDate: string;
};
