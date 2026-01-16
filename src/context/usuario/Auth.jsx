import { create } from "zustand";
import { api, googleLogin } from "../../services";

const ls = window.localStorage;

export const useAuth = create((set, get) => ({
  user: JSON.parse(ls.getItem("user")) || null,
  token: ls.getItem("token") || null,
  isAuth: !!ls.getItem("token"),

  // Estados separados
  loginStatus: "idle",
  loginError: null,

  resetLoginState: () => {
    set({
      loginStatus: "idle",
      loginError: null,
    });
  },

  registerStatus: "idle",
  registerError: null,

  updateStatus: "idle",
  updateError: null,

  resetRegister: () => {
    set({
      registerStatus: "idle",
      registerError: null,
    });
  },

  //USUARIO
  registeruser: async ({
    name,
    surname,
    email,
    password,
    birthday,
    photoperfil,
    whatsapp,
  }) => {
    set({ registerStatus: "pending" });

    try {
      const formData = new FormData();
      formData.append("name", name);
      formData.append("surname", surname);
      formData.append("email", email);
      formData.append("password", password);
      formData.append("birthday", birthday);
      formData.append("whatsapp", whatsapp);
      if (photoperfil) {
        formData.append("photoperfil", photoperfil);
      }

      await api.post("/api/user/register", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      set({ registerStatus: "resolved", registerError: null });
    } catch (error) {
      set({
        registerStatus: "rejected",
        registerError: error.response?.data?.message || error.message,
      });
    }
  },
  login: async ({ email, password, force }) => {
    set({ loginStatus: "pending" });

    try {
      const res = await api.post("/api/user/login", { email, password, force });
      const { user, token } = res.data;

      ls.setItem("token", token);
      ls.setItem("user", JSON.stringify(user));

      set({
        user,
        token,
        isAuth: true,
        loginStatus: "resolved",
        loginError: null,
      });
    } catch (error) {
      const status = error.response?.status;
      set({
        loginStatus: "rejected",
        loginError: { message: error.response?.data?.message || error.message, status },
      });
      // Re-throw so component can handle specific codes like 409
      throw error;
    }
  },
  loginWithGoogle: async (tokenGoogle, force = false) => {
    set({ loginStatus: "pending" });

    try {
      // Nota: googleLogin service debe soportar 'force' o usar api.post directo aqui
      const res = await api.post("/api/user/google-login", { token: tokenGoogle, force });
      // const res = await googleLogin(tokenGoogle); 
      const { user, token } = res.data;

      ls.setItem("token", token);
      ls.setItem("user", JSON.stringify(user));

      set({
        user,
        token,
        isAuth: true,
        loginStatus: "resolved",
        loginError: null,
      });
    } catch (error) {
      const status = error.response?.status;
      console.log(error);
      set({
        loginStatus: "rejected",
        loginError: { message: error.response?.data?.message || error.message, status },
      });
      throw error;
    }
  },

  logout: async () => {
    try {
      await api.post("/api/user/logout");
    } catch (error) {
      console.error("Error al cerrar sesión en el servidor:", error);
    } finally {
      ls.removeItem("token");
      ls.removeItem("user");

      set({
        user: null,
        token: null,
        isAuth: false,
        loginStatus: "idle",
        loginError: null,
        registerStatus: "idle",
        registerError: null,
      });
    }
  },
  updateUser: async (userId, userData) => {
    set({ updateStatus: "pending", updateError: null });

    try {
      const token = get().token;
      if (!token) throw new Error("No autorizado");

      const res = await api.patch(`/api/user/${userId}`, userData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });

      const updatedUser = res.data;

      // Actualiza Zustand y localStorage
      ls.setItem("user", JSON.stringify(updatedUser));
      set({
        user: updatedUser,
        updateStatus: "resolved",
        updateError: null,
      });

      return updatedUser;
    } catch (error) {
      const message =
        error.response?.data?.message || error.message || "Error al actualizar";
      set({ updateStatus: "rejected", updateError: message });
      console.log(error);

      throw new Error(message); // Para que lo capture el componente
    }
  },

  updateUserProfile: async (updatedData) => {
    const token = ls.getItem("token");
    if (!token) return;

    set({ loginStatus: "pending" });

    try {
      const formData = new FormData();
      Object.entries(updatedData).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          formData.append(key, value);
        }
      });

      const res = await api.patch(`/api/user/${id}`, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });

      const updatedUser = res.data;

      ls.setItem("user", JSON.stringify(updatedUser));

      set({
        user: updatedUser,
        loginStatus: "resolved",
        loginError: null,
      });
    } catch (error) {
      set({
        loginStatus: "rejected",
        loginError: error.response?.data?.message || error.message,
      });
    }
  },

  fetchUserProfile: async () => {
    const token = ls.getItem("token");
    if (!token) return;

    set({ loginStatus: "pending" });

    try {
      const res = await api.get("/api/user/full-profile", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const user = res.data;
      ls.setItem("user", JSON.stringify(user));

      set({
        user,
        loginStatus: "resolved",
        loginError: null,
      });
    } catch (error) {
      set({
        loginStatus: "rejected",
        loginError: error.response?.data?.message || error.message,
      });
    }
  },

  fetchCurrentUser: async () => {
    const token = ls.getItem("token");
    if (!token) return;

    set({ loginStatus: "pending" });

    try {
      const res = await api.get("/api/user/me", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const user = res.data;
      ls.setItem("user", JSON.stringify(user));

      set({
        user,
        loginStatus: "resolved",
        loginError: null,
      });
    } catch (error) {
      set({
        loginStatus: "rejected",
        loginError: error.response?.data?.message || error.message,
      });
    }
  },
}));
