import Swal from "sweetalert2";
import { useEffect } from "react";
import { usePedidoMotoStore } from "../../../../context/misPedidosStore/usePedidoMotoStore";

function SwitchDisponibilidad() {
  const {
    quiereTrabajar,
    cambiarDisponibilidad,
    loadingAction,
    errorAction,
    infoMessage,
    clearErrors,
    clearInfoMessage,
  } = usePedidoMotoStore();

  // 🔴 ERROR
  useEffect(() => {
    if (errorAction) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: errorAction,
        confirmButtonColor: "#d33",
      }).then(() => clearErrors());
    }
  }, [errorAction, clearErrors]);

  // 🟢 INFO / SUCCESS
  useEffect(() => {
    if (infoMessage) {
      Swal.fire({
        icon: "success",
        title: "Listo",
        text: infoMessage,
        timer: 1800,
        showConfirmButton: false,
      }).then(() => clearInfoMessage());
    }
  }, [infoMessage, clearInfoMessage]);

  return (
    <div className="bg-white p-3 rounded-lg shadow mb-4 flex justify-between items-center">
      <span className="text-sm font-medium">
        {quiereTrabajar ? "Disponible" : "No trabajando"}
      </span>

      <button
        onClick={cambiarDisponibilidad}
        disabled={loadingAction}
        className={`w-12 h-6 rounded-full transition relative ${
          quiereTrabajar ? "bg-green-500" : "bg-gray-300"
        } ${loadingAction ? "opacity-50 cursor-not-allowed" : ""}`}
      >
        <span
          className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition ${
            quiereTrabajar ? "translate-x-6" : ""
          }`}
        />
      </button>
    </div>
  );
}

export default SwitchDisponibilidad;
