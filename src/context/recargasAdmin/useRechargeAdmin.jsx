import { create } from "zustand";
import { apiadmin } from "../../services";

const ls = window.localStorage;

export const useRechargeAdmin = create((set) => ({
  // Datos generales
  rechargeRequests: [],
  currentRechargePage: 1,
  totalRechargePages: 1,
  totalRechargeRequests: 0,

  // Estados para funciones específicas
  loadingGetAllPaginated: false,
  errorGetAllPaginated: null,

  loadingSearchRecharge: false,
  errorSearchRecharge: null,

  loadingGetAll: false,
  errorGetAll: null,

  loadingFilterByDate: false,
  errorFilterByDate: null,

  updateRechargeLoading: false,
  updateRechargeError: null,

  loadingExportCSV: false,
  errorExportCSV: null,

  loadingFilterByStatus: false,
  errorFilterByStatus: null,

  loadingDeleteOldRecharges: false,
  errorDeleteOldRecharges: null,

  /** 1. Obtener todas las recargas paginadas */
  getAllRequestsPaginated: async (page = 1) => {
    set({ loadingGetAllPaginated: true, errorGetAllPaginated: null });
    try {
      const res = await apiadmin.get(
        `/api/recharge/all/paginated?page=${page}`
      );
      set({
        rechargeRequests: res.data.data,
        currentRechargePage: res.data.currentPage,
        totalRechargePages: res.data.totalPages,
        totalRechargeRequests: res.data.totalItems,
        loadingGetAllPaginated: false,
      });
    } catch (error) {
      set({
        loadingGetAllPaginated: false,
        errorGetAllPaginated:
          error.response?.data?.message ||
          "Error al obtener recargas paginadas",
      });
    }
  },

  /** 2. Búsqueda */
  searchRechargeRequests: async (term, page = 1) => {
    set({
      loadingSearchRecharge: true,
      errorSearchRecharge: null,
      rechargeRequests: [],
    });
    try {
      const tokenadmin = ls.getItem("tokenadmin");
      const res = await apiadmin.get(
        `/api/recharge/search?term=${encodeURIComponent(term)}&page=${page}`,
        {
          headers: { Authorization: `Bearer ${tokenadmin}` },
        }
      );

      set({
        rechargeRequests: res.data.data || res.data,
        currentRechargePage: res.data.currentPage || page,
        totalRechargePages: res.data.totalPages || 1,
        totalRechargeRequests: res.data.total || res.data.length,
        loadingSearchRecharge: false,
      });
    } catch (error) {
      set({
        errorSearchRecharge: error.response?.data?.message || error.message,
        loadingSearchRecharge: false,
        rechargeRequests: [],
      });
    }
  },

  /** 3. Obtener todas las recargas sin paginar */
  getAllRechargeRequests: async (page = 1) => {
    set({ loadingGetAll: true, errorGetAll: null });
    try {
      const tokenadmin = ls.getItem("tokenadmin");
      const res = await apiadmin.get(`/api/recharge/all?page=${page}`, {
        headers: { Authorization: `Bearer ${tokenadmin}` },
      });

      set({
        rechargeRequests: res.data.data || res.data,
        currentRechargePage: res.data.currentPage || page,
        totalRechargePages: res.data.totalPages || 1,
        totalRechargeRequests: res.data.total || res.data.length,
        loadingGetAll: false,
      });
    } catch (error) {
      set({
        errorGetAll: error.response?.data?.message || error.message,
        loadingGetAll: false,
        rechargeRequests: [],
      });
    }
  },

  /** 4. Filtrar por rango de fechas */
  filterRechargeByDateRangePaginated: async (startDate, endDate, page = 1) => {
    set({ loadingFilterByDate: true, errorFilterByDate: null });
    try {
      const tokenadmin = ls.getItem("tokenadmin");
      const res = await apiadmin.get(
        `/api/recharge/filter/date-range?startDate=${startDate}&endDate=${endDate}&page=${page}`,
        { headers: { Authorization: `Bearer ${tokenadmin}` } }
      );

      set({
        rechargeRequests: res.data.data || res.data,
        currentRechargePage: res.data.currentPage || page,
        totalRechargePages: res.data.totalPages || 1,
        totalRechargeRequests: res.data.total || res.data.length,
        loadingFilterByDate: false,
      });
    } catch (error) {
      set({
        errorFilterByDate: error.response?.data?.message || error.message,
        loadingFilterByDate: false,
        rechargeRequests: [],
      });
    }
  },

  /** 5. Actualizar estado */
  updateRechargeRequestStatus: async (id, data) => {
    set({ updateRechargeLoading: true, updateRechargeError: null });
    try {
      const tokenadmin = ls.getItem("tokenadmin");
      const response = await apiadmin.patch(
        `/api/recharge/${id}/status`,
        data,
        {
          headers: { Authorization: `Bearer ${tokenadmin}` },
        }
      );

      set((state) => ({
        rechargeRequests: state.rechargeRequests.filter((req) => req.id !== id),
        updateRechargeLoading: false,
      }));

      return response.data;
    } catch (error) {
      set({
        updateRechargeError: error.response?.data?.message || error.message,
        updateRechargeLoading: false,
      });
    }
  },

  /** 6. Exportar CSV */
  exportRechargesToCSV: async (startDate, endDate) => {
    set({ loadingExportCSV: true, errorExportCSV: null });

    try {
      const tokenadmin = ls.getItem("tokenadmin");
      const res = await apiadmin.get(
        `/api/recharge/export/csv?startDate=${startDate}&endDate=${endDate}`,
        {
          headers: { Authorization: `Bearer ${tokenadmin}` },
          responseType: "blob", // Para recibir el archivo CSV
        }
      );

      const blob = new Blob([res.data], { type: "text/csv" });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.setAttribute("download", `recharges_${startDate}_${endDate}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      const message =
        error?.response?.data?.message ||
        error?.message ||
        "Error al exportar CSV";

      set({ errorExportCSV: message });
      throw error; // Para que lo capture el componente si quiere
    } finally {
      set({ loadingExportCSV: false });
    }
  },

  /** 7. Filtro por estado */
  filterByStatusAdmin: async (status, page = 1, itemsPerPage = 9) => {
    set({
      loadingFilterByStatus: true,
      errorFilterByStatus: null,
      rechargeRequests: [],
    });

    try {
      const res = await apiadmin.get(
        `/api/recharge/filter/status/admin/${status}`,
        {
          params: { page, itemsPerPage },
        }
      );

      // Ajustado a la respuesta real de tu backend
      const {
        data,
        pagination: { total, currentPage, totalPages },
      } = res.data;

      set({
        rechargeRequests: data,
        currentRechargePage: currentPage,
        totalRechargePages: totalPages,
        totalRechargeRequests: total,
        loadingFilterByStatus: false,
      });

      return data;
    } catch (error) {
      const errorMessage =
        error.response?.data?.message ||
        error.message ||
        "Error al filtrar recargas por estado";

      set({
        errorFilterByStatus: errorMessage,
        loadingFilterByStatus: false,
        rechargeRequests: [],
        currentRechargePage: 1,
        totalRechargePages: 1,
        totalRechargeRequests: 0,
      });

      throw error;
    }
  },
  /** 8. Eliminar solicitudes de recarga viejas */
  deleteOldRechargeRequests: async () => {
    set({ loadingDeleteOldRecharges: true, errorDeleteOldRecharges: null });

    try {
      const tokenadmin = ls.getItem("tokenadmin");
      const res = await apiadmin.delete("/api/recharge/delete-old", {
        headers: { Authorization: `Bearer ${tokenadmin}` },
      });

      // Puedes opcionalmente recargar la lista después de eliminar
      // await getAllRequestsPaginated();

      set({ loadingDeleteOldRecharges: false });
      return res.data; // opcional, para mostrar cantidad eliminada, etc.
    } catch (error) {
      const message =
        error?.response?.data?.message ||
        error?.message ||
        "Error al eliminar recargas antiguas";

      set({
        errorDeleteOldRecharges: message,
        loadingDeleteOldRecharges: false,
      });
      throw error;
    }
  },

  /** Limpiar errores individuales */
  clearErrorGetAllPaginated: () => set({ errorGetAllPaginated: null }),
  clearErrorSearchRecharge: () => set({ errorSearchRecharge: null }),
  clearErrorGetAll: () => set({ errorGetAll: null }),
  clearErrorFilterByDate: () => set({ errorFilterByDate: null }),
  clearUpdateRechargeError: () => set({ updateRechargeError: null }),
  clearErrorExportCSV: () => set({ errorExportCSV: null }),
  clearErrorFilterByStatus: () => set({ errorFilterByStatus: null }),
  clearErrorDeleteOldRecharges: () => set({ errorDeleteOldRecharges: null }),

  /** Reset general */
  resetRechargeState: () =>
    set({
      rechargeRequests: [],
      currentRechargePage: 1,
      totalRechargePages: 1,
      totalRechargeRequests: 0,
    }),
}));
