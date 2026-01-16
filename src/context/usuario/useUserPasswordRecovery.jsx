import { create } from "zustand";
import { api } from "../../services";



export const useUserPasswordRecovery = create((set) => ({
  forgotStatus: "idle",
  forgotError: null,

  resetStatus: "idle",
  resetError: null,

  /** Enviar email de recuperación */
  forgotPassword: async (email) => {
    set({ forgotStatus: "pending", forgotError: null });
    try {
      await api.post("/api/user/forgot-password", { email });
      set({ forgotStatus: "resolved" });
    } catch (error) {
      set({
        forgotStatus: "rejected",
        forgotError: error.response?.data?.message || "Error enviando correo",
      });
    }
  },

  /** Restablecer contraseña con token y nueva clave */
  resetPassword: async ({ token, newPassword }) => {
    set({ resetStatus: "pending", resetError: null });
    try {
      await api.post("/api/user/reset-password", {
        token,
        newPassword,
      });
      set({ resetStatus: "resolved" });
    } catch (error) {
      set({
        resetStatus: "rejected",
        resetError:
          error.response?.data?.message || "Error restableciendo contraseña",
      });
    }
  },

  resetRecoveryState: () =>
    set({
      forgotStatus: "idle",
      forgotError: null,
      resetStatus: "idle",
      resetError: null,
    }),
}));
