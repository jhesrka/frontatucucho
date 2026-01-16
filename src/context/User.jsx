import { create } from "zustand";
import api from "../services/api";
import { apiadmin } from "../services";

const useUser = create((set) => {
  return {
    users: [],
    user: null,
    activeUsersTotal: null,
    registeredUsersLast24h: null, // { total, windowHours }
    loading: false,
    loadingAdminUserMetrics: false,
    error: null,
    errorAdminUserMetrics: null,

    getAllProfile: async () => {
      set({ loading: true });
      try {
        const res = await api.get("/api/user/full-profile");
        set({ user: res.data });
      } catch (error) {
        set({ error: error.message });
      } finally {
        set({ loading: false });
      }
    },
    getAllUser: async () => {
      set({ loading: true });
      try {
        const res = await api.get("/api/user");
        set({ users: res.data });
      } catch (error) {
        set({ error: error.message });
      } finally {
        set({ loading: false });
      }
    },

    updateUser: async (userId, updatedData) => {
      set({ loading: true });
      try {
        // Enviar solicitud PUT al backend para actualizar los datos
        const res = await api.put(`/api/user/${userId}`, updatedData);

        // Actualizar el usuario en el estado después de la respuesta
        set((state) => ({
          users: state.users.map((user) =>
            user.id === userId ? { ...user, ...updatedData } : user
          ),
        }));
      } catch (error) {
        set({ error: error.message });
      } finally {
        set({ loading: false });
      }
    },

    deleteUser: async (userId) => {
      set({ loading: true });
      try {
        await api.delete(`/api/user/${userId}`);
        set((state) => ({
          users: state.users.filter((user) => user.id !== userId),
        }));
      } catch (error) {
        set({ error: error.message });
      } finally {
        set({ loading: false });
      }
    },
    // 📊 Métricas (admin)
    adminGetActiveUsersTotal: async () => {
      set({ loadingAdminUserMetrics: true, errorAdminUserMetrics: null });
      try {
        const { data } = await apiadmin.get("/api/user/admin/metrics/active");
        set({ activeUsersTotal: data?.total ?? 0 });
        return data;
      } catch (error) {
        const msg =
          error?.response?.data?.message ||
          error.message ||
          "Error al obtener total de usuarios activos";
        set({ errorAdminUserMetrics: msg });
        // throw error;
      } finally {
        set({ loadingAdminUserMetrics: false });
      }
    },

    adminGetRegisteredUsersLast24h: async () => {
      set({ loadingAdminUserMetrics: true, errorAdminUserMetrics: null });
      try {
        const { data } = await apiadmin.get(
          "/api/user/admin/metrics/registered/last24h"
        );
        set({
          registeredUsersLast24h: {
            total: data?.total ?? 0,
            windowHours: data?.windowHours ?? 24,
          },
        });
        return data;
      } catch (error) {
        const msg =
          error?.response?.data?.message ||
          error.message ||
          "Error al obtener usuarios registrados (24h)";
        set({ errorAdminUserMetrics: msg });
        // throw error;
      } finally {
        set({ loadingAdminUserMetrics: false });
      }
    },
    // 🧹 Limpieza de error de métricas
    clearErrorAdminUserMetrics: () => set({ errorAdminUserMetrics: null }),
  };
});

export { useUser };
