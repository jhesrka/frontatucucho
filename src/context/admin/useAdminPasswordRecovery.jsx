// src/store/admin/useAdminPasswordRecovery.js
import { create } from "zustand";
import apiadmin from "../../services/apiadmin";

export const useAdminPasswordRecovery = create((set) => ({
  // Estados para recuperación de contraseña
  forgotStatus: "idle",
  forgotError: null,

  resetStatus: "idle",
  resetError: null,

  /** Enviar email de recuperación */
  forgotPassword: async (email) => {
    set({ forgotStatus: "pending", forgotError: null });
    try {
      await apiadmin.post("/api/useradmin/forgot-password", { email });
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
      await apiadmin.post("/api/useradmin/reset-password", {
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

  // Resetear estados manualmente
  resetRecoveryState: () =>
    set({
      forgotStatus: "idle",
      forgotError: null,
      resetStatus: "idle",
      resetError: null,
    }),
}));
