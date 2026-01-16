import { create } from "zustand";
import { apimotorizado } from "../../services";

export const useMotorizadoPasswordRecovery = create((set) => ({
  forgotStatus: "idle",
  forgotError: null,
  recoveryLink: null, // aquí guardamos el link
  recoveryWhatsapp: null,

  resetStatus: "idle",
  resetError: null,

  forgotPassword: async (cedula) => {
    set({ forgotStatus: "pending", forgotError: null, recoveryLink: null });
    try {
      const res = await apimotorizado.post("/api/motorizados/forgot-password", {
        cedula: cedula, // ✅ este nombre debe coincidir exactamente con lo que espera el backend
      });

      set({
        forgotStatus: "resolved",
        recoveryLink: res.data.recoveryLink || null,
        recoveryWhatsapp: res.data.whatsapp,
      });
    } catch (error) {
      set({
        forgotStatus: "rejected",
        forgotError:
          error.response?.data?.message ||
          "Error enviando enlace de recuperación",
      });
    }
  },

  resetPassword: async ({ token, newPassword }) => {
    set({ resetStatus: "pending", resetError: null });
    try {
      await apimotorizado.post("/api/motorizados/reset-password", {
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
      recoveryLink: null,
      resetStatus: "idle",
      resetError: null,
    }),
}));
