import Swal from "sweetalert2";
import { FaTrashAlt } from "react-icons/fa";
import { useRechargeAdmin } from "../../../context";

const DeleteOldRechargesButton = () => {
  const {
    deleteOldRechargeRequests,
    loadingDeleteOldRecharges: loading,
    errorDeleteOldRecharges: error,
    clearErrorDeleteOldRecharges,
  } = useRechargeAdmin();

  const handleDelete = async () => {
    const confirm = await Swal.fire({
      title: "¿Eliminar recargas viejas?",
      text: "Esto eliminará todas las solicitudes de recarga con más de 2 días. Esta acción no se puede deshacer.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Sí, eliminar",
      cancelButtonText: "Cancelar",
      customClass: {
        confirmButton: "btn bg-red-500 text-white",
        cancelButton: "btn-cancelar",
      },
    });

    if (!confirm.isConfirmed) return;

    try {
      const result = await deleteOldRechargeRequests();

      Swal.fire({
        icon: "success",
        title: "✅ Eliminación completada",
        text:
          result?.deleted > 0
            ? `Se eliminaron ${result.deleted} recargas.`
            : "No se encontraron recargas viejas para eliminar.",
        customClass: {
          confirmButton: "btn",
        },
      });
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Error al eliminar recargas",
        text: error || err?.message || "Ocurrió un error inesperado.",
        customClass: {
          confirmButton: "btn",
        },
      });
      clearErrorDeleteOldRecharges();
    }
  };

  return (
    <div className="my-4 text-center">
      <button
        onClick={handleDelete}
        disabled={loading}
        className={`btn ${loading ? "opacity-60 cursor-not-allowed" : ""}`}
      >
        {loading ? "Eliminando..." : "🗑 Eliminar recargas viejas"}
        <FaTrashAlt className="ml-2" />
      </button>
    </div>
  );
};

export default DeleteOldRechargesButton;
