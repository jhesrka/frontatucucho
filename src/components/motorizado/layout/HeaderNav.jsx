// src/components/layout/HeaderNav.jsx
import React from 'react';

// Ahora recibimos las props 'activeTab' y 'setActiveTab'
function HeaderNav({ activeTab, setActiveTab }) {
    
    const tabs = [
        { name: 'Mis Pedidos', key: 'pedidos' },
        { name: 'Mi Billetera', key: 'billetera' },
        { name: 'Perfil', key: 'perfil' },
    ];

    return (
        <div className="flex justify-around bg-white px-2 py-5 border-b border-gray-200 sticky top-0 z-10">
            {tabs.map((tab) => (
                <button
                    key={tab.key}
                    // CONEXIÓN 2: Al hacer clic, se llama a la función pasada por prop
                    onClick={() => setActiveTab(tab.key)}
                    className={`px-4 py-2 text-sm font-semibold rounded-lg transition-colors duration-200 
                      ${activeTab === tab.key
                        ? 'btn' // Estilo Activo
                        : 'btn-cancelar' // Estilo Inactivo
                    }`
                    }
                >
                    {tab.name}
                </button>
            ))}
        </div>
    )
}

export default HeaderNav;