import { useState, useEffect } from "react";
import { usePWAInstall } from "../../hooks/usePWAInstall";
import { MdInstallMobile, MdIosShare, MdMoreVert } from "react-icons/md";
import { FaApple } from "react-icons/fa";
import { motion, AnimatePresence } from "framer-motion";
import { IoClose } from "react-icons/io5";

export const InstallPromptModal = () => {
    const { isInstallable, isIOS, isMobile, isStandalone, installApp } = usePWAInstall();
    const [show, setShow] = useState(false);
    const [showIOSInstructions, setShowIOSInstructions] = useState(false);
    const [showAndroidInstructions, setShowAndroidInstructions] = useState(false);

    useEffect(() => {
        // Check if previously dismissed
        const dismissed = localStorage.getItem("pwa-install-dismissed");

        if (isStandalone) {
            setShow(false);
            return;
        }

        // Show after a delay if installable OR if it's a mobile device (for fallback instructions)
        // This ensures the modal appears on mobile dev environments even if "beforeinstallprompt" fails.
        if ((isInstallable || isMobile) && !dismissed) {
            const timer = setTimeout(() => setShow(true), 4000);
            return () => clearTimeout(timer);
        }
    }, [isInstallable, isIOS, isMobile, isStandalone]);

    const handleInstall = () => {
        if (isIOS) {
            setShowIOSInstructions(true);
            setShow(false);
        } else if (isInstallable) {
            installApp();
            setShow(false);
        } else {
            // Fallback for Android/Mobile when prompt is unavailable
            setShowAndroidInstructions(true);
            setShow(false);
        }
    };

    const handleDismiss = () => {
        setShow(false);
        localStorage.setItem("pwa-install-dismissed", "true");
    };

    if (isStandalone) return null;

    return (
        <>
            <AnimatePresence>
                {show && !showIOSInstructions && !showAndroidInstructions && (
                    <motion.div
                        initial={{ y: 100, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: 100, opacity: 0 }}
                        className="fixed bottom-4 left-4 right-4 z-50 bg-white rounded-xl shadow-2xl p-4 border border-gray-100 max-w-md mx-auto"
                    >
                        <div className="flex items-start justify-between">
                            <div className="flex-1">
                                <h3 className="font-bold text-gray-900 flex items-center gap-2">
                                    {isIOS ? <FaApple /> : <MdInstallMobile className="text-blue-600" />}
                                    Instalar Atucucho Shop
                                </h3>
                                <p className="text-sm text-gray-600 mt-1">
                                    Agrega la app a tu inicio para una mejor experiencia.
                                </p>
                            </div>
                            <button
                                onClick={handleDismiss}
                                className="text-gray-400 hover:text-gray-600 p-1"
                            >
                                <IoClose size={20} />
                            </button>
                        </div>
                        <div className="mt-4 flex gap-3">
                            <button
                                onClick={handleDismiss}
                                className="flex-1 px-4 py-2 text-sm font-medium text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200"
                            >
                                Ahora no
                            </button>
                            <button
                                onClick={handleInstall}
                                className="flex-1 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 shadow-md"
                            >
                                Instalar
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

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
                                        1. Toca el botón <span className="font-bold">Compartir</span> en
                                        la barra inferior de tu navegador.
                                    </p>
                                </div>

                                <div className="flex items-start gap-3">
                                    <div className="bg-gray-100 p-2 rounded-lg">
                                        <div className="w-6 h-6 border-2 border-gray-400 rounded flex items-center justify-center">
                                            <span className="text-xs font-bold text-gray-600">+</span>
                                        </div>
                                    </div>
                                    <p className="text-sm text-gray-600">
                                        2. Desliza hacia abajo y selecciona{" "}
                                        <span className="font-bold">"Agregar a inicio"</span>.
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

            {/* Android Fallback Instructions */}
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
