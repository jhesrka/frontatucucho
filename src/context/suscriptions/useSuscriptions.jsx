// useSubscriptions.js
import { create } from "zustand";
import { api } from "../../services";

export const useSubscriptions = create((set, get) => ({
  // Estado
  subscriptionStatus: "NO_SUBSCRIPTION",
  currentSubscription: null,         // ← NEW
  freePostsRemaining: 0,             // ← NEW

  // Cargas
  loadingGetStatus: false,
  loadingActivate: false,

  // Errores
  errorGetStatus: null,
  errorActivate: null,

  // Obtener estado + detalles actuales
  getSubscriptionStatus: async () => {
    set({ loadingGetStatus: true, errorGetStatus: null });
    try {
      const res = await api.get("/api/subscriptions/status");
      set({
        subscriptionStatus: res.data.subscriptionStatus || "NO_SUBSCRIPTION",
        currentSubscription: res.data.currentSubscription || null,
        freePostsRemaining:
          typeof res.data.freePostsRemaining === "number"
            ? res.data.freePostsRemaining
            : 0,
      });
    } catch (error) {
      const msg =
        error?.response?.data?.message ||
        error.message ||
        "Error al obtener estado de suscripción";
      set({ errorGetStatus: msg });
    } finally {
      set({ loadingGetStatus: false });
    }
  },

  // Activar o renovar BASIC
  activateOrRenewSubscription: async () => {
    set({ loadingActivate: true, errorActivate: null });
    try {
      const res = await api.post("/api/subscriptions/activate-or-renew", {
        plan: "basic",
      });

      const sub = res.data.subscription;

      set({
        subscriptionStatus: sub?.status || "NO_SUBSCRIPTION",
        currentSubscription: sub || null, // ← guardamos fechas al toque
      });

      return sub;
    } catch (error) {
      const msg =
        error?.response?.data?.message ||
        error.message ||
        "Error al activar o renovar suscripción";
      set({ errorActivate: msg });
      throw error;
    } finally {
      set({ loadingActivate: false });
    }
  },

  // Limpiezas
  clearErrorGetStatus: () => set({ errorGetStatus: null }),
  clearErrorActivate: () => set({ errorActivate: null }),

  // Reset
  reset: () =>
    set({
      subscriptionStatus: "NO_SUBSCRIPTION",
      currentSubscription: null,
      freePostsRemaining: 0,
      loadingGetStatus: false,
      loadingActivate: false,
      errorGetStatus: null,
      errorActivate: null,
    }),
}));

export default useSubscriptions;
