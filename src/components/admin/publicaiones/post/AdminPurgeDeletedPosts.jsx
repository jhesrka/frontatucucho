// src/components/admin/AdminPurgeDeletedPosts.jsx
import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import { usePost } from "../../../../context";
import { FiTrash2, FiClock, FiCheck } from "react-icons/fi";

export default function AdminPurgeDeletedPosts() {
  const {
    adminPurgeDeletedPosts, // <- del store
    loadingAdminPurge, // <- boolean
    errorAdminPurge, // <- string | null
    clearErrorAdminPurge, // <- fn
  } = usePost();

  const [lastResult, setLastResult] = useState(null); // { deletedCount: number, at: Date }

  // Mostrar errores
  useEffect(() => {
    if (errorAdminPurge) {
      Swal.fire({
        icon: "error",
        title: "No se pudo completar la purga",
        text: errorAdminPurge,
        confirmButtonText: "Entendido",
      }).then(() => clearErrorAdminPurge && clearErrorAdminPurge());
    }
  }, [errorAdminPurge, clearErrorAdminPurge]);

  const handlePurge = async () => {
    const { isConfirmed } = await Swal.fire({
      icon: "warning",
      title: "¿Purgar posts eliminados?",
      text: "Se borrarán permanentemente los posts en estado ELIMINADO con más de 3 días.",
      showCancelButton: true,
      confirmButtonText: "Sí, purgar",
      cancelButtonText: "Cancelar",
    });

    if (!isConfirmed) return;

    try {
      const data = await adminPurgeDeletedPosts(); // { deletedCount }
      const deleted = data?.deletedCount ?? 0;

      setLastResult({ deletedCount: deleted, at: new Date() });

      if (deleted > 0) {
        Swal.fire({
          icon: "success",
          title: "Purga completada",
          text: `Se eliminaron ${deleted} posts.`,
          timer: 1400,
          showConfirmButton: false,
        });
      } else {
        Swal.fire({
          icon: "info",
          title: "Sin cambios",
          text: "No había posts para purgar.",
          timer: 1300,
          showConfirmButton: false,
        });
      }
    } catch {
      // El error ya se maneja en el useEffect de errorAdminPurge
    }
  };

  return (
    <div className="flex justify-end items-center">
      {/* Tarjeta de acción */}
      <div className="">
        <div className="p-5 flex flex-col items-center justify-center md:flex-row md:items-end gap-3">
          <div className=" ">
            <p>Purgar Post mayores a 3 dias</p>
          </div>
          <button
            onClick={handlePurge}
            disabled={loadingAdminPurge}
            className="btn-eliminar"
          >
            {loadingAdminPurge ? (
              <>
                <span className="inline-block w-4 h-4 mr-1 rounded-full border-2 border-current border-t-transparent animate-spin" />
                Procesando…
              </>
            ) : (
              <>
                <FiTrash2 /> Purgar ahora
              </>
            )}
          </button>
        </div>

        {/* Resultado último run */}
        {lastResult && (
          <div className="px-5 pb-5">
            <div className="bg-slate-50 border rounded-lg p-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FiCheck className="text-emerald-600" />
                <span className="text-slate-700 text-sm">
                  Eliminados: <b>{lastResult.deletedCount}</b>
                </span>
              </div>
              <div className="flex items-center gap-1 text-xs text-slate-500">
                <FiClock />
                {new Date(lastResult.at).toLocaleString()}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
