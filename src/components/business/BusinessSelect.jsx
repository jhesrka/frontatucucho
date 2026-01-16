import React from "react";
import { useAuthBusiness } from "../../context/business/AuthBusiness";
import { useNavigate } from "react-router-dom";

const BusinessSelect = () => {
    const { negocios, selectBusiness, logoutBusiness } = useAuthBusiness();
    const navigate = useNavigate();

    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-gray-900 px-4 text-white">
            <div className="w-full max-w-4xl">
                <div className="flex justify-between items-center mb-8">
                    <h2 className="text-3xl font-bold">Selecciona tu Negocio</h2>
                    <button
                        onClick={() => logoutBusiness(navigate)}
                        className="text-red-400 hover:text-red-300 underline"
                    >
                        Cerrar Sesión
                    </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {negocios.map((negocio) => (
                        <div
                            key={negocio.id}
                            onClick={() => selectBusiness(negocio.id, navigate)}
                            className="bg-gray-800 rounded-xl overflow-hidden cursor-pointer hover:shadow-2xl hover:scale-105 transition-all duration-300 border border-gray-700 group flex flex-col"
                        >
                            <div className="h-48 bg-gray-700 relative overflow-hidden">
                                {negocio.imagenNegocio ? (
                                    <img
                                        src={negocio.imagenNegocio}
                                        alt={negocio.nombre}
                                        className="w-full h-full object-cover group-hover:opacity-100 opacity-90 transition-opacity"
                                    />
                                ) : (
                                    <div className="absolute inset-0 flex items-center justify-center text-4xl text-gray-500 group-hover:text-blue-400 transition-colors bg-gray-900">
                                        🏪
                                    </div>
                                )}
                                <div className="absolute top-2 right-2">
                                    <span className={`px-2 py-1 rounded text-xs font-bold shadow-md ${negocio.statusNegocio === 'ACTIVO' ? 'bg-green-600 text-white' : 'bg-yellow-600 text-white'
                                        }`}>
                                        {negocio.statusNegocio}
                                    </span>
                                </div>
                            </div>
                            <div className="p-5 flex-1 flex flex-col">
                                <h3 className="text-xl font-bold text-white mb-2 group-hover:text-blue-400 transition-colors truncate">{negocio.nombre}</h3>
                                <div className="mt-auto flex items-center justify-between text-sm text-gray-400 border-t border-gray-700 pt-3">
                                    <span className="flex items-center gap-1">
                                        💳 {negocio.modeloMonetizacion}
                                    </span>
                                    <span className="text-blue-400 font-semibold group-hover:translate-x-1 transition-transform">
                                        Gestionar →
                                    </span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default BusinessSelect;
