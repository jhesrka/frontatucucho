import { create } from "zustand";
import apiadmin from "../../../services/apiadmin";

export const useNegocioAdmin = create((set, get) => ({
  // 📦 Datos
  negocios: [],
  totalNegocios: 0,
  negocioSeleccionado: null,
  categorias: [],
  totalCategorias: 0,

  toggleStatus: "idle",
  // 🔄 Estados de carga
  loadingGet: false,
  loadingSearch: false,
  loadingUpdate: false,
  loadingDelete: false,
  loadingGetCategorias: false,

  // ❌ Errores
  errorGet: null,
  errorSearch: null,
  errorUpdate: null,
  errorDelete: null,
  errorGetCategorias: null,

  /**
   * 📥 Obtener negocios (admin)
   */
  getNegociosAdmin: async ({
    limit = 10,
    offset = 0,
    status,
    categoriaId,
    usuarioId,
    search,
  } = {}) => {
    set({ loadingGet: true, errorGet: null });
    try {
      const params = new URLSearchParams();
      if (limit) params.append("limit", limit.toString());
      if (offset) params.append("offset", offset.toString());
      if (status) params.append("status", status);
      if (categoriaId) params.append("categoriaId", categoriaId);
      if (usuarioId) params.append("usuarioId", usuarioId);
      if (search) params.append("search", search);

      const { data } = await apiadmin.get(
        `/api/negocios/admin?${params.toString()}`
      );

      set({
        negocios: data.negocios || [],
        totalNegocios: data.total || 0,
      });

      return data;
    } catch (error) {
      const msg =
        error?.response?.data?.message ||
        error.message ||
        "Error al obtener los negocios";
      set({ errorGet: msg });
      throw error;
    } finally {
      set({ loadingGet: false });
    }
  },
  // 🟣 Cambiar entre abierto/cerrado
  toggleAbiertoCerradoAdmin: async (id) => {
    set({ toggleStatus: "pending" });
    try {
      const tokenadmin = localStorage.getItem("tokenadmin");

      const res = await apiadmin.patch(
        `/api/negocios/admin/${id}/toggle-estado`,
        null,
        {
          headers: { Authorization: `Bearer ${tokenadmin}` },
        }
      );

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

  /**
   * 🔄 Actualizar negocio (categoria, estado, modelo de monetización)
   */
  updateNegocioAdmin: async (id, data) => {
    set({ loadingUpdate: true, errorUpdate: null });
    try {
      // Solo enviamos JSON
      const { data: updated } = await apiadmin.patch(
        `/api/negocios/admin/admin/${id}`,
        data, // data debe ser { categoriaId, statusNegocio, modeloMonetizacion }
        {
          headers: { "Content-Type": "application/json" },
        }
      );

      // Actualizar la lista local
      const negociosActuales = get().negocios.map((n) =>
        n.id === id ? updated : n
      );
      set({ negocios: negociosActuales });

      return updated;
    } catch (error) {
      const msg =
        error?.response?.data?.message ||
        error.message ||
        "Error al actualizar el negocio";
      set({ errorUpdate: msg });
      throw error;
    } finally {
      set({ loadingUpdate: false });
    }
  },

  /**
   * ❌ Eliminar negocio
   */
  deleteNegocioAdmin: async (id) => {
    set({ loadingDelete: true, errorDelete: null });
    try {
      await apiadmin.delete(`/api/negocios/admin/${id}`);

      // Actualizar la lista local
      const negociosActuales = get().negocios.filter((n) => n.id !== id);
      set({
        negocios: negociosActuales,
        totalNegocios: get().totalNegocios - 1,
      });

      return true;
    } catch (error) {
      const msg =
        error?.response?.data?.message ||
        error.message ||
        "Error al eliminar el negocio";
      set({ errorDelete: msg });
      throw error;
    } finally {
      set({ loadingDelete: false });
    }
  },

  // 🔍 Buscar negocio por nombre o ID
  searchNegocioAdmin: async (searchTerm) => {
    set({ loadingSearch: true, errorSearch: null });
    try {
      const { data } = await apiadmin.get(
        `/api/negocios?search=${encodeURIComponent(searchTerm)}`
      );
      set({
        negocios: data.negocios || [],
        totalNegocios: data.total || 0,
      });
      return data;
    } catch (error) {
      const msg =
        error?.response?.data?.message ||
        error.message ||
        "Error al buscar negocios";
      set({ errorSearch: msg });
      throw error;
    } finally {
      set({ loadingSearch: false });
    }
  },
  getCategoriasAdmin: async () => {
    set({ loadingGetCategorias: true, errorGetCategorias: null });
    try {
      const { data } = await apiadmin.get("/api/categorias/");
      // data es directamente el array de categorías
      set({
        categorias: data || [],
        totalCategorias: data.length || 0,
      });
      return data;
    } catch (error) {
      const msg =
        error?.response?.data?.message ||
        error.message ||
        "Error al obtener las categorías";
      set({ errorGetCategorias: msg });
      throw error;
    } finally {
      set({ loadingGetCategorias: false });
    }
  },

  // 🧹 Limpiar errores
  clearErrorGet: () => set({ errorGet: null }),
  clearErrorSearch: () => set({ errorSearch: null }),
  clearErrorUpdate: () => set({ errorUpdate: null }),
  clearErrorDelete: () => set({ errorDelete: null }),

  clearErrorGetCategorias: () => set({ errorGetCategorias: null }),

  // 🔁 Reset del store
  resetNegocioAdmin: () =>
    set({
      negocios: [],
      totalNegocios: 0,
      negocioSeleccionado: null,
      categorias: [],
      totalCategorias: 0,
      loadingGet: false,
      loadingSearch: false,
      loadingUpdate: false,
      loadingDelete: false,
      loadingGetCategorias: false,

      errorGet: null,
      errorSearch: null,
      errorUpdate: null,
      errorDelete: null,
      errorGetCategorias: null,
    }),
}));
