import { useEffect, useState } from "react";
import { useAuth } from "../../context";
import PostUser from "./publicar/PostUser";
import StorieUser from "./publicar/StorieUser";
import { FaRegNewspaper, FaRegClock } from "react-icons/fa";


const UserContenido = () => {
  const { fetchUserProfile, isAuth, user } = useAuth();
  const [showPosts, setShowPosts] = useState(true);
  const [openMenuId, setOpenMenuId] = useState(null);

  useEffect(() => {
    if (isAuth) fetchUserProfile();
  }, [isAuth]);

  const toggleMenu = (id) => {
    setOpenMenuId((prev) => (prev === id ? null : id));
  };

  if (!isAuth) {
    return <p className="text-center text-red-500 mt-10">No estás logeado.</p>;
  }

  return (
    <div className="p-4 bg-gray-50">
      {/* Switch */}
      <div className="flex max-w-4xl shadow-md mx-auto justify-center mb-6 bg-white p-4 rounded-xl">
        <button
          onClick={() => setShowPosts(true)}
          className={`px-4 py-2 rounded-l-full ${
            showPosts ? "btn" : "btn-cancelar "
          }`}
        >
          <FaRegNewspaper />
          Publicaciones
        </button>
        <button
          onClick={() => setShowPosts(false)}
          className={`px-4 py-2 rounded-r-full ${
            !showPosts ? "btn" : "btn-cancelar"
          }`}
        >
          <FaRegClock />
          Historias
        </button>
      </div>

      {/* Contenido */}
      {showPosts ? <PostUser /> : <StorieUser />}
    </div>
  );
};

export default UserContenido;
