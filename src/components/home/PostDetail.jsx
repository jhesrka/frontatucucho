import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { capitalize, CreatingPostAnimated } from "../../utils";
import { usePost } from "../../context";


const PostDetail = () => {
  const { id } = useParams();
  const { getPostId, post, loading } = usePost();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalImage, setModalImage] = useState(null);

  useEffect(() => {
    if (id) getPostId(id);
  }, [id, getPostId]);

  if (loading) return <CreatingPostAnimated message="Cargando Post Detalle....." />
  if (!post)
    return <p className="text-center text-red-400">Post no encontrado</p>;

  const images = Array.isArray(post.imgpost) ? post.imgpost : [];
  const currentImage = images[currentImageIndex];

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

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % images.length);
  };

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  return (
    <div className="w-screen min-h-screen bg-[#f0f2f5] flex justify-center items-center px-2 py-6">
  <div className="bg-white w-full max-w-3xl max-h-[90vh] overflow-auto rounded-lg shadow-md border border-gray-300 flex flex-col justify-between">
    {/* Header */}
    <div className="flex items-center p-4">
      <img
        src={post.user?.photoperfil || "/user.webp"}
        onError={(e) => (e.currentTarget.src = "/user.webp")}
        alt="Perfil"
        className="w-10 h-10 rounded-full object-cover"
      />
      <div className="ml-3">
        <h2 className="text-lg font-semibold text-gray-800 capitalize">
          {post.user?.name} {post.user?.surname}
        </h2>
        <p className="text-sm text-gray-500">Publicado</p>
      </div>
    </div>

    {/* Contenido */}
    <div className="px-4 text-sm text-gray-700 whitespace-pre-line">
      {capitalize(post.content)}
    </div>

    {/* Imagen con navegación */}
    {images.length > 0 && (
      <div className="relative mt-4">
        <img
          src={currentImage}
          alt="Imagen del post"
          className="object-cover w-full max-h-[400px] cursor-pointer"
          onClick={() => openModal(currentImage)}
        />
        {images.length > 1 && (
          <>
            <button
              onClick={prevImage}
              className="absolute top-1/2 left-2 transform -translate-y-1/2 text-white bg-black bg-opacity-50 p-2 rounded-full"
            >
              ❮
            </button>
            <button
              onClick={nextImage}
              className="absolute top-1/2 right-2 transform -translate-y-1/2 text-white bg-black bg-opacity-50 p-2 rounded-full"
            >
              ❯
            </button>
          </>
        )}
      </div>
    )}

    {/* Título, subtítulo y WhatsApp */}
    <div className="px-4 py-4 bg-zinc-50">
      <div className="flex flex-nowrap items-center justify-between gap-4">
        <div className="flex-1">
          <h3 className="font-bold text-xl text-gray-800">
            {post.title.toUpperCase()}
          </h3>
          <p className="text-gray-600 text-sm">{capitalize(post.subtitle)}</p>
        </div>
        <img
          src="/iconowhatsapp.png"
          alt="whatsapp"
          className="w-10 min-w-[40px] cursor-pointer transition-transform hover:scale-110"
          onClick={() => {
            let phone = post.user?.whatsapp;
            if (phone) {
              phone = phone.replace(/^0/, "");
              const fullNumber = `593${phone}`;
              window.open(`https://wa.me/${fullNumber}`, "_blank");
            }
          }}
        />
      </div>
    </div>

    {/* Modal */}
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
            className="absolute top-2 right-2 text-white text-xl"
          >
            ✖
          </button>
        </div>
      </div>
    )}
  </div>
</div>

  );
};

export default PostDetail;
