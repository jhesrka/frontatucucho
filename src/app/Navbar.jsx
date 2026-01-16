import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { useAuth } from "../context";
import { FaUserEdit, FaWallet } from "react-icons/fa";
import { MdImage, MdReceiptLong, MdSubscriptions } from "react-icons/md";
import { HiBriefcase } from "react-icons/hi";
import { UserProfileHeader } from "../components/userProfile/UserInfo";
import { motion, AnimatePresence } from "framer-motion";
import { NavbarIcons } from "../components/menu";
import { InstallAppButton } from "../components/pwa/InstallAppButton";

function Navbar() {
  const { user, logout } = useAuth();
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showConfirmLogout, setShowConfirmLogout] = useState(false);

  const profileMenuRef = useRef(null);
  const profileButtonRef = useRef(null);

  const toggleProfileMenu = () => {
    setShowProfileMenu((prev) => !prev);
  };

  // Cerrar menú al hacer clic fuera, presionar ESC, o hacer scroll
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (
        profileMenuRef.current &&
        !profileMenuRef.current.contains(e.target) &&
        profileButtonRef.current &&
        !profileButtonRef.current.contains(e.target)
      ) {
        setShowProfileMenu(false);
        setShowConfirmLogout(false);
      }
    };

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setShowProfileMenu(false);
        setShowConfirmLogout(false);
      }
    };

    const handleScroll = () => {
      setShowProfileMenu(false);
      setShowConfirmLogout(false);
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    window.addEventListener("scroll", handleScroll);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  // Bloquear scroll del body en móvil
  useEffect(() => {
    if (showProfileMenu && window.innerWidth < 768) {
      document.body.classList.add("overflow-hidden");
    } else {
      document.body.classList.remove("overflow-hidden");
    }
  }, [showProfileMenu]);

  return (
    <div className="sticky top-0 z-20 w-full bg-white  ">
      <div className="max-w-[1152px] mx-auto h-16 flex items-center justify-between px-4 relative shadow-bottom1">
        {/* Logo */}
        <div>
          <Link to="/">
            <img className="w-24" src="/logo-atucucho.webp" alt="Logo" />
          </Link>
        </div>

        {/* Iconos */}
        <NavbarIcons />

        {/* Foto de perfil */}
        <div className="relative">
          <button ref={profileButtonRef} onClick={toggleProfileMenu}>
            <img
              className="w-11 h-11 object-cover cursor-pointer border-[2px] rounded-full"
              src={user.photoperfil}
              alt="Usuario"
            />
          </button>
          {showProfileMenu && (
            <div className="absolute top-[52px] right-0 w-4 h-4 rotate-45 bg-white shadow-md border-t border-l z-50"></div>
          )}
        </div>

        {/* Menú perfil */}
        <AnimatePresence>
          {showProfileMenu && (
            <motion.div
              ref={profileMenuRef}
              className="absolute top-16 left-0 w-full md:max-w-[1152px] md:rounded-b-md bg-white shadow-bottom1  z-50"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <UserProfileHeader user={user} />

              <hr className="border-[1px] mt-2" />

              <div className="grid grid-cols-2 gap-3 md:flex md:flex-row md:justify-between px-4 py-3  md:space-y-0 md:space-x-6 text-gray-800 text-sm font-medium bg-gray-100">
                <Link
                  to="/perfil"
                  onClick={() => setShowProfileMenu(false)}
                  className="nav-link nav-link-items btn"
                >
                  <FaUserEdit />
                  <span>Perfil</span>
                </Link>
                <Link
                  to="/mi-suscription"
                  onClick={() => setShowProfileMenu(false)}
                  className="nav-link nav-link-items btn"
                >
                  <MdSubscriptions />
                  <span>Suscripcion</span>
                </Link>
                <Link
                  to="/saldo"
                  onClick={() => setShowProfileMenu(false)}
                  className="nav-link nav-link-items btn"
                >
                  <FaWallet />
                  <span>Saldo</span>
                </Link>
                <Link
                  to="/contenido"
                  onClick={() => setShowProfileMenu(false)}
                  className="nav-link nav-link-items btn"
                >
                  <MdImage />
                  <span>Contenido</span>
                </Link>
                <Link
                  to="/mi-negocio"
                  onClick={() => setShowProfileMenu(false)}
                  className="nav-link nav-link-items btn"
                >
                  <HiBriefcase />
                  <span>Mi negocio</span>
                </Link>
                <Link
                  to="/mis-pedidos"
                  onClick={() => setShowProfileMenu(false)}
                  className="nav-link nav-link-items btn"
                >
                  <MdReceiptLong />
                  <span>Mis pedidos</span>
                </Link>
              </div>

              <div className="px-4 py-2">
                <InstallAppButton className="w-full justify-center !bg-blue-600 hover:!bg-blue-700" />
              </div>

              <hr className="border-[1px] mb-2" />
              <div className="flex justify-center pt-2 pb-4">
                <button
                  className="btn bg-red-600"
                  onClick={() => setShowConfirmLogout(true)}
                >
                  Cerrar Sesión
                </button>
              </div>

              {/* Confirmación logout */}
              <AnimatePresence>
                {showConfirmLogout && (
                  <motion.div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    <motion.div
                      className="bg-white rounded-lg p-6 w-[90%] max-w-md shadow-lg"
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.8, opacity: 0 }}
                      transition={{
                        type: "spring",
                        stiffness: 300,
                        damping: 25,
                      }}
                    >
                      <h2 className="text-lg font-semibold mb-4 text-center">
                        ¿Estás seguro que deseas cerrar sesión?
                      </h2>
                      <div className="flex justify-center gap-4">
                        <button
                          onClick={() => {
                            logout();
                            setShowConfirmLogout(false);
                            setShowProfileMenu(false);
                          }}
                          className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-800"
                        >
                          Sí, cerrar sesión
                        </button>
                        <button
                          onClick={() => setShowConfirmLogout(false)}
                          className="bg-gray-300 text-gray-800 px-4 py-2 rounded hover:bg-gray-400"
                        >
                          Cancelar
                        </button>
                      </div>
                    </motion.div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export default Navbar;
