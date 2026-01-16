import { capitalize } from "../../utils/textUtils";
import { useImageViewer } from "../../hooks/useImageViewer";
import { useState } from "react";
import { FaChevronDown, FaChevronUp } from "react-icons/fa";
import { LikeSection } from "./post/LikeSection";
import Swal from "sweetalert2";

function Post({ post }) {
  const [mostrarTodo, setMostrarTodo] = useState(false);

  const images = Array.isArray(post.imgpost) ? post.imgpost : [];

  const {
    currentImage,
    isModalOpen,
    modalImage,
    openModal,
    closeModal,
    nextImage,
    prevImage,
    hasMultiple,
  } = useImageViewer(images);

  const copyPostIdSilently = () => {
    try {
      if (!post?.id) return;

      if (navigator?.clipboard?.writeText) {
        navigator.clipboard.writeText(post.id).catch(() => {
          const ta = document.createElement("textarea");
          ta.value = post.id;
          ta.setAttribute("readonly", "");
          ta.style.position = "absolute";
          ta.style.left = "-9999px";
          document.body.appendChild(ta);
          ta.select();
          try {
            document.execCommand("copy");
          } catch { }
          document.body.removeChild(ta);
        });
      } else {
        const ta = document.createElement("textarea");
        ta.value = post.id;
        ta.setAttribute("readonly", "");
        ta.style.position = "absolute";
        ta.style.left = "-9999px";
        document.body.appendChild(ta);
        ta.select();
        try {
          document.execCommand("copy");
        } catch { }
        document.body.removeChild(ta);
      }
    } catch { }
  };

  return (
    <div className="w-full max-w-2xl mx-auto bg-white rounded-lg shadow-md overflow-hidden border border-gray-300 my-4">
      <div className="flex items-center p-4">
        <img
          src={post.user?.photoperfil || "/user.webp"}
          onError={(e) => (e.currentTarget.src = "/user.webp")}
          alt="Perfil"
          onClick={copyPostIdSilently}
          className="w-10 h-10 rounded-full object-cover"
        />
        <div className="ml-3">
          <h2 className="text-lg font-semibold text-gray-800 capitalize">
            {post.user?.name} {post.user?.surname}
          </h2>
          {(() => {
            const createdAt = new Date(post.createdAt);
            const now = new Date();
            const diffMs = now - createdAt;
            const diffDays = diffMs / (1000 * 60 * 60 * 24);

            let colorClass = "text-gray-500";
            if (diffDays < 1) {
              colorClass = "text-green-500";
            } else if (diffDays < 7) {
              colorClass = "text-yellow-500";
            }

            const formattedDate = createdAt.toLocaleDateString("es-EC", {
              year: "numeric",
              month: "2-digit",
              day: "2-digit",
            });

            const formattedTime = createdAt.toLocaleTimeString("es-EC", {
              hour: "2-digit",
              minute: "2-digit",
              hour12: false,
            });

            return (
              <p className={`text-sm ${colorClass}`}>
                {formattedDate} - {formattedTime}
              </p>
            );
          })()}
        </div>
      </div>

      <div className="px-4 pb-2 text-sm text-gray-700 max-w-full">
        <p
          className={`whitespace-pre-line capitalize leading-relaxed break-words ${mostrarTodo ? "" : "line-clamp-2"
            }`}
        >
          {post.content}
        </p>

        {post.content.length > 100 && (
          <div className="flex justify-end">
            <button
              onClick={() => setMostrarTodo(!mostrarTodo)}
              className="text-blue-950 font-bold text-sm mt-1 hover:font-semibold inline-flex items-center gap-1"
            >
              {mostrarTodo ? (
                <>
                  Leer menos <FaChevronUp className="text-xs" />
                </>
              ) : (
                <>
                  Leer más <FaChevronDown className="text-xs" />
                </>
              )}
            </button>
          </div>
        )}
      </div>
      {images.length > 0 && (
        <div className="relative">
          <img
            src={currentImage}
            alt="Imagen del post"
            className="object-cover w-full h-[350px] cursor-pointer"
            onClick={() => openModal(images.indexOf(currentImage))}
          />
          {hasMultiple && (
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
      <div className="px-4 py-4 flex justify-between items-center gap-4 bg-zinc-50">
        <div>
          <h3 className="font-bold text-xl text-gray-800">
            {post.title.toUpperCase()}
          </h3>
          <p className="text-gray-600 text-sm">{capitalize(post.subtitle)}</p>
        </div>
        <img
          src="/iconowhatsapp.png"
          alt="whatsapp"
          className="w-10 cursor-pointer transition-transform hover:scale-110"
          onClick={() => {
            const phone = post.user?.whatsapp;

            if (!phone) {
              Swal.fire({
                icon: "info",
                title: "Sin WhatsApp",
                text: "Este usuario no tiene un número de WhatsApp registrado.",
                confirmButtonColor: "#3085d6",
              });
              return;
            }

            // Limpieza básica
            let cleanPhone = phone.replace(/\D/g, "");

            // Asumimos formato Ecuador si empieza con 0
            if (cleanPhone.startsWith("0")) {
              cleanPhone = "593" + cleanPhone.substring(1);
            }

            // Validación mínima de longitud (ej. 9 dígitos)
            if (cleanPhone.length < 9) {
              Swal.fire({
                icon: "warning",
                title: "Número incorrecto",
                text: "El número de WhatsApp registrado no parece válido.",
              });
              return;
            }

            const message = encodeURIComponent("Hola, vi tu publicación en Atucucho.");
            const url = `https://wa.me/${cleanPhone}?text=${message}`;

            window.open(url, "_blank");
          }}
        />
      </div>
      <div className="border-t px-4 py-4 flex justify-between items-center">
        <LikeSection userId={post.user?.id} postId={post.id} />
      </div>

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
            {hasMultiple && (
              <>
                <button
                  onClick={prevImage}
                  className="absolute top-1/2 left-2 transform -translate-y-1/2 text-white text-3xl"
                >
                  ❮
                </button>
                <button
                  onClick={nextImage}
                  className="absolute top-1/2 right-2 transform -translate-y-1/2 text-white text-3xl"
                >
                  ❯
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default Post;
