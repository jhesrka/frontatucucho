import { create } from "zustand";
import api from "../services/api";
import { apiadmin } from "../services";

export const useWalletStore = create((set) => ({
  wallet: null,
  walletTotal: null,
  walletCountPositive: null,
  walletCountZero:null,
  rechargeRequests: [],
  currentPageRecharge: 1,
  totalPagesRecharge: 1,
  totalRechargeRequests: 0,

  loadingWallet: false,
  loadingRecharge: false,
  loadingRegisterRecharge: false,

  errorWallet: null,
  errorRechargeRequests: null,
  errorRegisterRecharge: null,
  // Estados para funciones admin
  loadingSubtractBalance: false,
  errorSubtractBalance: null,

  loadingTotalBalance: false,
  errorTotalBalance: null,

  loadingZeroCount: false,
  errorZeroCount: null,

  loadingPositiveCount: false,
  errorPositiveCount: null,

  loadingBlockWallet: false,
  errorBlockWallet: null,

  loadingActivateWallet: false,
  errorActivateWallet: null,

  // 🪙 Obtener el saldo de un usuario
  getWalletByUserId: async (userId) => {
    set({ loadingWallet: true, errorWallet: null });
    try {
      const res = await api.get(`/api/wallet/${userId}`);
      set({ wallet: res.data });
    } catch (error) {
      const msg =
        error?.response?.data?.message ||
        error.message ||
        "Error al obtener la wallet";
      set({ errorWallet: msg });
    } finally {
      set({ loadingWallet: false });
    }
  },

  // 💸 Registrar una solicitud de recarga
  registerRecharge: async (formData) => {
    set({ loadingRegisterRecharge: true, errorRegisterRecharge: null });
    try {
      const res = await api.post("/api/recharge", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      return res.data;
    } catch (error) {
      const msg =
        error?.response?.data?.message ||
        error.message ||
        "Error al registrar recarga";
      set({ errorRegisterRecharge: msg });
      throw new Error(msg);
    } finally {
      set({ loadingRegisterRecharge: false });
    }
  },

  // 📄 Obtener historial completo
  fetchRechargeRequests: async (userId = null, page = 1) => {
    set({ loadingRecharge: true, errorRechargeRequests: null });
    try {
      const url = userId
        ? `/api/recharge/user/${userId}?page=${page}`
        : `/api/recharge?page=${page}`;
      const res = await api.get(url);
      set({
        rechargeRequests: res.data.data,
        currentPageRecharge: res.data.currentPage,
        totalPagesRecharge: res.data.totalPages,
        totalRechargeRequests: res.data.total,
      });
    } catch (error) {
      const msg =
        error?.response?.data?.message ||
        error.message ||
        "Error al obtener recargas";
      set({
        errorRechargeRequests: msg,
        rechargeRequests: [],
        currentPageRecharge: 1,
        totalPagesRecharge: 1,
        totalRechargeRequests: 0,
      });
    } finally {
      set({ loadingRecharge: false });
    }
  },

  // ✅ Filtro por estado (ahora con soporte de paginación y userId opcional)
  filterByStatus: async (status, userId = null, page = 1, itemsPerPage = 3) => {
    set({ loadingRecharge: true, errorRechargeRequests: null });

    try {
      const params = {
        page,
        itemsPerPage,
        ...(userId && { userId }), // Solo añade userId si existe
      };

      const res = await api.get(`/api/recharge/filter/status/${status}`, {
        params,
      });

      const { data, pagination } = res.data;

      set({
        rechargeRequests: data,
        currentPageRecharge: pagination?.currentPage || page,
        totalPagesRecharge: pagination?.totalPages || 1,
        totalRechargeRequests: pagination?.total || 0,
      });

      return data;
    } catch (error) {
      const msg =
        error?.response?.data?.message ||
        "Error al filtrar recargas por estado";

      set({
        errorRechargeRequests: msg,
        rechargeRequests: [],
        currentPageRecharge: 1,
        totalPagesRecharge: 1,
        totalRechargeRequests: 0,
      });

      throw new Error(msg);
    } finally {
      set({ loadingRecharge: false });
    }
  },
  // 📅 Filtro por fechas para usuario logueado (con paginación)
  filterByDateRange: async (
    userId,
    startDate,
    endDate,
    page = 1,
    itemsPerPage = 9
  ) => {
    set({ loadingRecharge: true, errorRechargeRequests: null });

    try {
      const res = await api.get(
        `/api/recharge/user/${userId}/filter/date-range`,
        {
          params: {
            startDate: new Date(startDate).toISOString(),
            endDate: new Date(endDate).toISOString(),
            page,
            itemsPerPage,
          },
        }
      );

      const { data, pagination } = res.data;

      set({
        rechargeRequests: data,
        currentPageRecharge: pagination.currentPage || page,
        totalPagesRecharge: pagination.totalPages || 1,
        totalRechargeRequests: pagination.total || 0,
      });

      return data;
    } catch (error) {
      const msg =
        error?.response?.data?.message || "Error al filtrar recargas por fecha";

      set({
        errorRechargeRequests: msg,
        rechargeRequests: [],
        currentPageRecharge: 1,
        totalPagesRecharge: 1,
        totalRechargeRequests: 0,
      });

      throw new Error(msg);
    } finally {
      set({ loadingRecharge: false });
    }
  },
  // ADMIN - Restar saldo
  subtractBalance: async (userId, amount) => {
    set({ loadingSubtractBalance: true, errorSubtractBalance: null });
    try {
      const res = await apiadmin.patch(
        `/api/wallet/admin/${userId}/subtract`,
        JSON.stringify({ amount: Number(amount) }),
        {
          headers: {
            "Content-Type": "application/json",
          },
        }
      );
      return res.data;
    } catch (error) {
      const msg =
        error?.response?.data?.message ||
        error?.message ||
        "Error al restar saldo de la wallet";
      set({ errorSubtractBalance: msg });
      throw new Error(msg);
    } finally {
      set({ loadingSubtractBalance: false });
    }
  },

  // ADMIN - Total de todas las billeteras
  getTotalBalance: async () => {
    set({ loadingTotalBalance: true, errorTotalBalance: null });
    try {
      const res = await apiadmin.get(`/api/wallet/admin/total-balance`);
      set({ walletTotal: res.data }); // aquí guardas la data que viene del backend
    } catch (error) {
      const msg =
        error?.response?.data?.message || "Error al obtener total de wallets";
      set({ errorTotalBalance: msg });
    } finally {
      set({ loadingTotalBalance: false });
    }
  },

  // ADMIN - Wallets en cero
  getCountZeroBalance: async () => {
    set({ loadingZeroCount: true, errorZeroCount: null });
    try {
      const res = await apiadmin.get(`/api/wallet/admin/count/zero`);
      
      set({ walletCountZero: res.data });
    } catch (error) {
      const msg =
        error?.response?.data?.message || "Error al contar wallets en cero";
      set({ errorZeroCount: msg });
      throw new Error(msg);
    } finally {
      set({ loadingZeroCount: false });
    }
  },

  // ADMIN - Wallets con saldo positivo
  getCountPositiveBalance: async () => {
    set({ loadingPositiveCount: true, errorPositiveCount: null });
    try {
      const res = await apiadmin.get(`/api/wallet/admin/count/positive`);
      set({ walletCountPositive: res.data });
    } catch (error) {
      const msg =
        error?.response?.data?.message ||
        "Error al contar wallets con saldo positivo";
      set({ errorPositiveCount: msg });
      throw new Error(msg);
    } finally {
      set({ loadingPositiveCount: false });
    }
  },

  // ADMIN - Bloquear wallet
  blockWallet: async (userId) => {
    set({ loadingBlockWallet: true, errorBlockWallet: null });
    try {
      const res = await apiadmin.patch(`/api/wallet/admin/${userId}/block`);
      return res.data;
    } catch (error) {
      const msg = error?.response?.data?.message || "Error al bloquear wallet";
      set({ errorBlockWallet: msg });
      throw new Error(msg);
    } finally {
      set({ loadingBlockWallet: false });
    }
  },

  // ADMIN - Activar wallet
  activateWallet: async (userId) => {
    set({ loadingActivateWallet: true, errorActivateWallet: null });
    try {
      const res = await apiadmin.patch(`/api/wallet/admin/${userId}/activate`);
      return res.data;
    } catch (error) {
      const msg =
        error?.response?.data?.message ||
        error?.message ||
        "Error al activar wallet";
      set({ errorActivateWallet: msg });
      throw new Error(msg);
    } finally {
      set({ loadingActivateWallet: false });
    }
  },

  // ↩ Reset de página (útil antes de filtros)
  resetRechargePage: () => set({ currentPageRecharge: 1 }),

  // 🧹 Limpiar errores individuales
  clearErrorWallet: () => set({ errorWallet: null }),
  clearErrorRechargeRequests: () => set({ errorRechargeRequests: null }),
  clearErrorRegisterRecharge: () => set({ errorRegisterRecharge: null }),
  clearErrorSubtractBalance: () => set({ errorSubtractBalance: null }),
  clearErrorTotalBalance: () => set({ errorTotalBalance: null }),
  clearErrorZeroCount: () => set({ errorZeroCount: null }),
  clearErrorPositiveCount: () => set({ errorPositiveCount: null }),
  clearErrorBlockWallet: () => set({ errorBlockWallet: null }),
  clearErrorActivateWallet: () => set({ errorActivateWallet: null }),

  // 🔄 Reset completo de estado
  resetWalletState: () =>
    set({
      wallet: null,
      rechargeRequests: [],
      loadingWallet: false,
      loadingRecharge: false,
      loadingRegisterRecharge: false,
      errorWallet: null,
      errorRechargeRequests: null,
      errorRegisterRecharge: null,
      loadingSubtractBalance: false,
      errorSubtractBalance: null,
      loadingTotalBalance: false,
      errorTotalBalance: null,
      loadingZeroCount: false,
      errorZeroCount: null,
      loadingPositiveCount: false,
      errorPositiveCount: null,
      loadingBlockWallet: false,
      errorBlockWallet: null,
      loadingActivateWallet: false,
      errorActivateWallet: null,
    }),
}));

export default useWalletStore;
