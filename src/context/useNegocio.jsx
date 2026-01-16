import { create } from "zustand";
import api from "../services/api";
import apiadmin from "../services/apiadmin";

const ls = window.localStorage;

export const useNegocio = create((set, get) => ({
  negocios: [],
  categorias: [],
  stats: null,
  loading: false,
  error: null,

  createStatus: "idle",
  updateStatus: "idle",
  deleteStatus: "idle",
  toggleStatus: "idle",
  // Estados específicos
  loadingGetNegociosStatsAdmin: false,
  errorGetNegociosStatsAdmin: null,
  // 🔄 Estados de carga
  loadingGetCategorias: false,
  // ❌ Errores
  errorGetCategorias: null,
  // 🔥 NUEVA FUNCIÓN: obtener categorías
  getCategorias: async () => {
    set({ loadingGetCategorias: true, errorGetCategorias: null });
    try {
      const { data } = await apiadmin.get("/api/categorias/");
      set({ categorias: data });
      return data;
    } catch (error) {
      const msg =
        error?.response?.data?.message ||
        error.message ||
        "Error al cargar categorías";
      set({ errorGetCategorias: msg });
      throw error;
    } finally {
      set({ loadingGetCategorias: false });
    }
  },

  // 🔎 Obtener negocios por categoría
  getNegociosByCategoria: async (categoriaId) => {
    set({ loading: true, error: null });
    try {
      const token = ls.getItem("token");

      const res = await api.get(`/api/negocios/categoria/${categoriaId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      set({ negocios: res.data, loading: false });
    } catch (error) {
      set({
        loading: false,
        negocios: [],
        error:
          error.response?.data?.message ||
          error.message ||
          "Error al obtener negocios por categoría",
      });
      throw new Error(
        error.response?.data?.message ||
          error.message ||
          "Error desconocido al obtener negocios por categoría"
      );
    }
  },
  // 🟣 Cambiar entre abierto/cerrado
  toggleAbiertoCerrado: async (id) => {
    set({ toggleStatus: "pending" });
    try {
      const token = ls.getItem("token");

      const res = await api.patch(`/api/negocios/${id}/toggle-estado`, null, {
        headers: { Authorization: `Bearer ${token}` },
      });

      // Actualizar negocio localmente
      set((state) => ({
        negocios: state.negocios.map((n) =>
          n.id === id ? { ...n, estadoNegocio: res.data.estadoNegocio } : n
        ),
        toggleStatus: "resolved",
      }));

      return res.data?.message || "Estado del negocio actualizado";
    } catch (error) {
      set({
        toggleStatus: "rejected",
        error:
          error.response?.data?.message ||
          error.message ||
          "Error al cambiar estado del negocio",
      });

      throw new Error(
        error.response?.data?.message || error.message || "Error desconocido"
      );
    }
  },

  // 👤 Obtener negocios por usuario
  getNegociosByUser: async (userId) => {
    set({ loading: true, error: null });
    try {
      const token = ls.getItem("token");

      const res = await api.get(`/api/negocios/usuario/${userId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      set({ negocios: res.data, loading: false });
    } catch (error) {
      set({
        loading: false,
        negocios: [],
        error:
          error.response?.data?.message ||
          error.message ||
          "Error al obtener negocios",
      });
      throw new Error(
        error.response?.data?.message ||
          error.message ||
          "Error desconocido al obtener negocios"
      );
    }
  },

  // 🟢 Crear negocio
  createNegocio: async (formData) => {
    set({ createStatus: "pending" });
    try {
      const token = ls.getItem("token");

      const res = await api.post("/api/negocios", formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });

      set((state) => ({
        negocios: [...state.negocios, res.data],
        createStatus: "resolved",
      }));

      return res.data?.message || "Negocio creado exitosamente";
    } catch (error) {
      set({
        createStatus: "rejected",
        error:
          error.response?.data?.message ||
          error.message ||
          "Error al crear negocio",
      });

      throw new Error(
        error.response?.data?.message || error.message || "Error desconocido"
      );
    }
  },

  // 🟡 Actualizar negocio
  updateNegocio: async (id, formData) => {
    set({ updateStatus: "pending" });
    try {
      const token = ls.getItem("token");

      const res = await api.patch(`/api/negocios/${id}`, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });

      set((state) => ({
        negocios: state.negocios.map((n) => (n.id === id ? res.data : n)),
        updateStatus: "resolved",
      }));

      return res.data?.message || "Negocio actualizado con éxito";
    } catch (error) {
      set({
        updateStatus: "rejected",
        error:
          error.response?.data?.message ||
          error.message ||
          "Error al actualizar negocio",
      });

      throw new Error(
        error.response?.data?.message || error.message || "Error desconocido"
      );
    }
  },

  // 🔴 Eliminar negocio
  deleteNegocio: async (id) => {
    set({ deleteStatus: "pending" });
    try {
      const token = ls.getItem("token");

      const res = await api.delete(`/api/negocios/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      set((state) => ({
        negocios: state.negocios.filter((n) => n.id !== id),
        deleteStatus: "resolved",
      }));

      return res.data?.message || "Negocio eliminado con éxito";
    } catch (error) {
      set({
        deleteStatus: "rejected",
        error:
          error.response?.data?.message ||
          error.message ||
          "Error al eliminar negocio",
      });

      throw new Error(
        error.response?.data?.message || error.message || "Error desconocido"
      );
    }
  },
  getNegociosStatsAdmin: async () => {
    set({
      loadingGetNegociosStatsAdmin: true,
      errorGetNegociosStatsAdmin: null,
    });

    try {
      const tokenadmin = ls.getItem("tokenadmin");
      const { data } = await apiadmin.get("/api/negocios/admin/stats", {
        headers: { Authorization: `Bearer ${tokenadmin}` },
      });

      set({
        stats: data,
        loadingGetNegociosStatsAdmin: false,
      });

      return data;
    } catch (error) {
      const msg =
        error?.response?.data?.message ||
        error.message ||
        "Error al obtener estadísticas";

      set({
        errorGetNegociosStatsAdmin: msg,
        loadingGetNegociosStatsAdmin: false,
      });

      throw error;
    }
  },

  clearErrorGetCategorias: () => set({ errorGetCategorias: null }),
  // 🔹 Limpiar error de estadísticas
  clearErrorGetNegociosStatsAdmin: () =>
    set({ errorGetNegociosStatsAdmin: null }),

  resetNegocioState: () =>
    set({
      negocios: [],
      categorias: [],
      stats: null,

      // Estados de carga
      loadingGetCategorias: false,
      loadingGetNegociosStatsAdmin: false,
      loadingGetNegociosAdmin: false,

      // Estados de error
      errorGetCategorias: null,
      errorGetNegociosStatsAdmin: null,
      errorGetNegociosAdmin: null,
    }),
}));
