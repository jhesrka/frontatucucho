import { create } from "zustand";
import { apiadmin, apimotorizado } from "../../services";

const ls = window.localStorage;

export const useAuthMotorizado = create((set) => ({
  // Estado inicial
  useradmin: JSON.parse(ls.getItem("useradmin")) || null,
  tokenadmin: ls.getItem("tokenadmin") || null,
  isAuthAdmin: !!ls.getItem("tokenadmin"),

  loginMotorizadoStatus: "idle",
  loginMotorizadoError: null,

  registerMotorizadoStatus: "idle",
  registerMotorizadoError: null,

  updateMotorizadoStatus: "idle",
  updateMotorizadoError: null,

  cambiarPasswordStatus: "idle",
  cambiarPasswordError: null,

  perfilMotorizadoStatus: "idle",
  perfilMotorizadoError: null,

  resetRegisterMotorizado: () => {
    set({
      registerMotorizadoStatus: "idle",
      registerMotorizadoError: null,
    });
  },

  // ✅ Login
  loginMotorizado: async ({ cedula, password }) => {
    set({ loginMotorizadoStatus: "pending", loginMotorizadoError: null });

    try {
      const res = await apimotorizado.post("/api/motorizados/login", {
        cedula,
        password,
      });

      const { token, motorizado } = res.data;

      ls.setItem("tokenmotorizado", token);
      ls.setItem("usermotorizado", JSON.stringify(motorizado));



      set({
        motorizado,
        tokenmotorizado: token,
        isAuthMotorizado: true,
        loginMotorizadoStatus: "resolved",
        loginMotorizadoError: null,
      });
    } catch (error) {
      set({
        loginMotorizadoStatus: "rejected",
        loginMotorizadoError:
          error.response?.data?.message || error.message || "Error desconocido",
      });
    }
  },

  // ✅ Logout (Local Only)
  logoutMotorizado: () => {
    ls.removeItem("tokenmotorizado");
    ls.removeItem("usermotorizado");
    ls.removeItem("motorizado"); // Limpieza legacy
    set({
      motorizado: null,
      tokenmotorizado: null,
      isAuthMotorizado: false,
    });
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
