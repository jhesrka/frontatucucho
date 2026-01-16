import { create } from "zustand";
import api from "../services/api";


const ls = window.localStorage;

export const useCategorieUserStore = create((set) => ({
  categorias: [],
  loadingCategorias: false,
  errorCategorias: null,

  getAllCategorias: async () => {
    set({ loadingCategorias: true, errorCategorias: null });

    try {
      const token = ls.getItem("token");

      const res = await api.get("/api/categorias/user", {
        headers: {
          Authorization: `Bearer ${token}`,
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
}));
