import { create } from "zustand";
import { apiadmin } from "../services"; // igual que en tus otros stores

export const useDeliverySettingsAdmin = create((set, get) => ({
  // Estado
  settings: null,        // { id, firstRangeKm, firstRangeFee, extraStepKm, extraStepFee, isActive, createdAt, updatedAt }
  loadingGet: false,
  loadingCreate: false,
  loadingUpdate: false,
  errorGet: null,
  errorCreate: null,
  errorUpdate: null,

  // Leer configuración activa
  getActiveSettings: async () => {
    set({ loadingGet: true, errorGet: null });
    try {
      const { data } = await apiadmin.get("/api/admin/delivery-settings");
      set({ settings: data });
      return data;
    } catch (error) {
      const msg = error?.response?.data?.message || error.message || "Error al obtener configuración de delivery";
      set({ errorGet: msg, settings: null });
      throw error;
    } finally {
      set({ loadingGet: false });
    }
  },

  // Crear nueva configuración (desactiva la anterior en el backend)
  createSettings: async (payload) => {
    // payload: { firstRangeKm, firstRangeFee, extraStepKm, extraStepFee }
    set({ loadingCreate: true, errorCreate: null });
    try {
      const { data } = await apiadmin.post("/api/admin/delivery-settings", payload);
      set({ settings: data });
      return data;
    } catch (error) {
      const msg = error?.response?.data?.message || error.message || "Error al crear configuración de delivery";
      set({ errorCreate: msg });
      throw error;
    } finally {
      set({ loadingCreate: false });
    }
  },

  // Actualizar configuración existente (por id)
  updateSettings: async (id, payload) => {
    set({ loadingUpdate: true, errorUpdate: null });
    try {
      const { data } = await apiadmin.patch(`/api/admin/delivery-settings/${id}`, payload);
      set({ settings: data });
      return data;
    } catch (error) {
      const msg = error?.response?.data?.message || error.message || "Error al actualizar configuración de delivery";
      set({ errorUpdate: msg });
      throw error;
    } finally {
      set({ loadingUpdate: false });
    }
  },

  // Limpieza de errores
  clearErrors: () => set({ errorGet: null, errorCreate: null, errorUpdate: null }),

  // Reset completo
  reset: () =>
    set({
      settings: null,
      loadingGet: false,
      loadingCreate: false,
      loadingUpdate: false,
      errorGet: null,
      errorCreate: null,
      errorUpdate: null,
    }),
}));
