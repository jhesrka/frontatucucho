import { useState, useRef } from "react";
import {
  FaMoneyCheckAlt,
  FaHistory,
  FaCheckCircle,
  FaCalendarAlt,
} from "react-icons/fa";

import Billetera from "./wallet/Billetera";
import CreateRechargeForm from "./wallet/CreateRechargeForm";
import RecargaList from "./wallet/RecargaList";
import FiltroPorEstadoConPaginacion from "./wallet/FiltroPorEstado";
import FiltroPorFechas from "./wallet/FiltroPorFechas";
import SubscriptionPlans from "./suscrptions/SubscriptionPlans ";

const VIEWS = [
  {
    key: "form",
    label: "Recargar Saldo",
    icon: <FaMoneyCheckAlt className="text-xl" />,
    component: <CreateRechargeForm />,
  },
  {
    key: "list",
    label: "Historial",
    icon: <FaHistory className="text-xl" />,
    component: <RecargaList />,
  },
  {
    key: "estado",
    label: "Filtrar Estado",
    icon: <FaCheckCircle className="text-xl" />,
    component: <FiltroPorEstadoConPaginacion />,
  },
  {
    key: "fecha",
    label: "Filtrar Fechas",
    icon: <FaCalendarAlt className="text-xl" />,
    component: <FiltroPorFechas />,
  },
];

function UserSaldo() {
  const [activeView, setActiveView] = useState(VIEWS[0].key);
  const scrollContainerRef = useRef(null);

  const handleMouseDown = (e) => {
    const container = scrollContainerRef.current;
    const startX = e.pageX - container.offsetLeft;
    const scrollLeft = container.scrollLeft;

    const handleMouseMove = (e) => {
      const x = e.pageX - container.offsetLeft;
      const walk = (x - startX) * 2;
      container.scrollLeft = scrollLeft - walk;
    };

    const handleMouseUp = () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
    };

    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);
  };

  return (
    <div className="flex flex-col bg-gray-50 min-h-screen max-w-screen mx-auto">
      {/* Encabezado con billetera */}
      <div className="px-4 pt-6 pb-2">
        <Billetera />
      </div>
    

      {/* Barra de navegación con scroll horizontal */}
      <div
        ref={scrollContainerRef}
        onMouseDown={handleMouseDown}
        className=" bg-white px-4 py-5 rounded-xl shadow-lg border-b max-w-3xl border-gray-200 flex items-center overflow-x-auto scroll-smooth snap-x snap-mandatory md:mx-auto"
        style={{
          scrollbarWidth: "none",
          msOverflowStyle: "none",
          WebkitOverflowScrolling: "touch",
          cursor: "grab",
        }}
        onMouseLeave={() => {
          if (scrollContainerRef.current) {
            scrollContainerRef.current.style.cursor = "grab";
          }
        }}
      >
        <div className="flex space-x-3 min-w-max ">
          {VIEWS.map(({ key, label, icon }) => (
            <button
              key={key}
              onClick={() => setActiveView(key)}
              className={`flex items-center justify-center px-4  rounded-xl transition-all duration-200 transform hover:scale-105 active:scale-95 snap-start
                ${activeView === key ? "btn" : "btn-cancelar"}`}
              style={{
                minWidth: "120px",
                minHeight: "60px",
                flexShrink: 0,
              }}
            >
              {icon}
              <span className="text-sm font-medium whitespace-nowrap mt-1">
                {label}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Contenido principal */}
      <div className="flex-1  overflow-y-auto bg-gray-50">
        <div className=" bg-gray-50 rounded-xl shadow-sm py-4 px-2 md:p-6 ">
          {VIEWS.find(({ key }) => key === activeView)?.component}
        </div>
      </div>
    </div>
  );
}

export default UserSaldo;
