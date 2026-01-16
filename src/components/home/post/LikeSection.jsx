import { useRef, useState, useEffect } from "react";
import { FaHeart, FaRegHeart } from "react-icons/fa";
import { usePost, useAuth } from "../../../context";

export const LikeSection = ({ postId }) => {
  const { addLike, posts, post: singlePost } = usePost();
  const { user } = useAuth();

  // Encontrar el post actual en el store
  const postData = posts.find(p => p.id === postId) || (singlePost?.id === postId ? singlePost : null);

  const likes = postData?.likesCount || 0;
  const isLiked = postData?.isLiked || false;

  // Estado local para "loading" visual y disabled
  const [isProcessing, setIsProcessing] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const timeoutRef = useRef(null);

  const handleGiveLike = async () => {
    if (isProcessing) return; // Debounce / Avoid double click

    setIsProcessing(true);
    setIsAnimating(true);

    // Animación visual solo para feedback táctil, pero el estado real espera a la respuesta
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => setIsAnimating(false), 300);

    try {
      await addLike(postId, user?.id);
    } finally {
      setIsProcessing(false);
    }
  };

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  return (
    <div className="flex justify-between items-center w-full mx-auto select-none">

      {/* Contador a la izquierda */}
      <div className="flex items-center gap-2">
        <span className="text-sm font-medium text-gray-600">
          {likes} {likes === 1 ? "Me gusta" : "Me gustas"}
        </span>
      </div>

      {/* Botón de Like a la derecha */}
      <button
        onClick={handleGiveLike}
        disabled={isProcessing}
        className={`flex items-center gap-2 cursor-pointer group focus:outline-none transition-transform active:scale-95 ${isAnimating ? "scale-110" : ""
          } ${isProcessing ? "opacity-70 cursor-wait" : ""}`}
        title={isLiked ? "Quitar me gusta" : "Me gusta"}
      >
        <span className="relative flex items-center justify-center">
          {isLiked ? (
            <FaHeart className="text-2xl text-red-500 drop-shadow-sm filter" />
          ) : (
            <FaRegHeart className="text-2xl text-gray-500 group-hover:text-red-400 transition-colors" />
          )}
        </span>

        <span
          className={`text-sm font-semibold transition-colors ${isLiked ? "text-red-500" : "text-gray-500 group-hover:text-red-400"
            }`}
        >
          {isLiked ? "Te gusta" : "Me gusta"}
        </span>
      </button>

    </div>
  );
};