import { create } from "zustand";
import { api, apiadmin } from "../services";

export const useStorie = create((set, get) => ({
  // 📦 Datos
  stories: [],
  storiesByUser: [],
  storie: null,
  metricsPaidStoriesTotal: null,
  metricsPaidStoriesLast24h: null,

  // 💰 Estados de precio
  precioCalculado: null,
  loadingPrecio: false,
  errorPrecio: null,

  // 🔄 Loading states
  // 📊 Admin métricas (state)

  loadingAdminMetrics: false,
  loadingGet: false,
  loadingGetByUser: false,
  loadingCreate: false,
  loadingDelete: false,
  loadingAdminSearch: false,
  loadingAdminBlock: false,
  loadingAdminPurge: false,

  // ❌ Errores
  errorGet: null,
  errorGetByUser: null,
  errorCreate: null,
  errorDelete: null,
  errorAdminSearch: null,
  errorAdminBlock: null,
  errorAdminPurge: null,
  errorAdminMetrics: null,

  // 📥 Obtener todas las historias activas
  getStories: async () => {
    set({ loadingGet: true, errorGet: null });
    try {
      const res = await api.get("/api/storie");
      set({ stories: res.data });
    } catch (error) {
      const msg =
        error?.response?.data?.message ||
        error.message ||
        "Error al obtener historias";
      set({ errorGet: msg });
    } finally {
      set({ loadingGet: false });
    }
  },

  // 📥 Obtener historias del usuario autenticado
  getStoriesByUser: async () => {
    set({ loadingGetByUser: true, errorGetByUser: null });
    try {
      const res = await api.get("/api/storie/user");
      set({ storiesByUser: res.data.stories });
    } catch (error) {
      const msg =
        error?.response?.data?.message ||
        error.message ||
        "Error al obtener tus historias";
      set({ errorGetByUser: msg });
    } finally {
      set({ loadingGetByUser: false });
    }
  },

  // ➕ Crear historia
  createStorie: async (formData) => {
    set({ loadingCreate: true, errorCreate: null });
    try {
      const res = await api.post("/api/storie", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      const { stories } = get();
      set({ stories: [res.data, ...stories] });

      return res.data;
    } catch (error) {
      const msg =
        error?.response?.data?.message ||
        error.message ||
        "Error al crear historia";
      set({ errorCreate: msg });
      throw error;
    } finally {
      set({ loadingCreate: false });
    }
  },

  // 💰 Calcular precio según días
  calculatePrice: async (dias) => {
    set({ loadingPrecio: true, errorPrecio: null });
    try {
      const res = await api.get(`/api/price/calculate?dias=${dias}`);
      set({ precioCalculado: res.data.price });
    } catch (error) {
      set({ errorPrecio: error?.response?.data?.message || error.message });
      set({ precioCalculado: null });
    } finally {
      set({ loadingPrecio: false });
    }
  },

  clearPrecio: () => set({ precioCalculado: null, errorPrecio: null }),

  // 🗑️ Eliminar historia (usuario)
  deleteStorie: async (id, userId) => {
    set({ loadingDelete: true, errorDelete: null });
    try {
      const res = await api.delete(`/api/storie/${id}`, {
        data: {
          sessionUser: { id: userId },
        },
      });

      const { stories } = get();
      const updatedStories = stories.filter((s) => s.id !== id);
      set({ stories: updatedStories });

      return res.data;
    } catch (error) {
      const msg =
        error?.response?.data?.message ||
        error.message ||
        "Error al eliminar historia";
      set({ errorDelete: msg });
      throw error;
    } finally {
      set({ loadingDelete: false });
    }
  },

  // ---------- ADMIN ----------

  // Buscar story por ID (admin)
  adminSearchStorieById: async (id) => {
    set({ loadingAdminSearch: true, errorAdminSearch: null });
    try {
      const { data } = await apiadmin.get(
        `/api/storie/admin/search-by-id/${id}`
      );
      set({ storie: data.storie || data.story });
      return data.storie || data.story;
    } catch (error) {
      const msg =
        error?.response?.data?.message ||
        error.message ||
        "Error al buscar historia (admin)";
      set({ errorAdminSearch: msg });
      throw error;
    } finally {
      set({ loadingAdminSearch: false });
    }
  },

  // Bloquear/desbloquear story (toggle)
  adminBlockStorie: async (id) => {
    set({ loadingAdminBlock: true, errorAdminBlock: null });
    try {
      const { data } = await apiadmin.post(`/api/storie/admin/${id}/block`);
      const { stories, storie } = get();

      const newStatus =
        data?.status || (data?.action === "block" ? "BANNED" : "PUBLISHED");

      set({
        stories: stories.map((s) =>
          s.id === id ? { ...s, statusStorie: newStatus } : s
        ),
        storie:
          storie?.id === id ? { ...storie, statusStorie: newStatus } : storie,
      });

      return data;
    } catch (error) {
      const msg =
        error?.response?.data?.message ||
        error.message ||
        "Error al bloquear/desbloquear historia";
      set({ errorAdminBlock: msg });
      throw error;
    } finally {
      set({ loadingAdminBlock: false });
    }
  },

  // Purgar historias eliminadas > 3 días
  adminPurgeDeletedStories: async () => {
    set({ loadingAdminPurge: true, errorAdminPurge: null });
    try {
      const { data } = await apiadmin.delete(`/api/storie/admin/purge-deleted`);

      const { stories } = get();
      set({
        stories: stories.filter((s) => s.statusStorie !== "DELETED"),
      });

      return data;
    } catch (error) {
      const msg =
        error?.response?.data?.message ||
        error.message ||
        "Error al purgar historias eliminadas";
      set({ errorAdminPurge: msg });
      throw error;
    } finally {
      set({ loadingAdminPurge: false });
    }
  },
  // 📊 Métricas historias pagadas (admin)
  adminGetPaidStoriesTotal: async () => {
    set({ loadingAdminMetrics: true, errorAdminMetrics: null });
    try {
      const { data } = await apiadmin.get("/api/storie/admin/metrics/paid");
      set({ metricsPaidStoriesTotal: data?.total ?? 0 });
      return data;
    } catch (error) {
      const msg =
        error?.response?.data?.message ||
        error.message ||
        "Error al obtener métricas (total historias pagadas)";
      set({ errorAdminMetrics: msg });
      // throw error;
    } finally {
      set({ loadingAdminMetrics: false });
    }
  },

  adminGetPaidStoriesLast24h: async () => {
    set({ loadingAdminMetrics: true, errorAdminMetrics: null });
    try {
      const { data } = await apiadmin.get(
        "/api/storie/admin/metrics/paid/last24h"
      );
      set({
        metricsPaidStoriesLast24h: {
          total: data?.total ?? 0,
          windowHours: data?.windowHours ?? 24,
        },
      });
      return data;
    } catch (error) {
      const msg =
        error?.response?.data?.message ||
        error.message ||
        "Error al obtener métricas (últimas 24h)";
      set({ errorAdminMetrics: msg });
      // throw error;
    } finally {
      set({ loadingAdminMetrics: false });
    }
  },

  // ---------- Limpieza de errores ----------
  clearErrorGet: () => set({ errorGet: null }),
  clearErrorCreate: () => set({ errorCreate: null }),
  clearErrorDelete: () => set({ errorDelete: null }),
  clearErrorGetByUser: () => set({ errorGetByUser: null }),
  clearErrorAdminSearch: () => set({ errorAdminSearch: null }),
  clearErrorAdminBlock: () => set({ errorAdminBlock: null }),
  clearErrorAdminPurge: () => set({ errorAdminPurge: null }),
  clearErrorAdminMetrics: () => set({ errorAdminMetrics: null }),

  // 🔁 Reset total del store
  resetStorieState: () =>
    set({
      stories: [],
      storiesByUser: [],
      storie: null,
      precioCalculado: null,
      metricsPaidStoriesTotal: null,
      metricsPaidStoriesLast24h: null,
      loadingPrecio: false,
      loadingGet: false,
      loadingGetByUser: false,
      loadingCreate: false,
      loadingDelete: false,
      loadingAdminSearch: false,
      loadingAdminBlock: false,
      loadingAdminPurge: false,
      loadingAdminMetrics: false,

      errorGet: null,
      errorGetByUser: null,
      errorCreate: null,
      errorDelete: null,
      errorAdminSearch: null,
      errorAdminBlock: null,
      errorAdminPurge: null,
      errorPrecio: null,
      errorAdminMetrics: null,
    }),
}));
