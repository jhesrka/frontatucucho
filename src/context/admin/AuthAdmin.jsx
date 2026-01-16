import { create } from "zustand";
import { apiadmin } from "../../services";


const ls = window.localStorage;

export const useAuthAdmin = create((set) => ({
  // Estados de autenticación
  useradmin: JSON.parse(ls.getItem("useradmin")) || null,
  tokenadmin: ls.getItem("tokenadmin") || null,
  isAuthAdmin: !!ls.getItem("tokenadmin"),

  // Estados para login
  loginLoading: false,
  loginError: null,

  // Estados para registro
  registerLoading: false,
  registerError: null,

  /** Iniciar sesión */
  loginAdmin: async ({ username, password }) => {
    set({ loginLoading: true, loginError: null });
    try {
      const res = await apiadmin.post("/api/useradmin/loginadmin", {
        username,
        password,
      });
      const { useradmin, tokenadmin } = res.data;

      ls.setItem("tokenadmin", tokenadmin);
      ls.setItem("useradmin", JSON.stringify(useradmin));

      set({
        useradmin,
        tokenadmin,
        isAuthAdmin: true,
        loginLoading: false,
      });
    } catch (error) {
      set({
        loginError: error.response?.data?.message || error.message,
        loginLoading: false,
      });
      throw error;
    }
  },

  /** Cerrar sesión */
  logoutAdmin: () => {
    ls.removeItem("tokenadmin");
    ls.removeItem("useradmin");

    set({
      useradmin: null,
      tokenadmin: null,
      isAuthAdmin: false,
      loginError: null,
      registerError: null,
    });
  },

  /** Registrar nuevo admin */
  registeruseradmin: async ({
    username,
    name,
    surname,
    email,
    password,
    whatsapp,
    rol,
  }) => {
    set({ registerLoading: true, registerError: null });
    try {
      const formData = new FormData();
      formData.append("username", username);
      formData.append("name", name);
      formData.append("surname", surname);
      formData.append("email", email);
      formData.append("password", password);
      formData.append("whatsapp", whatsapp);
      formData.append("rol", rol);

      await apiadmin.post("/api/useradmin/register", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      set({ registerLoading: false });
    } catch (error) {
      set({
        registerError: error.response?.data?.message || error.message,
        registerLoading: false,
      });
      throw error;
    }
  },

  /** Limpiar errores */
  clearLoginError: () => set({ loginError: null }),
  clearRegisterError: () => set({ registerError: null }),

  /** Resetear estados */
  resetRegisterAdmin: () => {
    set({
      loginLoading: false,
      loginError: null,
      registerLoading: false,
      registerError: null,
    });
  },
}));