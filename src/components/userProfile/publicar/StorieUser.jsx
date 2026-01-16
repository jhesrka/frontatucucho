import { useState, useRef } from "react";
import { FaHistory, FaPlusCircle } from "react-icons/fa";

import PublicarStorie from "./stories/PublicarStorie";
import MisHistorias from "./stories/MisHistorias";

const VIEWS = [
  {
    key: "storie",
    label: "Crear Historias",
    icon: <FaPlusCircle />,
    component: <PublicarStorie />,
  },
  {
    key: "list",
    label: "Mis Historias",
    icon: <FaHistory />,
    component: <MisHistorias />,
  },
];

function StorieUser() {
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
    <div className="flex flex-col bg-gray-50 min-h-screen max-w-screen mx-auto ">
      {/* Barra de navegación con scroll horizontal */}
      <div
        ref={scrollContainerRef}
        onMouseDown={handleMouseDown}
        className=" bg-white px-2 py-3 rounded-xl shadow-lg border-b max-w-3xl border-gray-200 flex items-center overflow-x-auto scroll-smooth snap-x snap-mandatory md:mx-auto"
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
                ${activeView === key ? "btn  " : "btn-cancelar"}`}
              style={{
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
        <div className=" bg-gray-50 rounded-xl shadow-sm py-4  md:p-6 ">
          {VIEWS.find(({ key }) => key === activeView)?.component}
        </div>
      </div>
    </div>
  );
}

export default StorieUser;
