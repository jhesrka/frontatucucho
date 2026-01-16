import { create } from "zustand";
import api from "../services/api";
import apiadmin from "../services/apiadmin";

const ls = window.localStorage;

export const useProductoStore = create((set, get) => ({
  productos: [],
  producto: null,
  loading: false,
  error: null,
  totalProductos: 0,

  createStatus: "idle",
  updateStatus: "idle",
  deleteStatus: "idle",
  // 🔄 Estados de carga
  loadingAdminSearch: false,

  // ❌ Errores
  errorAdminSearch: null,

  // 🔍 Buscar productos por negocio y filtrar (ADMIN)
  adminSearchProducto: async ({ negocioId, status, limit = 5, offset = 0 }) => {
    set({ loadingAdminSearch: true, errorAdminSearch: null });

    try {
      const tokenadmin = ls.getItem("tokenadmin");

      // ✅ Endpoint correcto
      const { data } = await apiadmin.get(`/api/productos/admin`, {
        params: { negocioId, status, limit, offset },
        headers: { Authorization: `Bearer ${tokenadmin}` },
      });

      // ✅ Guardamos productos y total
      set({
        productos: data?.productos || [],
        producto: data?.productos?.[0] || null,
        totalProductos: data?.total || 0, // 👈 guardamos total
      });

      return data; // contiene { total, productos }
    } catch (error) {
      const msg =
        error?.response?.data?.message ||
        error.message ||
        "Error al obtener productos del negocio";

      set({ errorAdminSearch: msg });
      throw error;
    } finally {
      set({ loadingAdminSearch: false });
    }
  },
  // 🟡 Actualizar producto (ADMIN)
  updateProductoAdmin: async (id, formData) => {
    set({ updateStatus: "pending" });

    try {
      const tokenadmin = ls.getItem("tokenadmin");

      const res = await apiadmin.patch(`/api/productos/admin/${id}`, formData, {
        headers: {
          Authorization: `Bearer ${tokenadmin}`,
          "Content-Type": "multipart/form-data",
        },
      });

      // ✅ Actualizar el producto en la lista del estado
      set((state) => ({
        productos: state.productos.map((p) =>
          p.id === id ? { ...p, ...res.data.producto } : p
        ),
        updateStatus: "resolved",
      }));

      return res.data;
    } catch (error) {
      set({
        updateStatus: "rejected",
        error:
          error.response?.data?.message ||
          error.message ||
          "Error al actualizar producto (admin)",
      });

      throw new Error(
        error.response?.data?.message || error.message || "Error desconocido"
      );
    }
  },

  // 🔎 Obtener productos por negocio
  getProductosByNegocio: async (negocioId) => {
    set({ loading: true, error: null });

    try {
      const token = ls.getItem("token");

      const res = await api.get(`/api/productos/negocio/${negocioId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      set({ productos: res.data, loading: false });
    } catch (error) {
      set({
        productos: [],
        loading: false,
        error:
          error.response?.data?.message ||
          error.message ||
          "Error al obtener productos",
      });

      throw new Error(
        error.response?.data?.message ||
          error.message ||
          "Error desconocido al obtener productos"
      );
    }
  },
  // 🟢 Obtener productos disponibles y activos por negocio
  getProductosDisponiblesByNegocio: async (negocioId) => {
    set({ loading: true, error: null });

    try {
      const token = ls.getItem("token");

      const res = await api.get(
        `/api/productos/negocio/${negocioId}/disponibles`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      set({ productos: res.data, loading: false });
      return res.data;
    } catch (error) {
      set({
        productos: [],
        loading: false,
        error:
          error.response?.data?.message ||
          error.message ||
          "Error al obtener productos disponibles",
      });

      throw new Error(
        error.response?.data?.message ||
          error.message ||
          "Error al obtener productos disponibles"
      );
    }
  },

  // 🟢 Crear producto
  createProducto: async (formData) => {
    set({ createStatus: "pending" });

    try {
      const token = ls.getItem("token");

      const res = await api.post("/api/productos", formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });

      set((state) => ({
        productos: [...state.productos, res.data],
        createStatus: "resolved",
      }));

      return res.data;
    } catch (error) {
      set({
        createStatus: "rejected",
        error:
          error.response?.data?.message ||
          error.message ||
          "Error al crear producto",
      });

      throw new Error(
        error.response?.data?.message || error.message || "Error desconocido"
      );
    }
  },

  // 🟡 Actualizar producto
  updateProducto: async (id, formData) => {
    set({ updateStatus: "pending" });

    try {
      const token = ls.getItem("token");

      const res = await api.patch(`/api/productos/${id}`, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });

      set((state) => ({
        productos: state.productos.map((p) => (p.id === id ? res.data : p)),
        updateStatus: "resolved",
      }));

      return res.data;
    } catch (error) {
      set({
        updateStatus: "rejected",
        error:
          error.response?.data?.message ||
          error.message ||
          "Error al actualizar producto",
      });

      throw new Error(
        error.response?.data?.message || error.message || "Error desconocido"
      );
    }
  },

  // 🔴 Eliminar producto
  deleteProducto: async (id) => {
    set({ deleteStatus: "pending" });

    try {
      const token = ls.getItem("token");

      const res = await api.delete(`/api/productos/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      set((state) => ({
        productos: state.productos.filter((p) => p.id !== id),
        deleteStatus: "resolved",
      }));

      return res.data?.message || "Producto eliminado correctamente";
    } catch (error) {
      set({
        deleteStatus: "rejected",
        error:
          error.response?.data?.message ||
          error.message ||
          "Error al eliminar producto",
      });

      throw new Error(
        error.response?.data?.message || error.message || "Error desconocido"
      );
    }
  },

  // ⚙️ Cambiar estado disponible
  toggleDisponible: async (id, disponible) => {
    try {
      const token = ls.getItem("token");

      const res = await api.patch(
        `/api/productos/${id}/estado`,
        { disponible },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      set((state) => ({
        productos: state.productos.map((p) =>
          p.id === id ? { ...p, disponible } : p
        ),
      }));

      return res.data;
    } catch (error) {
      throw new Error(
        error.response?.data?.message ||
          error.message ||
          "Error al cambiar el estado del producto"
      );
    }
  },
  // 🧹 Limpiar error de búsqueda admin
  clearErrorAdminSearch: () => set({ errorAdminSearch: null }),

  // 🧼 Reset completo del estado de búsqueda admin
  resetAdminSearchState: () =>
    set({
      productos: [],
      producto: null,
      loadingAdminSearch: false,
      errorAdminSearch: null,
    }),
}));
