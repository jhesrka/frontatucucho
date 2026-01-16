import {
  FaMotorcycle,
  FaTruckMoving,
  FaSearch,
  FaBan,
  FaQuestionCircle,
  FaCheckCircle,
  FaClock,
  FaTrashAlt,
} from "react-icons/fa";

// ================================
// ESTADOS DE TRABAJO DEL MOTORIZADO
// ================================
export const ESTADO_TRABAJO = {
  DISPONIBLE: "DISPONIBLE",
  ENTREGANDO: "ENTREGANDO",
  EN_EVALUACION: "EN_EVALUACION",
  NO_TRABAJANDO: "NO_TRABAJANDO",
};

// Configuración visual + reglas por estado
export const ESTADO_TRABAJO_CONFIG = {
  [ESTADO_TRABAJO.DISPONIBLE]: {
    label: "Disponible",
    icon: FaMotorcycle,
    className:
      "inline-flex items-center gap-1 bg-green-500 px-2 text-white rounded-md text-sm font-medium",
    bloquea: false,
  },

  [ESTADO_TRABAJO.ENTREGANDO]: {
    label: "Entregando",
    icon: FaTruckMoving,
    className:
      "inline-flex items-center gap-1 bg-blue-600 px-2 text-white rounded-md text-sm font-medium",
    bloquea: true,
  },

  [ESTADO_TRABAJO.EN_EVALUACION]: {
    label: "En evaluación",
    icon: FaSearch,
    className:
      "inline-flex items-center gap-1 bg-gray-500 px-2 text-white rounded-md text-sm font-medium",
    bloquea: true,
  },

  [ESTADO_TRABAJO.NO_TRABAJANDO]: {
    label: "No trabajando",
    icon: FaBan,
    className:
      "inline-flex items-center gap-1 bg-yellow-500 px-2 text-white rounded-md text-sm font-medium",
    bloquea: false,
  },
};

// 🛡️ Fallback si llega un estado desconocido o null
export const ESTADO_TRABAJO_DEFAULT = {
  label: "Sin estado",
  icon: FaQuestionCircle,
  className:
    "inline-flex items-center gap-1 bg-gray-300 px-2 text-gray-800 rounded-md text-sm font-medium",
  bloquea: false,
};

// ====================
// ESTADOS DE CUENTA
// ====================
export const ESTADO_CUENTA = {
  ACTIVO: "ACTIVO",
  PENDIENTE: "PENDIENTE",
  BLOQUEADO: "BLOQUEADO",
  ELIMINADO: "ELIMINADO",
};

// ====================
// Configuración visual de estado de cuenta
// ====================
export const ESTADO_CUENTA_CONFIG = {
  [ESTADO_CUENTA.ACTIVO]: {
    label: "ACTIVA",
    icon: FaCheckCircle,
    className:
      "inline-flex items-center gap-1 bg-green-500 text-white text-xs font-semibold px-2 py-1 rounded-md",
  },

  [ESTADO_CUENTA.PENDIENTE]: {
    label: "PENDIENTE",
    icon: FaClock,
    className:
      "inline-flex items-center gap-1 bg-yellow-500 text-white text-xs font-semibold px-2 py-1 rounded-md",
  },

  [ESTADO_CUENTA.BLOQUEADO]: {
    label: "BLOQUEADO",
    icon: FaBan,
    className:
      "inline-flex items-center gap-1 bg-red-500 text-white text-xs font-semibold px-2 py-1 rounded-md",
  },

  [ESTADO_CUENTA.ELIMINADO]: {
    label: "ELIMINADO",
    icon: FaTrashAlt,
    className:
      "inline-flex items-center gap-1 bg-gray-600 text-white text-xs font-semibold px-2 py-1 rounded-md",
  },
};
