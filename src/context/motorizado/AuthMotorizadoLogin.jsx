import { create } from "zustand";
import { apiadmin, apimotorizado } from "../../services";
import { socket } from "../../socket";

const ls = window.localStorage;

export const useAuthMotorizadoLogin = create((set, get) => ({
  // Estado inicial
  usermotorizado: JSON.parse(ls.getItem("usermotorizado")) || null,
  tokenmotorizado: ls.getItem("tokenmotorizado") || null,
  isAuthMotorizado: !!ls.getItem("tokenmotorizado"),
  motorizadoFull: null,

  loginMotorizadoStatus: "idle",
  loginMotorizadoError: null,

  logoutMotorizadoStatus: "idle",
  logoutMotorizadoError: null,

  updateMotorizadoStatus: "idle",
  updateMotorizadoError: null,

  cambiarPasswordStatus: "idle",
  cambiarPasswordError: null,

  perfilMotorizadoStatus: "idle",
  perfilMotorizadoError: null,

  motorizadoFullStatus: "idle",
  motorizadoFullError: null,

  // ✅ Login
  loginMotorizado: async ({ cedula, password }) => {
    set({ loginMotorizadoStatus: "pending", loginMotorizadoError: null });

    try {
      const res = await apimotorizado.post("/api/motorizados/login", {
        cedula,
        password,
      });

      const { tokenmotorizado, usermotorizado } = res.data;

      ls.setItem("tokenmotorizado", tokenmotorizado);
      ls.setItem("usermotorizado", JSON.stringify(usermotorizado));

      set({
        usermotorizado,
        tokenmotorizado,
        isAuthMotorizado: true,
        loginMotorizadoStatus: "resolved",
        loginMotorizadoError: null,
      });
      // 🔥 IMPORTANTE: REGISTRAR LA SALA DEL MOTORIZADO
      socket.emit("join_motorizado", usermotorizado.id);
    } catch (error) {
      set({
        loginMotorizadoStatus: "rejected",
        loginMotorizadoError: error.response?.data?.message || error.message,
      });
    }
  },

  logoutMotorizado: async () => {
    const token = ls.getItem("tokenmotorizado");

    set({
      logoutMotorizadoStatus: "pending",
      logoutMotorizadoError: null,
    });

    try {
      if (!token) {
        throw new Error("Token no encontrado");
      }

      // ⏳ PREGUNTAR AL BACKEND (FUENTE DE VERDAD)
      const res = await apimotorizado.post(
        "/api/motorizados/logout",
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      // 🔥 SI LLEGA AQUÍ → EL BACKEND PERMITIÓ LOGOUT
      // 👉 RECIÉN AQUÍ SE LIMPIA TODO

      socket.emit("leave_motorizado");
      socket.disconnect();

      ls.removeItem("tokenmotorizado");
      ls.removeItem("usermotorizado");

      set({
        usermotorizado: null,
        tokenmotorizado: null,
        isAuthMotorizado: false,

        loginMotorizadoStatus: "idle",
        updateMotorizadoStatus: "idle",
        cambiarPasswordStatus: "idle",
        perfilMotorizadoStatus: "idle",

        logoutMotorizadoStatus: "resolved",
      });
    } catch (error) {
      const status = error.response?.status;

      // 🔥 SI ES 401 → TOKEN MUERTO → LOGOUT FORZADO
      if (status === 401) {
        get().logoutMotorizadoExpired();
        return;
      }

      // ❌ OTROS ERRORES SÍ SE MUESTRAN
      set({
        logoutMotorizadoStatus: "rejected",
        logoutMotorizadoError:
          error.response?.data?.message ||
          error.message ||
          "No se pudo cerrar sesión",
      });
    }
  },

  logoutMotorizadoExpired: () => {
    socket.emit("leave_motorizado");
    socket.disconnect();

    localStorage.removeItem("tokenmotorizado");
    localStorage.removeItem("usermotorizado");

    set({
      usermotorizado: null,
      tokenmotorizado: null,
      isAuthMotorizado: false,

      logoutMotorizadoStatus: "idle",
      logoutMotorizadoError: null,

      loginMotorizadoStatus: "idle",
      updateMotorizadoStatus: "idle",
      cambiarPasswordStatus: "idle",
      perfilMotorizadoStatus: "idle",
    });
  },

  fetchMotorizadoFull: async () => {
    set({
      motorizadoFullStatus: "pending",
      motorizadoFullError: null,
    });

    try {
      const res = await apimotorizado.get("/api/motorizados/me", {
        headers: {
          Authorization: `Bearer ${ls.getItem("tokenmotorizado")}`,
        },
      });

      set({
        motorizadoFull: res.data,
        motorizadoFullStatus: "resolved",
      });
    } catch (error) {
      set({
        motorizadoFullStatus: "rejected",
        motorizadoFullError: error.response?.data?.message || error.message,
      });
    }
  },

  // ✅ Registro (crear motorizado)
  registerMotorizado: async ({ name, surname, cedula, password, whatsapp }) => {
    set({ registerMotorizadoStatus: "pending" });

    try {
      const formData = new FormData();
      formData.append("name", name);
      formData.append("surname", surname);
      formData.append("cedula", cedula);
      formData.append("password", password);
      formData.append("whatsapp", whatsapp);

      await apiadmin.post("/api/motorizados", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      set({
        registerMotorizadoStatus: "resolved",
        registerMotorizadoError: null,
      });
    } catch (error) {
      set({
        registerMotorizadoStatus: "rejected",
        registerMotorizadoError: error.response?.data?.message || error.message,
      });
    }
  },

  // ✅ Editar perfil
  updateMotorizado: async (id, data) => {
    set({ updateMotorizadoStatus: "pending", updateMotorizadoError: null });

    try {
      const res = await apimotorizado.patch(`/api/usermotorizado/${id}`, data, {
        headers: {
          Authorization: `Bearer ${ls.getItem("tokenmotorizado")}`,
        },
      });

      const motorizado = res.data;
      ls.setItem("motorizado", JSON.stringify(motorizado));

      set({
        motorizado,
        updateMotorizadoStatus: "resolved",
        updateMotorizadoError: null,
      });
    } catch (error) {
      set({
        updateMotorizadoStatus: "rejected",
        updateMotorizadoError: error.response?.data?.message || error.message,
      });
    }
  },

  // ✅ Cambiar contraseña
  cambiarPassword: async (id, nuevaPassword) => {
    set({ cambiarPasswordStatus: "pending", cambiarPasswordError: null });

    try {
      await apimotorizado.patch(`/api/usermotorizado/${id}/cambiar-password`, {
        nuevaPassword,
      });

      set({ cambiarPasswordStatus: "resolved" });
    } catch (error) {
      set({
        cambiarPasswordStatus: "rejected",
        cambiarPasswordError: error.response?.data?.message || error.message,
      });
    }
  },

  // ✅ Obtener perfil motorizado desde backend
  fetchPerfilMotorizado: async (id) => {
    set({ perfilMotorizadoStatus: "pending", perfilMotorizadoError: null });

    try {
      const res = await apimotorizado.get(`/api/usermotorizado/${id}`, {
        headers: {
          Authorization: `Bearer ${ls.getItem("tokenmotorizado")}`,
        },
      });

      set({ motorizado: res.data, perfilMotorizadoStatus: "resolved" });
    } catch (error) {
      set({
        perfilMotorizadoStatus: "rejected",
        perfilMotorizadoError: error.response?.data?.message || error.message,
      });
    }
  },
}));
