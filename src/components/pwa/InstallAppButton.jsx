import { useState } from "react";
import { usePWAInstall } from "../../hooks/usePWAInstall";
import { MdInstallMobile, MdIosShare, MdMoreVert } from "react-icons/md";
import { FaApple } from "react-icons/fa";
import { motion, AnimatePresence } from "framer-motion";

export const InstallAppButton = ({ className = "" }) => {
    const { isInstallable, isIOS, isMobile, isStandalone, installApp } = usePWAInstall();
    const [showIOSInstructions, setShowIOSInstructions] = useState(false);
    const [showAndroidInstructions, setShowAndroidInstructions] = useState(false);

    // Don't show if already installed (standalone)
    if (isStandalone) return null;

    // Show if installable OR if it's a mobile device (so we can show manual instructions if needed)
    if (!isInstallable && !isIOS && !isMobile) return null;

    const handleClick = () => {
        if (isIOS) {
            setShowIOSInstructions(true);
        } else if (isInstallable) {
            installApp();
        } else {
            // Fallback for Android/Mobile when "beforeinstallprompt" hasn't fired (e.g. valid PWA but prompt blocked or HTTP dev)
            setShowAndroidInstructions(true);
        }
    };

    return (
        <>
            <button
                onClick={handleClick}
                className={`flex items-center gap-2 px-4 py-2 bg-blue-950 text-white rounded-lg font-semibold shadow-md hover:bg-blue-900 transition-colors ${className}`}
            >
                {isIOS ? <FaApple className="text-xl" /> : <MdInstallMobile className="text-xl" />}
                <span>Instalar App</span>
            </button>

            {/* iOS Instructions Modal */}
            <AnimatePresence>
                {showIOSInstructions && (
                    <motion.div
                        className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black bg-opacity-60 p-4"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setShowIOSInstructions(false)}
                    >
                        <motion.div
                            className="bg-white rounded-xl p-6 w-full max-w-sm shadow-2xl relative"
                            initial={{ y: 100, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            exit={{ y: 100, opacity: 0 }}
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="text-lg font-bold text-gray-800">Instalar en iOS</h3>
                                <button
                                    onClick={() => setShowIOSInstructions(false)}
                                    className="text-gray-500 hover:text-gray-700 font-bold text-xl"
                                >
                                    &times;
                                </button>
                            </div>

                            <div className="space-y-4">
                                <div className="flex items-start gap-3">
                                    <div className="bg-gray-100 p-2 rounded-lg">
                                        <MdIosShare className="text-blue-500 text-2xl" />
                                    </div>
                                    <p className="text-sm text-gray-600">
                                        1. Toca el botón <span className="font-bold">Compartir</span> en la barra inferior de tu navegador.
                                    </p>
                                </div>

                                <div className="flex items-start gap-3">
                                    <div className="bg-gray-100 p-2 rounded-lg">
                                        <div className="w-6 h-6 border-2 border-gray-400 rounded flex items-center justify-center">
                                            <span className="text-xs font-bold text-gray-600">+</span>
                                        </div>
                                    </div>
                                    <p className="text-sm text-gray-600">
                                        2. Desliza hacia abajo y selecciona <span className="font-bold">"Agregar a inicio"</span>.
                                    </p>
                                </div>

                                <div className="mt-4 pt-4 border-t text-center">
                                    <button
                                        onClick={() => setShowIOSInstructions(false)}
                                        className="text-blue-600 font-semibold text-sm hover:underline"
                                    >
                                        Entendido
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Android/Chrome Instructions Modal (Fallback) */}
            <AnimatePresence>
                {showAndroidInstructions && (
                    <motion.div
                        className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black bg-opacity-60 p-4"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setShowAndroidInstructions(false)}
                    >
                        <motion.div
                            className="bg-white rounded-xl p-6 w-full max-w-sm shadow-2xl relative"
                            initial={{ y: 100, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            exit={{ y: 100, opacity: 0 }}
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="text-lg font-bold text-gray-800">Instalar App</h3>
                                <button
                                    onClick={() => setShowAndroidInstructions(false)}
                                    className="text-gray-500 hover:text-gray-700 font-bold text-xl"
                                >
                                    &times;
                                </button>
                            </div>

                            <p className="text-gray-600 text-sm mb-4">
                                Tu navegador no permite la instalación automática. Sigue estos pasos manuales:
                            </p>

                            <div className="space-y-4">
                                <div className="flex items-start gap-3">
                                    <div className="bg-gray-100 p-2 rounded-lg">
                                        <MdMoreVert className="text-gray-600 text-2xl" />
                                    </div>
                                    <p className="text-sm text-gray-600">
                                        1. Toca el menú de <span className="font-bold">tres puntos</span> en la esquina superior derecha.
                                    </p>
                                </div>

                                <div className="flex items-start gap-3">
                                    <div className="bg-gray-100 p-2 rounded-lg">
                                        <MdInstallMobile className="text-blue-500 text-2xl" />
                                    </div>
                                    <p className="text-sm text-gray-600">
                                        2. Selecciona <span className="font-bold">"Instalar aplicación"</span> o <span className="font-bold">"Agregar a la pantalla principal"</span>.
                                    </p>
                                </div>

                                <div className="mt-4 pt-4 border-t text-center">
                                    <button
                                        onClick={() => setShowAndroidInstructions(false)}
                                        className="text-blue-600 font-semibold text-sm hover:underline"
                                    >
                                        Entendido
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
};
