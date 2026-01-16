import { useState } from "react";
import { usePost } from "../../../../context";
import Swal from "sweetalert2";
import {
  FaEdit,
  FaTrash,
  FaEllipsisV,
  FaShare,
  FaBookmark,
  FaFlag,
  FaSyncAlt,
} from "react-icons/fa";

export const PostActions = ({
  postId,
  userId,
  currentUserId,
  statusPost,
  onActionSuccess,
  showOnly = null,
  showDropdown = true,
  onEditClick,
}) => {
  const { deletePost, updatePostDate } = usePost();
  const [loadingDelete, setLoadingDelete] = useState(false);
  const [loadingDate, setLoadingDate] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const isOwner = currentUserId === userId;

  const shouldShowAction = (action) => {
    if (!showOnly) return true;
    if (Array.isArray(showOnly)) return showOnly.includes(action);
    return showOnly === action;
  };


  // ================== DELETE ==================
  const handleDelete = async () => {
    if (!isOwner) {
      Swal.fire("Error", "No tienes permiso para eliminar este post", "error");
      return;
    }

    const result = await Swal.fire({
      title: "¿Estás seguro?",
      text: "No podrás revertir esto",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Sí, eliminar",
      cancelButtonText: "Cancelar",
      reverseButtons: true,
    });

    if (result.isConfirmed) {
      setLoadingDelete(true);

      let timerInterval;
      Swal.fire({
        title: "Eliminando post...",
        html: "Por favor espera <b></b> segundos.",
        timer: 2000,
        timerProgressBar: true,
        didOpen: () => {
          Swal.showLoading();
          const b = Swal.getHtmlContainer().querySelector("b");
          timerInterval = setInterval(() => {
            b.textContent = Math.ceil(Swal.getTimerLeft() / 1000);
          }, 100);
        },
        willClose: () => {
          clearInterval(timerInterval);
        },
      });

      try {
        const res = await deletePost(postId, currentUserId);
        Swal.fire(
          "Eliminado",
          res.message || "Post eliminado correctamente",
          "success"
        );
        onActionSuccess?.();
      } catch (err) {
        Swal.fire(
          "Error",
          err?.message || "Error al eliminar el post",
          "error"
        );
      } finally {
        setLoadingDelete(false);
      }
    }
  };

  // ================== UPDATE DATE ==================
  const handleUpdateDate = async () => {
    if (!isOwner) {
      Swal.fire("Error", "No tienes permiso para actualizar la fecha", "error");
      return;
    }

    setLoadingDate(true);

    let timerInterval;
    Swal.fire({
      title: "Actualizando fecha...",
      html: "Por favor espera <b></b> segundos.",
      timer: 2000,
      timerProgressBar: true,
      didOpen: () => {
        Swal.showLoading();
        const b = Swal.getHtmlContainer().querySelector("b");
        timerInterval = setInterval(() => {
          b.textContent = Math.ceil(Swal.getTimerLeft() / 1000);
        }, 100);
      },
      willClose: () => clearInterval(timerInterval),
    });

    try {
      const updatedPost = await updatePostDate(postId, currentUserId);

      Swal.fire({
        icon: "success",
        title: "Fecha actualizada",
        html: `Nueva fecha: <b>${new Date(
          updatedPost.createdAt
        ).toLocaleString()}</b>`,
      });

      onActionSuccess?.();
    } catch (err) {
      Swal.fire(
        "Error",
        err?.message || "Error al actualizar la fecha",
        "error"
      );
    } finally {
      setLoadingDate(false);
      setIsDropdownOpen(false);
    }
  };

  // ================== OTHER ACTIONS ==================
  const handleEdit = () => {
  if (onEditClick) {
    onEditClick(postId);
  } else {
    Swal.fire("Info", "Editar post: " + postId, "info");
  }
};

  const handleShare = () =>
    Swal.fire("Info", "Compartir post: " + postId, "info");
  const handleReport = () =>
    Swal.fire("Info", "Reportar post: " + postId, "info");

  return (
    <div className="relative">
      <div className="border-t px-4 py-3 flex flex-wrap justify-center items-center bg-white gap-4">
        {shouldShowAction("edit") && isOwner && (
          <button
            onClick={handleEdit}
            className="btn flex items-center gap-1"
            disabled={loadingDelete || loadingDate}
            title="Editar post"
          >
            <FaEdit /> Editar
          </button>
        )}

        {shouldShowAction("delete") && isOwner && (
          <button
            onClick={handleDelete}
            className="btn-eliminar flex items-center gap-1"
            disabled={loadingDelete || loadingDate}
            title="Eliminar post"
          >
            {loadingDelete ? (
              "Eliminando..."
            ) : (
              <>
                <FaTrash /> Eliminar
              </>
            )}
          </button>
        )}

        {showDropdown && !showOnly && (
          <div className="relative">
            <button
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              className="btn-cancelar"
              aria-label="Más acciones"
              disabled={loadingDelete || loadingDate}
            >
              <FaEllipsisV />
            </button>

            {isDropdownOpen && (
              <div className="absolute right-0 bottom-full mb-2 w-48 bg-white rounded-md shadow-lg z-10 border border-gray-200">
                <button
                  onClick={() => {
                    handleShare();
                    setIsDropdownOpen(false);
                  }}
                  className="w-full text-left px-4 py-2 hover:bg-gray-100 flex items-center gap-2"
                >
                  <FaShare className="text-blue-500" /> Compartir
                </button>
                <button
                  onClick={handleUpdateDate}
                  className="w-full text-left px-4 py-2 hover:bg-gray-100 flex items-center gap-2"
                  disabled={loadingDate}
                >
                  {loadingDate ? (
                    "Actualizando..."
                  ) : (
                    <>
                      <FaSyncAlt className="text-yellow-500" />{" "}
                      Actualizar Fecha
                    </>
                  )}
                </button>

                {!isOwner && (
                  <button
                    onClick={() => {
                      handleReport();
                      setIsDropdownOpen(false);
                    }}
                    className="w-full text-left px-4 py-2 hover:bg-gray-100 flex items-center gap-2 text-red-500"
                  >
                    <FaFlag /> Reportar
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default PostActions;
