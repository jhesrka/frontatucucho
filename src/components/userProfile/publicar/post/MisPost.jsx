import { useEffect, useState } from "react";
import { usePost } from "../../../../context";
import { CreatingPostAnimated } from "../../../../utils";
import { FaChevronLeft, FaChevronRight, FaCrown } from "react-icons/fa";
import { capitalize } from "../../../../utils/textUtils";
import { MdSubscriptions, MdVerified } from "react-icons/md";
import PostActions from "./PostActions";
import PostEditForm from "./PostEditForm";
import SubscriptionPlans from "../../suscrptions/SubscriptionPlans ";

function MisPost() {
  const { getMyPosts, posts, loadingPost, errorPost, pagination } = usePost();
  const [currentPage, setCurrentPage] = useState(1);
  const [currentImageIndices, setCurrentImageIndices] = useState({});
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalImage, setModalImage] = useState(null);
  const [editingPostId, setEditingPostId] = useState(null);
  const [showSubscriptionPlans, setShowSubscriptionPlans] = useState(false);

  useEffect(() => {
    getMyPosts(currentPage);
  }, [currentPage]);

  useEffect(() => {
    // Inicializar índices de imágenes para cada post
    const initialIndices = {};
    posts.forEach((post) => {
      if (post.id && post.imgpost?.length > 0) {
        initialIndices[post.id] = 0;
      }
    });
    setCurrentImageIndices(initialIndices);
  }, [posts]);

  const handlePageChange = (newPage) => {
    setCurrentPage(newPage);
  };

  const nextImage = (postId, totalImages) => {
    setCurrentImageIndices((prev) => ({
      ...prev,
      [postId]: (prev[postId] + 1) % totalImages,
    }));
  };

  const prevImage = (postId, totalImages) => {
    setCurrentImageIndices((prev) => ({
      ...prev,
      [postId]: (prev[postId] - 1 + totalImages) % totalImages,
    }));
  };

  const openModal = (img) => {
    setModalImage(img);
    setIsModalOpen(true);
  };

  const closeModal = (e) => {
    if (e.target === e.currentTarget) {
      setIsModalOpen(false);
      setModalImage(null);
    }
  };
  const toggleEdit = (postId) => {
    setEditingPostId(editingPostId === postId ? null : postId);
  };

  if (loadingPost) {
    return <CreatingPostAnimated message="Cargando posts..." />;
  }

  if (errorPost) {
    return <p className="text-center text-red-500 py-4">{errorPost}</p>;
  }

  return (
    <div className="container mx-auto md:px-2 py-2">
      <h1 className="text-2xl font-bold mb-6">Mis Posts</h1>

      <div className="space-y-6">
        {posts.map((post) => {
          const images = Array.isArray(post.imgpost) ? post.imgpost : [];
          const currentImageIndex = currentImageIndices[post.id] || 0;
          const currentImage = images[currentImageIndex];
          const hasMultipleImages = images.length > 1;

          return (
            <div
              key={post.id}
              className={`w-full max-w-2xl mx-auto bg-white rounded-lg shadow-md overflow-hidden border border-gray-300 ${
                post.statusPost === "ELIMINADO" ? "opacity-80" : ""
              }`}
            >
              {/* Encabezado del post */}
              <div className="flex justify-center items-center p-4  gap-4">
                <div className=" flex  items-center gap-2">
                  <span
                    className={`px-3 py-1 text-xs rounded-3xl ${
                      post.isPaid
                        ? "btn bg-purple-800 text-purple-100"
                        : "btn bg-green-600 text-green-50"
                    }`}
                  >
                    {post.isPaid && (
                      <FaCrown className="text-yellow-400 text-sm" />
                    )}
                    {post.isPaid ? "Premium" : "Gratuito"}
                  </span>
                  <span
                    className={`px-2 py-1 text-xs rounded-full ${
                      post.statusPost === "ELIMINADO"
                        ? "btn bg-red-800 text-red-100"
                        : "btn bg-blue-800 text-blue-100"
                    }`}
                  >
                    {post.statusPost === "PUBLICADO" && (
                      <MdVerified className="text-yellow-400 text-sm" />
                    )}
                    {post.statusPost}
                  </span>
                </div>
              </div>
              <div className="mb-4">
                {/* Mensaje si la suscripción no está activa */}
                {post.isPaid && post.subscription?.status !== "ACTIVA" && (
                  <p className="text-center text-sm">
                    Esta publicación{" "}
                    <span className="text-red-600 font-semibold">
                      no se está mostrando
                    </span>{" "}
                    porque tu suscripción no está activa.{" "}
                    <button
                      onClick={() => setShowSubscriptionPlans(true)}
                      className="btn bg-yellow-500 max-w-max mx-auto mt-2 flex items-center gap-1"
                    >
                      <MdSubscriptions />
                      Activa tu suscripción
                    </button>
                  </p>
                )}
                {/* Mostrar el componente de suscripciones */}
                {showSubscriptionPlans && (
                  <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4">
                    <div className="bg-white rounded-lg shadow-lg max-w-4xl w-full p-6 relative">
                      <button
                        className="absolute top-2 right-2 text-xl font-bold"
                        onClick={() => setShowSubscriptionPlans(false)}
                      >
                        X
                      </button>
                      <SubscriptionPlans />
                    </div>
                  </div>
                )}
              </div>
              {post.statusPost === "PUBLICADO" && (
                <div className="pb-4">
                  <p className="text-sm text-center text-gray-500">
                    {new Date(post.createdAt).toLocaleDateString("es-EC", {
                      year: "numeric",
                      month: "2-digit",
                      day: "2-digit",
                    })}{" "}
                    -{" "}
                    {new Date(post.createdAt).toLocaleTimeString("es-EC", {
                      hour: "2-digit",
                      minute: "2-digit",
                      hour12: false,
                    })}
                  </p>
                </div>
              )}
              <div className="w-full flex  justify-center items-center bg-gray-50 p-4">
                <h2 className="text-center text-sm">
                  <span className="font-bold">ID:</span> {post.id}
                </h2>
              </div>
              {/* Contenido del post */}
              <div className="px-4 py-2  text-sm text-gray-700 max-w-full">
                <p className="whitespace-pre-line  leading-relaxed break-words">
                  {post.content}
                </p>
              </div>

              {/* Imágenes del post con navegación */}
              {images.length > 0 && (
                <div className="relative">
                  <img
                    src={currentImage}
                    alt="Imagen del post"
                    className="object-cover w-full h-[350px] cursor-pointer"
                    onClick={() => openModal(currentImage)}
                  />
                  {hasMultipleImages && (
                    <>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          prevImage(post.id, images.length);
                        }}
                        className="absolute top-1/2 left-2 transform -translate-y-1/2 text-white bg-black bg-opacity-50 p-2 rounded-full hover:bg-opacity-70"
                      >
                        <FaChevronLeft />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          nextImage(post.id, images.length);
                        }}
                        className="absolute top-1/2 right-2 transform -translate-y-1/2 text-white bg-black bg-opacity-50 p-2 rounded-full hover:bg-opacity-70"
                      >
                        <FaChevronRight />
                      </button>
                    </>
                  )}
                </div>
              )}

              {/* Sección de título y subtítulo */}
              <div className="px-4 py-4 flex justify-between items-center gap-4 bg-zinc-50">
                <div>
                  <h3 className="font-bold text-xl text-gray-800">
                    {post.title?.toUpperCase()}
                  </h3>
                  <p className="text-gray-600 text-sm">
                    {capitalize(post.subtitle)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <img
                    src="/megusta.png"
                    alt="Corazón"
                    className="w-5 h-5 object-contain"
                  />
                  <span className="text-gray-700 text-sm flex items-center">
                    {post.likesCount || 0}{" "}
                  </span>
                </div>
              </div>

              {/* Sección de acciones */}
              {post.isPaid &&
                (post.statusPost === "PUBLICADO" ||
                  post.statusPost === "OCULTO") && (
                  <PostActions
                    postId={post.id}
                    userId={post.user?.id}
                    currentUserId={post.user?.id}
                    statusPost={post.statusPost}
                    onActionSuccess={() => getMyPosts(currentPage)}
                    onEditClick={() => setEditingPostId(post.id)}
                  />
                )}

              {post.isPaid === true && post.statusPost === "BLOQUEADO" && (
                <PostActions
                  postId={post.id}
                  userId={post.user?.id} // Asegúrate de pasar el ID del usuario actual
                  currentUserId={post.user?.id}
                  statusPost={post.statusPost}
                  showOnly="delete"
                  onActionSuccess={() => getMyPosts(currentPage)} // Refresca la lista después de acciones
                />
              )}

              {post.isPaid === true && post.statusPost === "ELIMINADO" && (
                <PostActions
                  postId={post.id}
                  userId={post.user?.id} // Asegúrate de pasar el ID del usuario actual
                  currentUserId={post.user?.id}
                  statusPost={post.statusPost}
                  showOnly="delete"
                  onActionSuccess={() => getMyPosts(currentPage)} // Refresca la lista después de acciones
                />
              )}

              {post.isPaid === false && (
                <PostActions
                  postId={post.id}
                  userId={post.user?.id} // Asegúrate de pasar el ID del usuario actual
                  currentUserId={post.user?.id}
                  statusPost={post.statusPost}
                  showOnly="delete"
                  onActionSuccess={() => getMyPosts(currentPage)} // Refresca la lista después de acciones
                />
              )}
              {editingPostId === post.id && (
                <PostEditForm
                  post={post}
                  onClose={() => setEditingPostId(null)}
                  onUpdated={() => getMyPosts(currentPage)}
                />
              )}
            </div>
          );
        })}
      </div>

      {/* Modal para imagen ampliada */}
      {isModalOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-60 flex justify-center items-center z-50"
          onClick={closeModal}
        >
          <div className="relative">
            <img
              src={modalImage}
              alt="Imagen ampliada"
              className="max-w-full max-h-screen object-contain"
            />
            <button
              onClick={closeModal}
              className="absolute top-2 right-2  text-xl  font-extrabold btn-cancelar"
            >
              X
            </button>
          </div>
        </div>
      )}

      {/* Paginación */}
      {pagination && pagination.totalPages > 1 && (
        <div className="flex justify-center mt-8 space-x-2">
          <button
            onClick={() => handlePageChange(Math.max(1, currentPage - 1))}
            disabled={currentPage === 1}
            className="btn disabled:opacity-50"
          >
            Anterior
          </button>

          {Array.from(
            { length: Math.min(5, pagination.totalPages) },
            (_, i) => {
              const page =
                Math.max(
                  1,
                  Math.min(pagination.totalPages - 4, currentPage - 2)
                ) + i;
              return (
                <button
                  key={page}
                  onClick={() => handlePageChange(page)}
                  className={`px-4 py-2 rounded ${
                    currentPage === page ? "btn" : "btn bg-white text-blue-950"
                  }`}
                >
                  {page}
                </button>
              );
            }
          )}

          <button
            onClick={() =>
              handlePageChange(Math.min(pagination.totalPages, currentPage + 1))
            }
            disabled={currentPage === pagination.totalPages}
            className="btn disabled:opacity-50"
          >
            Siguiente
          </button>
        </div>
      )}
    </div>
  );
}

export default MisPost;
