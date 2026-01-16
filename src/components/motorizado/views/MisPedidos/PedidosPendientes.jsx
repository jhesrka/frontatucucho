import { useEffect } from "react";
import Swal from "sweetalert2";
import { usePedidoMotoStore } from "../../../../context/misPedidosStore/usePedidoMotoStore";

function PedidosPendientes() {
  const {
    pedidoAsignado,
    aceptarPedido,
    rechazarPedido,
    loadingAction,
    errorAction,
    clearErrors,
    evaluacionExpirada,
    tiempoRestante,
  } = usePedidoMotoStore();

  const segundos = tiempoRestante ? Math.ceil(tiempoRestante / 1000) : null;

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

  if (evaluacionExpirada) {
    return (
      <p className="text-center text-gray-500 mt-10">
        El pedido ya no está disponible
      </p>
    );
  }

  if (!pedidoAsignado) {
    return (
      <p className="text-center text-gray-500 mt-10">
        No tienes pedidos pendientes
      </p>
    );
  }

  const percent = tiempoRestante ? (tiempoRestante / 60000) * 100 : 0;

  return (
    <div className="">
      <div className="bg-amber-50 border p-4 rounded-lg shadow">
        <h3 className="font-bold mb-2">Pedido: {pedidoAsignado.pedidoId}</h3>


        <div className="mb-3">
          <div className="h-2 bg-gray-300 rounded">
            <div
              className="h-full bg-orange-500"
              style={{ width: `${percent}%` }}
            />
          </div>
          <p className="text-center text-sm mt-1">
            {segundos ? `${segundos}s restantes` : ""}
          </p>
        </div>

        <div className="flex gap-3 justify-center">
          <button
            disabled={loadingAction}
            onClick={() => aceptarPedido(pedidoAsignado.pedidoId)}
            className="btn bg-green-600 disabled:opacity-50"
          >
            Aceptar
          </button>

          <button
            disabled={loadingAction}
            onClick={() => rechazarPedido(pedidoAsignado.pedidoId)}
            className="btn bg-red-600 disabled:opacity-50"
          >
            Rechazar
          </button>
        </div>
      </div>
    </div>
  );
}

export default PedidosPendientes;
