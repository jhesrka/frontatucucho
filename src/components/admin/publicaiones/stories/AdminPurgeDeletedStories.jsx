// src/components/admin/AdminPurgeDeletedStories.jsx
import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import { useStorie } from "../../../../context";
import { FiTrash2, FiClock, FiCheck } from "react-icons/fi";

export default function AdminPurgeDeletedStories() {
  const {
    adminPurgeDeletedStories,
    loadingAdminPurge,
    errorAdminPurge,
    clearErrorAdminPurge,
  } = useStorie();

  const [lastResult, setLastResult] = useState(null); // { deletedCount, at }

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
      title: "¿Purgar historias eliminadas?",
      text: "Se borrarán permanentemente las historias en estado DELETED con más de 3 días.",
      showCancelButton: true,
      confirmButtonText: "Sí, purgar",
      cancelButtonText: "Cancelar",
    });

    if (!isConfirmed) return;

    try {
      const data = await adminPurgeDeletedStories(); // { deletedCount }
      const deleted = data?.deletedCount ?? 0;

      setLastResult({ deletedCount: deleted, at: new Date() });

      if (deleted > 0) {
        Swal.fire({
          icon: "success",
          title: "Purga completada",
          text: `Se eliminaron ${deleted} historias.`,
          timer: 1400,
          showConfirmButton: false,
        });
      } else {
        Swal.fire({
          icon: "info",
          title: "Sin cambios",
          text: "No había historias para purgar.",
          timer: 1300,
          showConfirmButton: false,
        });
      }
    } catch {}
  };

  return (
    <div className="flex flex-col justify-end items-center">
      <div className="flex flex-col items-center justify-end md:flex-row md:items-end gap-3 py-3">
        <div className=" ">
            <p>Purgar Historias mayores a 3 dias</p>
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

      {lastResult && (
        <div className="px-5 pb-5">
          <div className="bg-slate-50 border rounded-lg p-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <FiCheck className="text-emerald-600" />
              <span className="text-slate-700 text-sm">
                Eliminadas: <b>{lastResult.deletedCount}</b>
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
  );
}
