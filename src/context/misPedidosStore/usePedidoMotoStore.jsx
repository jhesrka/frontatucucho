import { create } from "zustand";
import apimotorizado from "../../services/apimotorizado";
import { socket } from "../../socket";

export const usePedidoMotoStore = create((set, get) => ({
  // =====================================================
  // 🧠 STATE
  // =====================================================
  pedidoAsignado: null,
  pedidoEnCurso: null,

  estadoTrabajo: null, // DISPONIBLE | NO_TRABAJANDO | ENTREGANDO | EN_EVALUACION
  quiereTrabajar: false,

  loadingAction: false,
  errorAction: null,
  infoMessage: null,

  evaluacionExpirada: false,
  tiempoRestante: null,
  countdownInterval: null,
  listening: false,

  // 📜 HISTORIAL & 💰 BILLETERA
  historial: [],
  billetera: {
    saldo: 0,
    transacciones: [],
  },

  // =====================================================
  // 🔄 INICIALIZAR MOTORIZADO DESDE LOCALSTORAGE
  // =====================================================
  initMotorizadoState: () => {
    const motorizado = JSON.parse(localStorage.getItem("usermotorizado"));

    if (!motorizado) return;

    set({
      quiereTrabajar: !!motorizado.quiereTrabajar,
      estadoTrabajo: motorizado.estadoTrabajo || null,
    });
  },

  // =====================================================
  // 🔵 SOCKET
  // =====================================================
  initSocketListeners: () => {
    if (get().listening) return;

    const motorizado = JSON.parse(localStorage.getItem("usermotorizado"));
    if (motorizado?.id) socket.emit("join_motorizado", motorizado.id);

    socket.on("pedido_para_ti", (data) => {
      set({
        pedidoAsignado: {
          pedidoId: data.pedidoId,
          total: data.total,
          negocioId: data.negocioId,
          expiresAt: data.expiresAt,
        },
        evaluacionExpirada: false,
      });

      get().iniciarCuentaRegresiva();
    });

    socket.on("pedido_actualizado", (data) => {
      const { pedidoAsignado, pedidoEnCurso } = get();

      if (pedidoAsignado?.pedidoId === data.pedidoId) {
        get().detenerCuentaRegresiva();
        set({
          pedidoAsignado: null,
          evaluacionExpirada: true,
        });
      }

      if (pedidoEnCurso?.id === data.pedidoId) {
        set({ pedidoEnCurso: { ...pedidoEnCurso, estado: data.estado } });
      }
    });

    set({ listening: true });
  },

  // =====================================================
  // ⏳ CUENTA REGRESIVA
  // =====================================================
  iniciarCuentaRegresiva: () => {
    if (get().countdownInterval) clearInterval(get().countdownInterval);

    const interval = setInterval(() => {
      const pedido = get().pedidoAsignado;
      if (!pedido) return;

      const diff = pedido.expiresAt - Date.now();
      set({ tiempoRestante: diff > 0 ? diff : 0 });

      if (diff <= 0) clearInterval(interval);
    }, 1000);

    set({ countdownInterval: interval });
  },

  detenerCuentaRegresiva: () => {
    if (get().countdownInterval) clearInterval(get().countdownInterval);
    set({ countdownInterval: null, tiempoRestante: null });
  },

  // =====================================================
  // 🔁 CAMBIAR DISPONIBILIDAD (SWITCH)
  // =====================================================
  cambiarDisponibilidad: async () => {
    const { quiereTrabajar } = get();
    const nuevoValor = !quiereTrabajar;

    set({
      quiereTrabajar: nuevoValor,
      loadingAction: true,
      errorAction: null,
      infoMessage: null,
    });

    try {
      const { data } = await apimotorizado.post(
        "/api/pedido-moto/disponibilidad",
        { quiereTrabajar: nuevoValor }
      );

      set({
        quiereTrabajar: data.quiereTrabajar,
        estadoTrabajo: data.estadoTrabajo,
        infoMessage: data.quiereTrabajar
          ? "Ahora estás disponible para recibir pedidos"
          : "Has dejado de recibir pedidos",
      });
    } catch (error) {
      set({
        quiereTrabajar: !nuevoValor,
        errorAction:
          error?.response?.data?.message ||
          "No se pudo cambiar la disponibilidad",
      });
    } finally {
      set({ loadingAction: false });
    }
  },

  // =====================================================
  // 🟩 ACEPTAR PEDIDO
  // =====================================================
  aceptarPedido: async (pedidoId) => {
    set({ loadingAction: true, errorAction: null });

    try {
      const { data } = await apimotorizado.post("/api/pedido-moto/aceptar", {
        pedidoId,
      });

      get().detenerCuentaRegresiva();

      set({
        pedidoAsignado: null,
        pedidoEnCurso: data,
        estadoTrabajo: "ENTREGANDO",
        evaluacionExpirada: false,
        tiempoRestante: null,
        infoMessage: null,
      });

      return data;
    } catch (error) {
      const msg =
        error?.response?.data?.message || "Error al aceptar el pedido";
      set({ errorAction: msg });
      throw new Error(msg);
    } finally {
      set({ loadingAction: false });
    }
  },

  // =====================================================
  // 🔴 RECHAZAR PEDIDO
  // =====================================================
  rechazarPedido: async (pedidoId) => {
    set({ loadingAction: true, errorAction: null });

    try {
      await apimotorizado.post("/api/pedido-moto/rechazar", { pedidoId });

      get().detenerCuentaRegresiva();

      set({
        pedidoAsignado: null,
        estadoTrabajo: "NO_TRABAJANDO",
        evaluacionExpirada: false,
        tiempoRestante: null,
        infoMessage: null,
      });
    } catch (error) {
      const msg =
        error?.response?.data?.message || "Error al rechazar el pedido";
      set({ errorAction: msg });
      throw new Error(msg);
    } finally {
      set({ loadingAction: false });
    }
  },

  // =====================================================
  // 🔄 PEDIDO PENDIENTE (NO ES ERROR SI NO HAY)
  // =====================================================
  cargarPedidoPendiente: async () => {
    try {
      const { data } = await apimotorizado.post(
        "/api/pedido-moto/pedido-pendiente"
      );

      if (!data) {
        set({ pedidoAsignado: null });
        return; // ✅ NORMAL
      }

      set({
        pedidoAsignado: {
          pedidoId: data.pedidoId,
          total: data.total,
          negocioId: data.negocioId,
          expiresAt: data.expiresAt,
        },
      });

      get().iniciarCuentaRegresiva();
    } catch {
      // ❌ aquí NO mostramos alerta
      // solo log silencioso
    }
  },
  cargarEstadoMotorizado: async () => {
    try {
      const { data } = await apimotorizado.get("/api/pedido-moto/estado");

      set({
        quiereTrabajar: data.quiereTrabajar,
        estadoTrabajo: data.estadoTrabajo,
      });
    } catch {
      // silencio, no bloquees la app
    }
  },

  // =====================================================
  // 🚚 MARCAR EN CAMINO
  // =====================================================
  marcarEnCamino: async (pedidoId) => {
    set({ loadingAction: true, errorAction: null });

    try {
      const { data } = await apimotorizado.post("/api/pedido-moto/en-camino", {
        pedidoId,
      });

      set({
        pedidoEnCurso: { ...get().pedidoEnCurso, estado: "EN_CAMINO" },
        infoMessage: "Pedido marcado en camino",
      });

      return data;
    } catch (error) {
      const msg =
        error?.response?.data?.message || "Error al marcar en camino";
      set({ errorAction: msg });
      throw new Error(msg);
    } finally {
      set({ loadingAction: false });
    }
  },

  // =====================================================
  // 🚫 CANCELAR PEDIDO
  // =====================================================
  cancelarPedido: async (pedidoId, motivo) => {
    set({ loadingAction: true, errorAction: null });

    try {
      const { data } = await apimotorizado.post("/api/pedido-moto/cancelar", {
        pedidoId,
        motivo,
      });

      set({
        pedidoEnCurso: null,
        estadoTrabajo: "DISPONIBLE",
        infoMessage: "Pedido cancelado correctamente",
      });

      return data;
    } catch (error) {
      const msg =
        error?.response?.data?.message || "Error al cancelar pedido";
      set({ errorAction: msg });
      throw new Error(msg);
    } finally {
      set({ loadingAction: false });
    }
  },

  // =====================================================
  // 🏁 ENTREGAR PEDIDO
  // =====================================================
  entregarPedido: async (pedidoId) => {
    set({ loadingAction: true, errorAction: null });

    try {
      const { data } = await apimotorizado.post("/api/pedido-moto/entregado", {
        pedidoId,
      });

      set({
        pedidoEnCurso: null,
        estadoTrabajo: "DISPONIBLE",
        infoMessage: "¡Pedido entregado exitosamente!",
      });

      return data;
    } catch (error) {
      const msg =
        error?.response?.data?.message || "Error al entregar pedido";
      set({ errorAction: msg });
      throw new Error(msg);
    } finally {
      set({ loadingAction: false });
    }
  },

  // =====================================================
  // 🚚 CARGAR PEDIDO ACTIVO
  // =====================================================
  cargarPedidoActivo: async () => {
    try {
      const { data } = await apimotorizado.post(
        "/api/pedido-moto/pedido-activo"
      );

      if (!data) {
        set({ pedidoEnCurso: null });
        return; // ✅ NORMAL - no hay pedido activo
      }

      set({
        pedidoEnCurso: data,
      });
    } catch {
      // ❌ aquí NO mostramos alerta
      // solo log silencioso
    }
  },

  // =====================================================
  // 📜 CARGAR HISTORIAL
  // =====================================================
  cargarHistorial: async ({ fechaInicio, fechaFin } = {}) => {
    set({ loadingAction: true, errorAction: null });
    try {
      const params = {};
      if (fechaInicio) params.fechaInicio = fechaInicio;
      if (fechaFin) params.fechaFin = fechaFin;

      const { data } = await apimotorizado.get("/api/pedido-moto/historial", {
        params,
      });

      set({ historial: data });
    } catch (error) {
      console.error(error);
      const msg = "Error al cargar historial";
      set({ errorAction: msg });
    } finally {
      set({ loadingAction: false });
    }
  },

  // =====================================================
  // 💰 CARGAR BILLETERA
  // =====================================================
  cargarBilletera: async () => {
    try {
      const { data } = await apimotorizado.get("/api/pedido-moto/billetera");
      set({ billetera: data });
    } catch (error) {
      console.error(error);
    }
  },

  guardarDatosBancarios: async (datos) => {
    set({ loadingAction: true });
    try {
      const { data } = await apimotorizado.put("/api/pedido-moto/billetera/banco", datos);
      get().cargarBilletera();
      return data;
    } catch (error) {
      throw error;
    } finally {
      set({ loadingAction: false });
    }
  },

  solicitarRetiro: async (monto) => {
    set({ loadingAction: true });
    try {
      const { data } = await apimotorizado.post("/api/pedido-moto/billetera/retiro", { monto });
      get().cargarBilletera();
      return data;
    } catch (error) {
      const msg = error?.response?.data?.message || "Error al solicitar retiro";
      throw new Error(msg);
    } finally {
      set({ loadingAction: false });
    }
  },

  // =====================================================
  // 🧹 HELPERS
  // =====================================================
  clearErrors: () => set({ errorAction: null }),
  clearInfoMessage: () => set({ infoMessage: null }),

  resetMotoStore: () => {
    const { countdownInterval } = get();
    if (countdownInterval) clearInterval(countdownInterval);

    set({
      pedidoAsignado: null,
      pedidoEnCurso: null,
      quiereTrabajar: false,
      estadoTrabajo: null,
      loadingAction: false,
      errorAction: null,
      listening: false,
      infoMessage: null,
      evaluacionExpirada: false,
      tiempoRestante: null,
      countdownInterval: null,
    });
  },
}));
