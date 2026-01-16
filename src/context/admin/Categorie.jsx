import { create } from "zustand";
import apiadmin from "../../services/apiadmin";


const ls = window.localStorage;

export const useCategorieStore = create((set, get) => ({
  categorias: [],
  loadingCategorias: false,
  errorCategorias: null,

  createStatus: "idle",
  updateStatus: "idle",
  deleteStatus: "idle",

  getAllCategorias: async () => {
    set({ loadingCategorias: true, errorCategorias: null });

    try {
      const tokenadmin = ls.getItem("tokenadmin");

      const res = await apiadmin.get("/api/categorias", {
        headers: {
          Authorization: `Bearer ${tokenadmin}`,
        },
      });

      set({ categorias: res.data, loadingCategorias: false });
    } catch (error) {
      set({
        loadingCategorias: false,
        errorCategorias:
          error.response?.data?.message || error.message || "Error al cargar categorías",
      });
    }
  },

  createCategoria: async (data) => {
    set({ createStatus: "pending" });

    try {
      const tokenadmin = ls.getItem("tokenadmin");

      const res = await apiadmin.post("/api/categorias", data, {
        headers: {
          Authorization: `Bearer ${tokenadmin}`,
        },
      });

      // Agrega la nueva categoría al estado
      set((state) => ({
        categorias: [...state.categorias, res.data],
        createStatus: "resolved",
      }));
    } catch (error) {
      set({
        createStatus: "rejected",
        errorCategorias:
          error.response?.data?.message || error.message || "Error al crear categoría",
      });
    }
  },

  updateCategoria: async (id, data) => {
    set({ updateStatus: "pending" });

    try {
      const tokenadmin = ls.getItem("tokenadmin");

      const res = await apiadmin.patch(`/api/categorias/${id}`, data, {
        headers: {
          Authorization: `Bearer ${tokenadmin}`,
        },
      });

      // Reemplaza la categoría actualizada en el estado
      set((state) => ({
        categorias: state.categorias.map((cat) =>
          cat.id === id ? res.data : cat
        ),
        updateStatus: "resolved",
      }));
    } catch (error) {
      set({
        updateStatus: "rejected",
        errorCategorias:
          error.response?.data?.message || error.message || "Error al actualizar categoría",
      });
    }
  },

  deleteCategoria: async (id) => {
    set({ deleteStatus: "pending" });

    try {
      const tokenadmin = ls.getItem("tokenadmin");

      await apiadmin.delete(`/api/categorias/${id}`, {
        headers: {
          Authorization: `Bearer ${tokenadmin}`,
        },
      });

      // Elimina la categoría del estado
      set((state) => ({
        categorias: state.categorias.filter((cat) => cat.id !== id),
        deleteStatus: "resolved",
      }));
    } catch (error) {
      set({
        deleteStatus: "rejected",
        errorCategorias:
          error.response?.data?.message || error.message || "Error al eliminar categoría",
      });
    }
  },
}));
