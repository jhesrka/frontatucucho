import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useAuthBusiness } from "../../context/business/AuthBusiness";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";

const BusinessLogin = () => {
    const { register, handleSubmit, formState: { errors } } = useForm();
    const { loginBusiness, errorMessage, clearError } = useAuthBusiness();
    const navigate = useNavigate();
    const [showPassword, setShowPassword] = useState(false);

    useEffect(() => {
        if (errorMessage) {
            Swal.fire({
                icon: "error",
                title: "Error",
                text: errorMessage,
            });
            clearError();
        }
    }, [errorMessage, clearError]);

    const onSubmit = (data) => {
        loginBusiness(data, navigate);
    };

    return (
        <div
            className="min-h-screen flex items-center justify-center bg-cover bg-center w-full"
            style={{ backgroundImage: "url('/fondo.avif')" }}
        >
            <div className="bg-black/40 backdrop-blur-md p-8 rounded-2xl shadow-2xl w-[90%] max-w-md border border-white/10">
                <div className="text-center mb-8">
                    <h2 className="text-3xl font-bold text-white mb-2">Panel de Negocios</h2>
                    <p className="text-gray-300">Inicia sesión para gestionar tus pedidos</p>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-200 mb-1 pl-1">
                            Correo Electrónico
                        </label>
                        <div className="relative">
                            <input
                                type="email"
                                {...register("email", { required: true })}
                                className="w-full pl-10 pr-4 py-3 bg-white/10 border border-white/20 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-white placeholder-gray-400 outline-none transition-all hover:bg-white/20"
                                placeholder="tu@email.com"
                            />
                            <span className="absolute left-3 top-3.5 text-gray-400">📧</span>
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-200 mb-1 pl-1">
                            Contraseña
                        </label>
                        <div className="relative">
                            <input
                                type={showPassword ? "text" : "password"}
                                {...register("password", { required: true })}
                                className="w-full pl-10 pr-12 py-3 bg-white/10 border border-white/20 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-white placeholder-gray-400 outline-none transition-all hover:bg-white/20"
                                placeholder="••••••••"
                            />
                            <span className="absolute left-3 top-3.5 text-gray-400">🔒</span>
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-3 top-3.5 text-gray-400 hover:text-white transition-colors focus:outline-none"
                            >
                                {showPassword ? "👁️" : "👁️‍🗨️"}
                            </button>
                        </div>
                    </div>

                    <button
                        type="submit"
                        className="w-full py-3 px-4 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold rounded-lg shadow-md hover:shadow-lg transform transition-all duration-200 active:scale-95"
                    >
                        Ingresar
                    </button>
                </form>
            </div>
        </div>
    );
};

export default BusinessLogin;
