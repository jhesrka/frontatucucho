import { create } from "zustand";
import { apiadmin } from "../../services";

export const useUserAdminStore = create((set) => ({
  users: [],
  user: null,
  stats: null,
  total: 0,
  currentPage: 1,
  totalPages: 1,

  // ERRORES ESPECÍFICOS
  fetchAllUsersError: null,
  searchUsersError: null,
  filterUsersByStatusError: null,
  getUserFullProfileError: null,
  updateUserFromAdminError: null,
  changeUserStatusError: null,
  restoreUserError: null,
  fetchUserStatsError: null,
  exportUsersToCSVError: null,
  notifyUserError: null,
  notifyAllUsersError: null,

  // LOADINGS ESPECÍFICOS
  fetchAllUsersLoading: false,
  searchUsersLoading: false,
  filterUsersByStatusLoading: false,
  getUserFullProfileLoading: false,
  updateUserFromAdminLoading: false,
  changeUserStatusLoading: false,
  restoreUserLoading: false,
  fetchUserStatsLoading: false,
  exportUsersToCSVLoading: false,
  notifyUserLoading: false,
  notifyAllUsersLoading: false,

  // FUNCIONES PARA LIMPIAR ERRORES
  clearFetchAllUsersError: () => set({ fetchAllUsersError: null }),
  clearSearchUsersError: () => set({ searchUsersError: null }),
  clearFilterUsersByStatusError: () => set({ filterUsersByStatusError: null }),
  clearGetUserFullProfileError: () => set({ getUserFullProfileError: null }),
  clearUpdateUserFromAdminError: () => set({ updateUserFromAdminError: null }),
  clearChangeUserStatusError: () => set({ changeUserStatusError: null }),
  clearRestoreUserError: () => set({ restoreUserError: null }),
  clearFetchUserStatsError: () => set({ fetchUserStatsError: null }),
  clearExportUsersToCSVError: () => set({ exportUsersToCSVError: null }),
  clearNotifyUserError: () => set({ notifyUserError: null }),
  clearNotifyAllUsersError: () => set({ notifyAllUsersError: null }),

  setUsers: (users) => set({ users }),

  fetchAllUsers: async (page = 1) => {
    set({ fetchAllUsersLoading: true, fetchAllUsersError: null });
    try {
      const res = await apiadmin.get("/api/user", { params: { page } });
      const { users, total, currentPage, totalPages } = res.data;
      set({ users, total, currentPage, totalPages });
    } catch (error) {
      set({
        fetchAllUsersError:
          error?.response?.data?.message ||
          error.message ||
          "Error al cargar usuarios",
      });
    } finally {
      set({ fetchAllUsersLoading: false });
    }
  },

  searchUsers: async (query) => {
    set({ searchUsersLoading: true, searchUsersError: null });
    try {
      const res = await apiadmin.get(`/api/user/search?query=${query}`);
      set({ users: res.data });
    } catch (error) {
      set({ searchUsersError: error.message || "Error en búsqueda" });
    } finally {
      set({ searchUsersLoading: false });
    }
  },

  filterUsersByStatus: async (status) => {
    set({ filterUsersByStatusLoading: true, filterUsersByStatusError: null });
    try {
      const res = await apiadmin.post("/api/user/filter-status", { status });
      set({ users: res.data });
    } catch (error) {
      const message =
        error?.response?.data?.message ||
        error.message ||
        "Error al filtrar usuarios ";
      set({ filterUsersByStatusError: message });
    } finally {
      set({ filterUsersByStatusLoading: false });
    }
  },

  getUserFullProfile: async (id) => {
    set({ getUserFullProfileLoading: true, getUserFullProfileError: null });

    try {
      const token = window.localStorage.getItem("token");

      const res = await apiadmin.get(`/api/user/full-profile/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      set({ user: res.data });
    } catch (error) {
      const errorMsg =
        error?.response?.data?.message ||
        error?.message ||
        "Error al cargar perfil";

      set({ getUserFullProfileError: errorMsg });
      throw new Error(errorMsg);
    } finally {
      set({ getUserFullProfileLoading: false });
    }
  },

  updateUserFromAdmin: async (id, data) => {
    set({ updateUserFromAdminLoading: true, updateUserFromAdminError: null });
    try {
      const formData = new FormData();
      for (const key in data) {
        const value = data[key];
        if (value !== null && value !== undefined && value !== "") {
          formData.append(key, value);
        }
      }

      const res = await apiadmin.patch(`/api/user/admin/${id}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return res.data;
    } catch (error) {
      set({
        updateUserFromAdminError:
          error.message || "Error al actualizar usuario",
      });
      throw error;
    } finally {
      set({ updateUserFromAdminLoading: false });
    }
  },

  changeUserStatus: async (id, status) => {
    set({ changeUserStatusLoading: true, changeUserStatusError: null });
    try {
      const payload = { id, status }; // 👈 Solo el body
      const res = await apiadmin.patch(`/api/user/change-status`, payload); // ❌ no pongas el id en la URL
      return "Estado cambiado correctamente";
    } catch (error) {
      const errorMsg =
        error?.response?.data?.message || "Error al cambiar estado";
      console.log(error);

      set({ changeUserStatusError: errorMsg });
      throw new Error(errorMsg);
    } finally {
      set({ changeUserStatusLoading: false });
    }
  },

  restoreUser: async (id) => {
    set({ restoreUserLoading: true, restoreUserError: null });
    try {
      const res = await apiadmin.patch(`/api/user/restore/${id}`);
      return res.data;
    } catch (error) {
      set({ restoreUserError: error.message || "Error al restaurar usuario" });
      throw error;
    } finally {
      set({ restoreUserLoading: false });
    }
  },

  exportUsersToCSV: async () => {
    set({ exportUsersToCSVLoading: true, exportUsersToCSVError: null });
    try {
      const res = await apiadmin.get("/api/user/export-users", {
        responseType: "blob",
      });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "usuarios.csv");
      document.body.appendChild(link);
      link.click();
    } catch (error) {
      set({ exportUsersToCSVError: error.message || "Error al exportar CSV" });
    } finally {
      set({ exportUsersToCSVLoading: false });
    }
  },

  notifyUser: async (id, { subject, message, sendEmail = true }) => {
    set({ notifyUserLoading: true, notifyUserError: null });

    try {
      const res = await apiadmin.post(`/api/user/notify`, {
        id,
        subject,
        message,
        sendEmail,
      });
      return res.data;
    } catch (error) {
      set({ notifyUserError: error.message || "Error al notificar usuario" });
      throw error;
    } finally {
      set({ notifyUserLoading: false });
    }
  },
  notifyAllUsers: async ({ subject, message, sendEmail = true }) => {
    set({ notifyAllUsersLoading: true, notifyAllUsersError: null });
    try {
      const res = await apiadmin.post("/api/user/notify/all", {
        subject,
        message,
        sendEmail,
      });
      return res.data;
    } catch (error) {
      const errorMsg =
        error?.response?.data?.message || "Error al enviar notificación masiva";
      set({ notifyAllUsersError: errorMsg });
      throw new Error(errorMsg);
    } finally {
      set({ notifyAllUsersLoading: false });
    }
  },
}));
