// src/pages/motorizado/components/misPedidos/MisPedidos.jsx
import { useEffect, useState } from "react";
import PedidosPendientes from "./PedidosPendientes";
import PedidosActivos from "./PedidosActivos";
import PedidosHistorial from "./PedidosHistorial";
import SwitchDisponibilidad from "./SwitchDisponibilidad";
import { usePedidoMotoStore } from "../../../../context/misPedidosStore/usePedidoMotoStore";

function MisPedidos() {
  const [activeSubTab, setActiveSubTab] = useState("pendientes");

  const initSocketListeners = usePedidoMotoStore((s) => s.initSocketListeners);
  const cargarPedidoPendiente = usePedidoMotoStore(
    (s) => s.cargarPedidoPendiente
  );
  const cargarPedidoActivo = usePedidoMotoStore((s) => s.cargarPedidoActivo);
  const infoMessage = usePedidoMotoStore((s) => s.infoMessage);
  const clearInfoMessage = usePedidoMotoStore((s) => s.clearInfoMessage);

  useEffect(() => {
    cargarEstadoMotorizado();
    initSocketListeners();
  }, []);

  useEffect(() => {
    if (activeSubTab === "pendientes") {
      cargarPedidoPendiente();
    } else if (activeSubTab === "activos") {
      cargarPedidoActivo();
    }
  }, [activeSubTab]);
  const cargarEstadoMotorizado = usePedidoMotoStore(
    (state) => state.cargarEstadoMotorizado
  );

  useEffect(() => {
    if (infoMessage) {
      const t = setTimeout(() => clearInfoMessage(), 2500);
      return () => clearTimeout(t);
    }
  }, [infoMessage]);

  const renderSubContent = () => {
    if (activeSubTab === "pendientes") return <PedidosPendientes />;
    if (activeSubTab === "activos") return <PedidosActivos />;
    if (activeSubTab === "historial") return <PedidosHistorial />;
    return <div className="text-center text-gray-500">Sin contenido</div>;
  };

  return (
    <div className="flex flex-col h-full">
      <div className="">
        {/* 🔥 SWITCH DE DISPONIBILIDAD */}
        <SwitchDisponibilidad />
      </div>

      <div className=" pb-2 flex-grow overflow-y-auto">
        {renderSubContent()}
      </div>

      {infoMessage && (
        <div className="text-center bg-yellow-200 text-yellow-800 py-2 px-4 rounded mb-3 animate-pulse">
          {infoMessage}
        </div>
      )}

      <div className="fixed bottom-0 left-0 right-0 max-w-sm mx-auto bg-white border-t p-2 z-40">
        <div className="flex overflow-x-auto whitespace-nowrap hide-scroll">
          {[
            { key: "pendientes", name: "Pendientes" },
            { key: "activos", name: "Activos" },
            { key: "historial", name: "Historial" },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveSubTab(tab.key)}
              className={`px-4 mx-1 py-2 text-sm rounded-md ${activeSubTab === tab.key
                  ? "btn bg-blue-900"
                  : "btn-cancelar "
                }`}
            >
              {tab.name}
            </button>
          ))}
        </div>
      </div>

      <style jsx="true">{`
        .hide-scroll::-webkit-scrollbar {
          display: none;
        }
        .hide-scroll {
          scrollbar-width: none;
        }
      `}</style>
    </div>
  );
}

export default MisPedidos;
