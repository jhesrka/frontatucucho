import { create } from "zustand";
import { api } from "../../services";

export const useLike = create((set, get) => ({
  likeCounts: {},
  likedPosts: {},   // solo en memoria (estado React)
  loadingGiveLike: false,
  errorGiveLike: null,
  currentUserId: null,

  setCurrentUserId: (userId) => set({ currentUserId: userId }),

  countLikesByPost: async (postId) => {
    try {
      const res = await api.get(`/api/likes/count/${postId}`);
      const count = res.data.count || 0;
      set((state) => ({
        likeCounts: {
          ...state.likeCounts,
          [postId]: count,
        },
      }));
      return count;
    } catch (error) {
      set({ errorGiveLike: "No se pudo obtener la cantidad de likes" });
      return 0;
    }
  },

  checkIfLiked: async (postId) => {
    const userId = get().currentUserId;
    if (!userId) return false;
    try {
      const res = await api.get(`/api/likes/has-liked/${postId}/${userId}`);
      const liked = res.data.liked;
      // Guardamos solo en memoria, no en localStorage
      set((state) => ({
        likedPosts: {
          ...state.likedPosts,
          [postId]: liked,
        },
      }));
      return liked;
    } catch {
      return false;
    }
  },

  giveLike: async (postId) => {
    const userId = get().currentUserId;
    if (!userId) {
      set({ errorGiveLike: "Usuario no autenticado" });
      throw new Error("Usuario no autenticado");
    }
    set({ loadingGiveLike: true, errorGiveLike: null });
    try {
      const res = await api.post("/api/likes", { postId, userId });
      const liked = res.data.liked;
      if (liked) {
        set((state) => {
          const current = state.likeCounts[postId] || 0;
          return {
            likedPosts: {
              ...state.likedPosts,
              [postId]: true,
            },
            likeCounts: {
              ...state.likeCounts,
              [postId]: current + 1,
            },
          };
        });
      }
      return res.data;
    } catch (error) {
      const msg =
        error?.response?.data?.message ||
        error.message ||
        "Error al dar like";
      set({ errorGiveLike: msg });
      throw new Error(msg);
    } finally {
      set({ loadingGiveLike: false });
    }
  },
}));
