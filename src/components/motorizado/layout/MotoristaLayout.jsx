import React, { useEffect, useState } from "react";
import HeaderNav from "./HeaderNav";
import MisPedidos from "../views/MisPedidos/MisPedidos";
import MiBilletera from "../views/MiBilletera/MiBilletera";
import Perfil from "../views/Profile/Perfil";
import { useAuthMotorizadoLogin } from "../../../context/motorizado/AuthMotorizadoLogin";
import { capitalize } from "../../../utils/textUtils";

function MotoristaLayout() {
  const [activeTab, setActiveTab] = useState("pedidos");

  const { fetchMotorizadoFull, motorizadoFull, motorizadoFullStatus } =
    useAuthMotorizadoLogin();

  useEffect(() => {
    if (!motorizadoFull) {
      fetchMotorizadoFull();
    }
  }, [fetchMotorizadoFull, motorizadoFull]);

  const renderContent = () => {
    switch (activeTab) {
      case "pedidos":
        return <MisPedidos />;
      case "billetera":
        return <MiBilletera />;
      case "perfil":
        return <Perfil />;
      default:
        return <MisPedidos />;
    }
  };
  return (
    <div className="min-h-screen w-full bg-gray-100 flex flex-col">
      {/* HEADER GLOBAL */}
      <header className="w-full bg-white px-4 md:px-8 py-2 flex flex-col items-center border-b-2 sticky top-0 z-20 gap-3">
        <div>
          <img
            src="logo-atucucho.webp"
            alt="Logo"
            className="h-20 md:h-40 cursor-pointer"
            onClick={() => window.location.reload()}
          />
        </div>

        <div className="text-center">
          <h2 className="text-xl md:text-4xl font-bold text-gray-800">
            {motorizadoFullStatus === "resolved"
              ? `Bienvenido ${capitalize(motorizadoFull?.name)} ${capitalize(
                  motorizadoFull?.surname
                )}`
              : "Bienvenido"}
          </h2>
        </div>
      </header>

      {/* NAV */}
      <div className="w-full bg-gray-100 border-b sticky top-[64px] z-10 shadow-md">
        <HeaderNav activeTab={activeTab} setActiveTab={setActiveTab} />
      </div>

      {/* CONTENIDO */}
      <main className="flex-1 w-full px-4 md:px-8 py-4 overflow-y-auto hide-scroll">
        {renderContent()}
      </main>
    </div>
  );
}

export default MotoristaLayout;
