import { useState } from "react";

import UserList from "./indice/UserList";
import UserFullProfile from "./indice/UserFullProfile";
import UpdateUserAdmin from "./indice/UpdateUserAdmin";
import ChangeUserStatus from "./indice/ChangeUserStatus";
import NotifyUser from "./indice/NotifyUser";
import NotifyAllUsers from "./indice/NotifyAllUsers";

const tabs = [
  { id: 1, label: "Listar Usuarios", component: UserList },
  { id: 2, label: "Perfil Completo", component: UserFullProfile },
  { id: 3, label: "Actualizar Usuario", component: UpdateUserAdmin },
  { id: 4, label: "Cambiar Estado", component: ChangeUserStatus },
  { id: 5, label: "Enviar Notificación", component: NotifyUser },
  { id: 6, label: "Enviar Notificación Todos", component: NotifyAllUsers },
];

function AdminBilletera() {
  const [activeTab, setActiveTab] = useState(1);

  const ActiveComponent = tabs.find((tab) => tab.id === activeTab)?.component;

  return (
    <div className="w-full min-h-dvh mx-auto p-6 bg-gradient-to-br from-slate-800 via-slate-950 to-slate-800 rounded shadow">
      <h1 className="text-3xl font-bold mb-6">Gestión de Usuarios </h1>

      {/* Tabs */}
      <nav className="flex flex-wrap gap-2 mb-6 border-b border-gray-300">
        {tabs.map(({ id, label }) => (
          <button
            key={id}
            className={`py-2 px-4 text-sm font-medium rounded-t-md
              ${
                activeTab === id
                  ? "btn rounded-sm"
                  : "btn-cancelar rounded-sm"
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
