// src/context/useTipoProductoStore.jsx
import { create } from "zustand";
import api from "../services/api";

const ls = window.localStorage;

export const useTipoProductoStore = create((set) => ({
  tipos: [],
  loading: false,
  error: null,
  createStatus: "idle",
  deleteStatus: "idle",

  // 🔎 Obtener tipos de producto SOLO del negocio indicado
  getTiposByNegocio: async (negocioId) => {
    if (!negocioId) {
      console.warn("⚠️ No se proporcionó negocioId a getTiposByNegocio");
      return;
    }

    set({ loading: true, error: null });

    try {
      const token = ls.getItem("token");
      const res = await api.get(`/api/tipoproducto/negocio/${negocioId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      set({ tipos: res.data, loading: false });
      return res.data;
    } catch (error) {
      const msg =
        error.response?.data?.message ||
        error.message ||
        "Error al obtener tipos de producto";

      set({ tipos: [], loading: false, error: msg });
      throw new Error(msg);
    }
  },

  // 🟢 Crear nuevo tipo de producto (vinculado al negocio)
  createTipoProducto: async (nombre, negocioId) => {
    set({ createStatus: "pending", error: null });

    try {
      const token = ls.getItem("token");

      const res = await api.post(
        "/api/tipoproducto",
        { nombre, negocioId },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      set((state) => ({
        tipos: [...state.tipos, res.data],
        createStatus: "resolved",
      }));

      return res.data;
    } catch (error) {
      const msg =
        error.response?.data?.message ||
        error.message ||
        "Error al crear tipo de producto";

      set({ createStatus: "rejected", error: msg });
      throw new Error(msg);
    }
  },

  // 🔴 Eliminar tipo de producto
  deleteTipoProducto: async (id) => {
    set({ deleteStatus: "pending" });

    try {
      const token = ls.getItem("token");

      await api.delete(`/api/tipoproducto/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      set((state) => ({
        tipos: state.tipos.filter((t) => t.id !== id),
        deleteStatus: "resolved",
      }));

      return "Tipo de producto eliminado correctamente";
    } catch (error) {
      const msg =
        error.response?.data?.message ||
        error.message ||
        "Error al eliminar tipo de producto";

      set({ deleteStatus: "rejected", error: msg });
      throw new Error(msg);
    }
  },
}));
