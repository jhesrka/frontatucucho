import { useState } from "react";
import SolicitudesAdmin from "./SolicitudesAdmin";
import FilterByDateRange from "./FilterByDateRange";
import ExportCSV from "./ExportCSV";
import FilterByStatus from "./FilterByStatus";
import { SearchRecharge } from "./SearchRecharge";
import DeleteOldRechargesButton from "./DeleteOldRechargesButton";
import SaldoUsuarios from "./saldo/SaldoUsuarios";
import EstadisticasSaldo from "./saldo/estadisticasSaldo";

const tabs = [
  { id: 1, label: "Solicitud de Recargas", component: SolicitudesAdmin },
  { id: 2, label: "Buscar Recargas", component: SearchRecharge },
  { id: 3, label: "Filtar por fechas Recargas", component: FilterByDateRange },
  { id: 4, label: "Filtrar por estado Recargas", component: FilterByStatus },
  { id: 5, label: "Exportar CSV Recargas", component: ExportCSV },
  { id: 6, label: "Eliminar Recargas", component: DeleteOldRechargesButton },
  { id: 7, label: "Billetera Opciones", component: SaldoUsuarios },
  { id: 8, label: "Estadisticas Recargas", component: EstadisticasSaldo },
];

function AdminBilletera() {
  const [activeTab, setActiveTab] = useState(1);

  const ActiveComponent = tabs.find((tab) => tab.id === activeTab)?.component;

  return (
    <div className="w-full min-h-dvh mx-auto p-6 bg-gradient-to-br from-slate-800 via-slate-950 to-slate-800 rounded shadow">
      <h1 className="text-3xl font-bold mb-6">
        Gestión de Recargas y Billetera{" "}
      </h1>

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

export default AdminBilletera;
