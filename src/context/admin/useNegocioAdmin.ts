import { create } from "zustand";
import apiadmin from "../../services/apiadmin";

const ls = window.localStorage;

export const useNegocioAdmin = create((set, get) => ({
  negocios: [],
  loading: false,
  error: null,

  createStatus: "idle",
  updateStatus: "idle",
  deleteStatus: "idle",
  toggleStatus: "idle",

  getNegociosAdmin: async () => {
    set({ loading: true, error: null });
    try {
      const tokenadmin = ls.getItem("tokenadmin");
      const res = await apiadmin.get("/api/negocio", {
        headers: {
          Authorization: `Bearer ${tokenadmin}`,
        },
      });
      set({ negocios: res.data, loading: false });
    } catch (error: any) {
      set({
        loading: false,
        error: error.response?.data?.message || error.message || "Error al obtener negocios",
      });
    }
  },

  createNegocioAdmin: async (formData: FormData) => {
    set({ createStatus: "pending" });
    try {
      const tokenadmin = ls.getItem("tokenadmin");
      const res = await apiadmin.post("/api/negocio/admin", formData, {
        headers: {
          Authorization: `Bearer ${tokenadmin}`,
          "Content-Type": "multipart/form-data",
        },
      });
      set((state) => ({
        negocios: [...state.negocios, res.data],
        createStatus: "resolved",
      }));
    } catch (error: any) {
      set({
        createStatus: "rejected",
        error: error.response?.data?.message || error.message || "Error al crear negocio",
      });
    }
  },

  updateNegocioAdmin: async (id: string, formData: FormData) => {
    set({ updateStatus: "pending" });
    try {
      const tokenadmin = ls.getItem("tokenadmin");
      const res = await apiadmin.patch(`/api/negocio/admin/${id}`, formData, {
        headers: {
          Authorization: `Bearer ${tokenadmin}`,
          "Content-Type": "multipart/form-data",
        },
      });
      set((state) => ({
        negocios: state.negocios.map((n) => (n.id === id ? res.data : n)),
        updateStatus: "resolved",
      }));
    } catch (error: any) {
      set({
        updateStatus: "rejected",
        error: error.response?.data?.message || error.message || "Error al actualizar negocio",
      });
    }
  },

  deleteNegocioAdmin: async (id: string) => {
    set({ deleteStatus: "pending" });
    try {
      const tokenadmin = ls.getItem("tokenadmin");
      await apiadmin.delete(`/api/negocio/admin/${id}`, {
        headers: {
          Authorization: `Bearer ${tokenadmin}`,
        },
      });
      set((state) => ({
        negocios: state.negocios.filter((n) => n.id !== id),
        deleteStatus: "resolved",
      }));
    } catch (error: any) {
      set({
        deleteStatus: "rejected",
        error: error.response?.data?.message || error.message || "Error al eliminar negocio",
      });
    }
  },

  toggleDisponible: async (id: string) => {
    set({ toggleStatus: "pending" });
    try {
      const tokenadmin = ls.getItem("tokenadmin");
      const res = await apiadmin.patch(`/api/negocio/${id}/estado`, null, {
        headers: {
          Authorization: `Bearer ${tokenadmin}`,
        },
      });

      set((state) => ({
        negocios: state.negocios.map((n) =>
          n.id === id ? { ...n, disponible: res.data.disponible } : n
        ),
        toggleStatus: "resolved",
      }));
    } catch (error: any) {
      set({
        toggleStatus: "rejected",
        error: error.response?.data?.message || error.message || "Error al cambiar estado",
      });
    }
  },
}));
