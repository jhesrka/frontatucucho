import { create } from "zustand";
import { api } from "../../services";

export const usePedidoStore = create((set, get) => ({
  // 📦 Estado
  pedidos: [],
  pedidoCreado: null,
  envioCalculado: null, // 🆕 Resultado del cálculo de envío
  pagination: {
    total: 0,
    totalPages: 1,
    page: 1,
  },

  // 🔄 Loading
  loadingCreate: false,
  loadingGet: false,
  loadingDelete: false,
  loadingEnvio: false, // 🆕 Loading específico para el cálculo de envío

  // ❌ Errores
  errorCreate: null,
  errorGet: null,
  errorDelete: null,
  errorEnvio: null, // 🆕 Error específico para el cálculo de envío

  // 🚚 Calcular costo de envío (antes de crear pedido)
  calcularEnvio: async (negocioId, lat, lng) => {
    set({ loadingEnvio: true, errorEnvio: null });
    try {
      const { data } = await api.post("/api/pedidos-usuario/calcular-envio", {
        negocioId,
        lat,
        lng,
      });

      // data = { distanciaKm, costoEnvio }
      set({ envioCalculado: data });
      return data;
    } catch (error) {
      const msg =
        error?.response?.data?.message ||
        error.message ||
        "Error al calcular el envío";
      set({ errorEnvio: msg });
      throw new Error(msg);
    } finally {
      set({ loadingEnvio: false });
    }
  },

  // ➕ Crear pedido (cliente)
  crearPedido: async (dto) => {
    set({ loadingCreate: true, errorCreate: null });
    try {
      const { data } = await api.post("/api/pedidos-usuario", dto);
      const { pedidos } = get();
      set({ pedidoCreado: data, pedidos: [{ ...data }, ...pedidos] });
      return data;
    } catch (error) {
      const msg =
        error?.response?.data?.message ||
        error.message ||
        "Error al crear el pedido";
      set({ errorCreate: msg });
      throw new Error(msg);
    } finally {
      set({ loadingCreate: false });
    }
  },

  // 📤 Subir comprobante
  subirComprobante: async (file) => {
    try {
      const formData = new FormData();
      formData.append("comprobante", file);

      const { data } = await api.post("/api/pedidos-usuario/upload-comprobante", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return data.url; // Asumiendo que devuelve { url: "..." }
    } catch (error) {
      const msg = error?.response?.data?.message || error.message || "Error al subir comprobante";
      throw new Error(msg);
    }
  },

  // 📥 Obtener pedidos del cliente
  getPedidosByCliente: async (clienteId, page = 1, limit = 8) => {
    set({ loadingGet: true, errorGet: null });
    try {
      const { data } = await api.get(
        `/api/pedidos-usuario/cliente/${clienteId}?page=${page}&limit=${limit}`
      );
      set({
        pedidos: data.pedidos || [],
        pagination: {
          total: data.total,
          totalPages: data.totalPages,
          page: data.page,
        },
      });
      return data;
    } catch (error) {
      const msg =
        error?.response?.data?.message ||
        error.message ||
        "Error al obtener tus pedidos";
      set({ errorGet: msg });
      return [];
    } finally {
      set({ loadingGet: false });
    }
  },

  // 🗑️ Eliminar pedido del cliente
  eliminarPedido: async (clienteId, pedidoId) => {
    set({ loadingDelete: true, errorDelete: null });
    try {
      const { data } = await api.delete(
        `/api/pedidos-usuario/cliente/${clienteId}/${pedidoId}`
      );
      const pedidosActualizados = get().pedidos.filter(
        (p) => p.id !== pedidoId
      );
      set({ pedidos: pedidosActualizados });
      return data;
    } catch (error) {
      const msg =
        error?.response?.data?.message ||
        error.message ||
        "Error al eliminar el pedido";
      set({ errorDelete: msg });
      throw new Error(msg);
    } finally {
      set({ loadingDelete: false });
    }
  },

  // 🧹 Limpieza
  clearPedidoCreado: () => set({ pedidoCreado: null }),
  clearErrorsPedido: () =>
    set({
      errorCreate: null,
      errorGet: null,
      errorDelete: null,
      errorEnvio: null,
    }),

  // 🔁 Reset store
  resetPedidoState: () =>
    set({
      pedidos: [],
      pedidoCreado: null,
      envioCalculado: null,
      loadingCreate: false,
      loadingGet: false,
      loadingDelete: false,
      loadingEnvio: false,
      errorCreate: null,
      errorGet: null,
      errorDelete: null,
      errorEnvio: null,
      pagination: { total: 0, totalPages: 1, page: 1 },
    }),
}));
