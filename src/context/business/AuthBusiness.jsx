import { create } from "zustand";
import { persist } from "zustand/middleware";
import axios from "axios";

// Configuración básica de axios para negocio
const apiBusiness = axios.create({
    baseURL: (import.meta.env.VITE_API_URL || "http://localhost:3000") + "/api/business",
});

apiBusiness.interceptors.request.use((config) => {
    const token = localStorage.getItem("tokenBusiness");
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export const useAuthBusiness = create(
    persist(
        (set, get) => ({
            user: null,
            token: null,
            negocios: [], // Lista de negocios del usuario
            currentBusiness: null, // Negocio seleccionado actualmente
            errorMessage: null,
            isAuthenticated: false,

            loginBusiness: async (data, navigate) => {
                try {
                    const res = await apiBusiness.post("/login", data);
                    const { token, user, negocios } = res.data;

                    localStorage.setItem("tokenBusiness", token);

                    set({
                        token,
                        user,
                        negocios,
                        isAuthenticated: true,
                        errorMessage: null,
                    });

                    // Si solo tiene un negocio, seleccionarlo y redirigir al dash
                    if (negocios.length === 1) {
                        set({ currentBusiness: negocios[0] });
                        navigate(`/business/dashboard/${negocios[0].id}`);
                    } else {
                        navigate("/business/select");
                    }

                } catch (error) {
                    console.error(error);
                    set({
                        errorMessage: error.response?.data?.message || "Error al iniciar sesión",
                        isAuthenticated: false,
                    });
                }
            },

            selectBusiness: (businessId, navigate) => {
                const { negocios } = get();
                const selected = negocios.find((n) => n.id === businessId);
                if (selected) {
                    set({ currentBusiness: selected });
                    navigate(`/business/dashboard/${selected.id}`);
                }
            },

            logoutBusiness: (navigate) => {
                localStorage.removeItem("tokenBusiness");
                set({
                    user: null,
                    token: null,
                    negocios: [],
                    currentBusiness: null,
                    isAuthenticated: false,
                });
                navigate("/business/login");
            },

            clearError: () => set({ errorMessage: null }),
        }),
        {
            name: "auth-business-storage",
            getStorage: () => localStorage,
        }
    )
);

export { apiBusiness };
