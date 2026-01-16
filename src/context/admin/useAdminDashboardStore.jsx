import { create } from "zustand";
import { api } from "../../services";

export const useAdminDashboardStore = create((set) => ({
    stats: null,
    loading: false,
    error: null,

    fetchStats: async () => {
        set({ loading: true, error: null });
        try {
            const { data } = await api.get("/api/admin/dashboard/stats");
            set({ stats: data });
        } catch (error) {
            console.error("Error fetching dashboard stats:", error);
            set({
                error: error.response?.data?.message || "Error al cargar estadísticas",
            });
        } finally {
            set({ loading: false });
        }
    },
}));
