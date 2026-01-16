// src/context/useUbicacionStore.js
import { create } from 'zustand';

export const useUbicacionStore = create((set) => ({
  ubicacion: null, // { lat: number, lng: number }
  detalle: "",     // Texto que describe detalles de la ubicación
  confirmada: false,

  setUbicacion: (ubicacion) => set({ ubicacion }),
  setDetalle: (detalle) => set({ detalle }),
  confirmarUbicacion: () => set({ confirmada: true }),
  resetUbicacion: () =>
    set({ ubicacion: null, detalle: "", confirmada: false }),
}));
