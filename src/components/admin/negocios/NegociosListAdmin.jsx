import { useState } from "react";
import NegociosAdminList from "./obtenerNegociosAdmin/NegociosAdminList";
import ProductosAdminList from "./productos/ProductosAdminList";

const tabs = [
  { id: 1, label: "Negocios", component:NegociosAdminList },
  { id: 2, label: "Productos", component:  ProductosAdminList },
];

function NegociosListAdmin() {
  const [activeTab, setActiveTab] = useState(1);

  const ActiveComponent = tabs.find((tab) => tab.id === activeTab)?.component;

  return (
    <div className="w-full min-h-dvh mx-auto p-6 bg-gradient-to-br from-slate-800 via-slate-950 to-slate-800 rounded shadow">
      <h1 className="text-3xl font-bold mb-6">Gestión de Negocios </h1>

      {/* Tabs */}
      <nav className="flex flex-wrap gap-2 mb-6 border-b border-gray-300">
        {tabs.map(({ id, label }) => (
          <button
            key={id}
            className={`py-2 px-4 text-sm font-medium rounded-t-md
              ${
                activeTab === id ? "btn rounded-sm" : "btn-cancelar rounded-sm"
              }`}
            onClick={() => setActiveTab(id)}
          >
            {label}
          </button>
        ))}
      </nav>

      {/* Render active tab component */}
      <div>
        {ActiveComponent ? <ActiveComponent /> : <p>Selecciona una pestaña</p>}
      </div>
    </div>
  );
}

export default NegociosListAdmin;

