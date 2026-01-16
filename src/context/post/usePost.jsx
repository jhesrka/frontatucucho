import { create } from "zustand";
import { api, apiadmin } from "../../services";

export const usePost = create((set, get) => ({
  // Estados de datos
  posts: [],
  post: null,
  page: 1,
  activePaidPostsCount: 0,
  activePaidPostsCountLast24h: 0,
  freePublishedPostsCount: 0,
  hasMore: true,
  userPostStatus: {
    freePostsRemaining: 0,
    subscriptionStatus: null, // ACTIVA, EXPIRADA, etc
  },

  // Estados de carga
  // 4) Reset (dentro de resetPostState)

  loadingAll: false,
  loadingSearch: false,
  loadingPost: false,
  loadingCreate: false,
  loadingMore: false,
  loadingLike: false,
  loadingDelete: false,
  loadingUserPostStatus: false,
  loadingUpdate: false,
  loadingActivePaidPostsCount: false,
  loadingActivePaidPostsCountLast24h: false,
  loadingFreePublishedPostsCount: false,
  loadingAdminSearch: false,
  loadingAdminBlock: false,
  loadingAdminPurge: false,

  // Estados de error
  errorAll: null,
  errorSearch: null,
  errorPost: null,
  errorCreate: null,
  errorMore: null,
  errorLike: null,
  errorDelete: null,
  errorUpdate: null,
  errorActivePaidPostsCount: null,
  errorActivePaidPostsCountLast24h: null,
  errorFreePublishedPostsCount: null,
  errorAdminSearch: null,
  errorAdminBlock: null,
  errorAdminPurge: null,

  // 🗂 Obtener todos los posts
  getAll: async () => {
    set({ loadingAll: true, errorAll: null });
    try {
      const res = await api.get("/api/post");
      set({ posts: res.data });
    } catch (error) {
      const msg =
        error?.response?.data?.message ||
        error.message ||
        "Error al obtener posts";
      set({ errorAll: msg });
    } finally {
      set({ loadingAll: false });
    }
  },

  // 🔍 Buscar posts
  getSearch: async (searchTerm) => {
    set({ loadingSearch: true, errorSearch: null });
    try {
      const res = await api.get(`/api/post/search?searchTerm=${searchTerm}`);
      set({ posts: res.data });
    } catch (error) {
      const msg =
        error?.response?.data?.message ||
        error.message ||
        "Error al buscar posts";
      set({ errorSearch: msg });
    } finally {
      set({ loadingSearch: false });
    }
  },

  // 📄 Obtener post por ID
  // usePost.js
  getMyPosts: async (page = 1) => {
    set({ loadingPost: true, errorPost: null });

    try {
      const res = await api.get(`/api/post/misposts?page=${page}`);

      set({
        posts: res.data.posts,
        pagination: {
          currentPage: res.data.currentPage,
          totalPages: res.data.totalPages,
          total: res.data.total,
        },
      });
    } catch (error) {
      set({
        errorPost:
          error.response?.data?.message ||
          error.message ||
          "Error al obtener posts",
      });
    } finally {
      set({ loadingPost: false });
    }
  },

  getUserPostStatus: async () => {
    set({ loadingUserPostStatus: true, errorPost: null });
    try {
      const res = await api.get("/api/subscriptions/status"); // endpoint backend
      set({
        userPostStatus: {
          freePostsRemaining: res.data.freePostsRemaining,
          subscriptionStatus: res.data.subscriptionStatus,
        },
      });
    } catch (error) {
      const msg =
        error?.response?.data?.message ||
        error.message ||
        "Error al obtener estado de posts";
      set({ errorPost: msg });
    } finally {
      set({ loadingUserPostStatus: false });
    }
  },

  // Crear post con tipo (pagado o gratis)
  createPost: async (formData, isPaid = true) => {
    set({ loadingCreate: true, errorCreate: null });
    try {
      formData.append("isPaid", isPaid); // TRUE = pagado, FALSE = gratis
      const res = await api.post("/api/post/plan", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      // Si es gratis, descontamos de freePostsRemaining
      if (!isPaid) {
        const { userPostStatus } = get();
        set({
          userPostStatus: {
            ...userPostStatus,
            freePostsRemaining: Math.max(
              0,
              userPostStatus.freePostsRemaining - 1
            ),
          },
        });
      }

      return res.data;
    } catch (error) {
      const msg =
        error?.response?.data?.message ||
        error.message ||
        "Error al crear post";
      set({ errorCreate: msg });
      throw error;
    } finally {
      set({ loadingCreate: false });
    }
  },
  // 🔄 Obtener más posts (paginación)
  getMorePosts: async () => {
    const { page, posts, loadingMore, hasMore } = get();
    if (loadingMore || !hasMore) return;

    set({ loadingMore: true, errorMore: null });

    try {
      const res = await api.get(`/api/post/paginate?page=${page}&limit=20`);
      const newPosts = res.data.posts;

      set({
        posts: [...posts, ...newPosts],
        page: page + 1,
        hasMore: newPosts.length === 20,
      });
    } catch (error) {
      // Si es error 401 (Token expirado), NO mostramos alerta aquí.
      // El interceptor se encargará de redirigir.
      if (error.response?.status === 401) {
        set({ loadingMore: false }); // Solo quitamos loading
        return;
      }

      const msg =
        error?.response?.data?.message ||
        error.message ||
        "Error al cargar más posts";
      set({ errorMore: msg });
    } finally {
      set({ loadingMore: false });
    }
  },

  // ❤️ Dar/Quitar like a un post (Optimistic UI)
  addLike: async (postId, userId) => {
    const { posts, post, userPostStatus } = get();

    // 1. Encontrar el post para ver su estado actual
    const currentPost = posts.find(p => p.id === postId) || (post?.id === postId ? post : null);
    if (!currentPost) return;

    const isCurrentlyLiked = currentPost.isLiked;
    // Asegurar que sea número
    const currentLikes = Number(currentPost.likesCount) || 0;

    // 2. Calcular nuevo estado (Optimista)
    const newLikesCount = isCurrentlyLiked ? Math.max(0, currentLikes - 1) : currentLikes + 1;
    const newIsLiked = !isCurrentlyLiked;

    // 3. Helper para actualizar estado localmente
    const updateLocalState = (p) =>
      p.id === postId
        ? { ...p, likesCount: newLikesCount, isLiked: newIsLiked }
        : p;

    // APLICAR CAMBIO OPTIMISTA
    set({
      posts: posts.map(updateLocalState),
      post: post?.id === postId ? updateLocalState(post) : post,
    });

    try {
      if (newIsLiked) {
        // Crear LIKE: POST /api/likes
        // Necesitamos userId, asumimos que Auth interceptor lo maneja o lo enviamos si fuera necesario, 
        // pero el DTO backend pide userId en body.
        // Como 'usePost' no tiene el userId facil, normalmente el backend lo saca del token (sessionUser).
        // PERO el controller espera { userId, postId }. 
        // El interceptor AuthMiddleware.protect pone 'sessionUser' en req.body.
        // Vamos a mandar { postId, userId: sessionUser.id } indirectamente.
        // O mejor, mandamos { postId, userId: "me" } y que el backend lo arregle... 
        // Espera, el controller usa `req.body` para `CreateLikeDTO`.
        // El AuthMiddleware inyecta sessionUser.
        // Asumiremos que el frontend debe mandar el ID explícitamente O, ajustamos el controller para sacar userId de sessionUser si viene.
        // En `LikeController.addLike` -> `CreateLikeDTO.create(req.body)`.
        // `CreateLikeDTO` valida `userId` y `postId`.
        // El frontend suele tener `user` en `useAuth`.
        // Aquí en `usePost` no tenemos `user`.
        // VOY A ASUMIR que enviamos el userId del store de auth si podemos acceso, 
        // O, mejor, mandamos una request que el backend entienda.

        // REVISANDO: `LikeController` usa `CreateLikeDTO.create(req.body)`.
        // Si no mandamos `userId` en el body, fallará si el DTO es estricto.
        // PERO `LikeController` en `giveLike` (ahora `addLike`) no hace merge de `sessionUser` con `body`.

        if (!userId) {
          // Fallback: tratar de obtener de localStorage (clave "user" usada en Auth.jsx)
          const userStored = JSON.parse(localStorage.getItem("user") || "{}");
          userId = userStored?.id;
        }

        if (!userId) throw new Error("Usuario no identificado");

        await api.post(`/api/likes`, { postId, userId });
      } else {
        // Eliminar LIKE: DELETE /api/likes/:postId
        await api.delete(`/api/likes/${postId}`);
      }

      // Si todo va bien, no hacemos nada más (ya está actualizado visualmente)

    } catch (error) {
      console.error("Error al dar like:", error);

      // REVERTIR CAMBIO (Rollback)
      const revertFn = (p) =>
        p.id === postId
          ? { ...p, likesCount: currentLikes, isLiked: isCurrentlyLiked }
          : p;

      set({
        posts: posts.map(revertFn),
        post: post?.id === postId ? revertFn(post) : post,
        errorLike: "No se pudo actualizar el like"
      });
    }
  },

  // Accion para actualizar contador de likes desde socket (sin cambiar isLiked del usuario actual)
  updatePostLikesSocket: (postId, totalLikes) => {
    const { posts, post } = get();

    const updateFn = (p) =>
      p.id === postId ? { ...p, likesCount: totalLikes } : p;

    set({
      posts: posts.map(updateFn),
      post: post?.id === postId ? updateFn(post) : post,
    });
  },

  // 🗑️ Eliminar post (soft/hard delete)
  deletePost: async (postId, userId) => {
    set({ loadingDelete: true, errorDelete: null });

    try {
      // Enviamos el userId en el body como sessionUser.id
      const res = await api.delete(`/api/post/${postId}`, {
        data: {
          sessionUser: { id: userId },
        },
      });

      // Actualizamos el estado optimísticamente
      const { posts, post } = get();

      // Si es hard delete, eliminamos el post completamente
      if (res.data.message === "Post eliminado permanentemente") {
        set({
          posts: posts.filter((p) => p.id !== postId),
          post: post?.id === postId ? null : post,
        });
      }
      // Si es soft delete, marcamos como eliminado
      else {
        set({
          posts: posts.map((p) =>
            p.id === postId ? { ...p, statusPost: "ELIMINADO" } : p
          ),
          post:
            post?.id === postId ? { ...post, statusPost: "ELIMINADO" } : post,
        });
      }

      return res.data;
    } catch (error) {
      const msg =
        error?.response?.data?.message ||
        error.message ||
        "Error al eliminar el post";
      set({ errorDelete: msg });
      throw error;
    } finally {
      set({ loadingDelete: false });
    }
  },
  // 🗓️ Actualizar solo la fecha de un post
  updatePostDate: async (postId, userId) => {
    set({ loadingPost: true, errorPost: null }); // Puedes usar loadingPost o crear uno específico

    try {
      // Llamada a la API
      const res = await api.patch(`/api/post/${postId}/update-date`, {
        sessionUser: { id: userId },
      });

      const { posts, post } = get();

      // Actualizamos localmente el post con la nueva fecha
      set({
        posts: posts.map((p) => (p.id === postId ? res.data : p)),
        post: post?.id === postId ? res.data : post,
      });

      return res.data;
    } catch (error) {
      const msg =
        error?.response?.data?.message ||
        error.message ||
        "Error al actualizar la fecha del post";

      // Guardamos el error
      set({ errorPost: msg });

      throw error;
    } finally {
      set({ loadingPost: false });
    }
  },
  // Estado inicial
  userPostStatus: {
    freePostsRemaining: 0,
    subscriptionStatus: null, // ACTIVA, EXPIRADA, etc
  },

  // Método para obtener estado de posts del usuario
  getUserPostStatus: async () => {
    set({ loadingPost: true, errorPost: null });
    try {
      const res = await api.get("/api/subscriptions/status"); // endpoint backend
      set({
        userPostStatus: {
          freePostsRemaining: res.data.freePostsRemaining,
          subscriptionStatus: res.data.subscriptionStatus,
        },
      });
    } catch (error) {
      const msg =
        error?.response?.data?.message ||
        error.message ||
        "Error al obtener estado de posts";
      set({ errorPost: msg });
    } finally {
      set({ loadingPost: false });
    }
  },
  updatePost: async (postId, updatedFields) => {
    set({ loadingUpdate: true, errorUpdate: null });

    try {
      const res = await api.patch(`/api/post/${postId}`, updatedFields);
      const { posts, post } = get();

      set({
        posts: posts.map((p) => (p.id === postId ? res.data : p)),
        post: post?.id === postId ? res.data : post,
      });

      return res.data;
    } catch (error) {
      const msg =
        error?.response?.data?.message ||
        error.message ||
        "Error al actualizar el post";
      set({ errorUpdate: msg });
      throw error;
    } finally {
      set({ loadingUpdate: false });
    }
  },

  //ADMINISTRADOR

  getActivePaidPostsCount: async () => {
    set({ loadingActivePaidPostsCount: true, errorActivePaidPostsCount: null });
    try {
      const { data } = await apiadmin.get("/api/post/paid/active/count");
      // El endpoint devuelve { success: true, total: N }
      const total = typeof data === "number" ? data : data?.total ?? 0;

      set({ activePaidPostsCount: total });
      return total;
    } catch (error) {
      const msg =
        error?.response?.data?.message ||
        error.message ||
        "Error al obtener el total de posts pagados activos";
      set({ errorActivePaidPostsCount: msg });
      // throw error; // Evitamos throw para no causar loops de render en dashboard
    } finally {
      set({ loadingActivePaidPostsCount: false });
    }
  },
  getActivePaidPostsCountLast24h: async () => {
    set({
      loadingActivePaidPostsCountLast24h: true,
      errorActivePaidPostsCountLast24h: null,
    });
    try {
      const { data } = await apiadmin.get(
        "/api/post/paid/active/count/last24h"
      );
      // El controller responde { success: true, total }
      const total = typeof data === "number" ? data : data?.total ?? 0;
      set({ activePaidPostsCountLast24h: total });
      return total;
    } catch (error) {
      const msg =
        error?.response?.data?.message ||
        error.message ||
        "Error al obtener el total (24h) de posts pagados activos";
      set({ errorActivePaidPostsCountLast24h: msg });
      // throw error;
    } finally {
      set({ loadingActivePaidPostsCountLast24h: false });
    }
  },
  getFreePublishedPostsCount: async () => {
    set({
      loadingFreePublishedPostsCount: true,
      errorFreePublishedPostsCount: null,
    });
    try {
      const { data } = await apiadmin.get("/api/post/free/published/count");
      // Respuesta esperada: { success: true, total }
      const total = typeof data === "number" ? data : data?.total ?? 0;
      set({ freePublishedPostsCount: total });
      return total;
    } catch (error) {
      const msg =
        error?.response?.data?.message ||
        error.message ||
        "Error al obtener la cantidad de posts gratuitos publicados";
      set({ errorFreePublishedPostsCount: msg });
      // throw error;
    } finally {
      set({ loadingFreePublishedPostsCount: false });
    }
  },
  adminSearchPostById: async (id) => {
    set({ loadingAdminSearch: true, errorAdminSearch: null });
    try {
      const { data } = await apiadmin.get(`/api/post/admin/search-by-id/${id}`);
      // el backend devuelve { success: true, post }
      set({ post: data.post });
      return data.post;
    } catch (error) {
      const msg =
        error?.response?.data?.message ||
        error.message ||
        "Error al buscar post por ID (admin)";
      set({ errorAdminSearch: msg });
      throw error;
    } finally {
      set({ loadingAdminSearch: false });
    }
  },
  // Reemplaza tu método actual por este
  adminBlockPost: async (postId) => {
    set({ loadingAdminBlock: true, errorAdminBlock: null });
    try {
      const { data } = await apiadmin.post(`/api/post/admin/${postId}/block`);
      // data -> { success: true, action: "block" | "unblock", status: "BLOQUEADO" | "PUBLICADO", message: string }

      const { posts, post } = get();
      const newStatus =
        data?.status || (data?.action === "block" ? "BLOQUEADO" : "PUBLICADO");

      set({
        posts: posts.map((p) =>
          p.id === postId ? { ...p, statusPost: newStatus } : p
        ),
        post: post?.id === postId ? { ...post, statusPost: newStatus } : post,
      });

      return data; // { success, action, status, message }
    } catch (error) {
      const msg =
        error?.response?.data?.message ||
        error.message ||
        "Error al bloquear/desbloquear el post";
      set({ errorAdminBlock: msg });
      throw error;
    } finally {
      set({ loadingAdminBlock: false });
    }
  },
  // 2) Acción (método) ADMIN para purgar eliminados > 3 días
  adminPurgeDeletedPosts: async () => {
    set({ loadingAdminPurge: true, errorAdminPurge: null });
    try {
      const { data } = await apiadmin.delete("/api/post/admin/purge-deleted");
      // data -> { success: true, deletedCount: number }

      const { posts } = get();
      // Limpia del estado local los que estén en ELIMINADO (por si alguno estaba en memoria)
      set({
        posts: posts.filter((p) => p.statusPost !== "ELIMINADO"),
      });

      return data; // { success, deletedCount }
    } catch (error) {
      const msg =
        error?.response?.data?.message ||
        error.message ||
        "Error al purgar posts eliminados";
      set({ errorAdminPurge: msg });
      throw error;
    } finally {
      set({ loadingAdminPurge: false });
    }
  },

  // 🧹 Limpieza de errores individuales
  clearErrorDelete: () => set({ errorDelete: null }),
  clearErrorAll: () => set({ errorAll: null }),
  clearErrorSearch: () => set({ errorSearch: null }),
  clearErrorPost: () => set({ errorPost: null }),
  clearErrorCreate: () => set({ errorCreate: null }),
  clearErrorMore: () => set({ errorMore: null }),
  clearErrorLike: () => set({ errorLike: null }),
  clearErrorUpdateDate: () => set({ errorPost: null }),
  clearErrorUpdate: () => set({ errorUpdate: null }),
  clearErrorActivePaidPostsCount: () =>
    set({ errorActivePaidPostsCount: null }),
  clearErrorActivePaidPostsCountLast24h: () =>
    set({ errorActivePaidPostsCountLast24h: null }),
  clearErrorFreePublishedPostsCount: () =>
    set({ errorFreePublishedPostsCount: null }),
  clearErrorAdminSearch: () => set({ errorAdminSearch: null }),
  clearErrorAdminBlock: () => set({ errorAdminBlock: null }),
  // 3) Limpieza de error (junto a las demás clears)
  clearErrorAdminPurge: () => set({ errorAdminPurge: null }),

  // 🔄 Resetear estado completo
  resetPostState: () =>
    set({
      posts: [],
      post: null,
      activePaidPostsCount: 0,
      activePaidPostsCountLast24h: 0,
      freePublishedPostsCount: 0,
      // 4) Reset (dentro de resetPostState)

      page: 1,
      hasMore: true,
      loadingAll: false,
      loadingSearch: false,
      loadingPost: false,
      loadingCreate: false,
      loadingMore: false,
      loadingLike: false,
      loadingActivePaidPostsCount: false,
      loadingActivePaidPostsCountLast24h: false,
      loadingFreePublishedPostsCount: false,
      loadingAdminSearch: false,
      loadingAdminBlock: false,
      loadingAdminPurge: false,
      errorAll: null,
      errorSearch: null,
      errorPost: null,
      errorCreate: null,
      errorMore: null,
      errorLike: null,
      errorActivePaidPostsCount: null,
      errorActivePaidPostsCountLast24h: null,
      errorFreePublishedPostsCount: null,
      errorAdminSearch: null,
      errorAdminPurge: null,
      errorAdminBlock: null,
    }),
}));

export default usePost;
