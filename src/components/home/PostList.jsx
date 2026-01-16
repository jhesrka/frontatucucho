import { useEffect, useRef } from "react";
import Post from "./Post";
import CreatingPostAnimated from "../../utils/CreatingPostAnimated";
import { usePost } from "../../context";
import Swal from "sweetalert2";

function PostList() {
  const { 
    posts, 
    getMorePosts, 
    loadingMore, 
    hasMore, 
    errorMore,
    clearErrorMore 
  } = usePost();
  const bottomRef = useRef();

  // Cargar posts iniciales
  useEffect(() => {
    getMorePosts();
  }, []);

  // Manejar scroll infinito
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !loadingMore) {
          getMorePosts();
        }
      },
      { rootMargin: "100px" }
    );

    if (bottomRef.current) observer.observe(bottomRef.current);
    
    return () => {
      if (bottomRef.current) observer.unobserve(bottomRef.current);
    };
  }, [hasMore, loadingMore]);

  // Limpiar errores al desmontar
  useEffect(() => {
    return () => {
      clearErrorMore();
    };
  }, [clearErrorMore]);

  // Mostrar errores si existen
  useEffect(() => {
    if (errorMore) {
      Swal.fire({
        icon: "error",
        title: "Error al cargar posts",
        text: errorMore,
        customClass: {
          confirmButton: "btn bg-red-500",
        },
      });
      clearErrorMore();
    }
  }, [errorMore, clearErrorMore]);

  return (
    <div className="space-y-4">
      {posts.map((post) => (
        <Post key={post.id} post={post} />
      ))}

      {loadingMore && <CreatingPostAnimated message="Cargando más posts..." />}

      {!hasMore && posts.length > 0 && (
        <p className="text-center text-gray-400 py-4">
          No hay más posts para mostrar
        </p>
      )}

      {posts.length === 0 && !loadingMore && (
        <p className="text-center text-gray-400 py-4">
          No se encontraron posts
        </p>
      )}

      <div ref={bottomRef} className="h-1" />
    </div>
  );
}

export default PostList;