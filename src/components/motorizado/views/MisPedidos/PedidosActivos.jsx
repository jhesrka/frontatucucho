import PedidoTarjeta from "./PedidoTarjeta";
import { usePedidoMotoStore } from "../../../../context/misPedidosStore/usePedidoMotoStore";

function PedidosActivos() {
  const pedidoEnCurso = usePedidoMotoStore((s) => s.pedidoEnCurso);

  if (!pedidoEnCurso) {
    return <p className="text-center text-gray-500 mt-10">No tienes pedidos activos</p>;
  }

  return <PedidoTarjeta tipo="activos" pedido={pedidoEnCurso} />;
}

export default PedidosActivos;
