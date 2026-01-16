import { useEffect, useRef, useState } from "react";
import {
  CategoriasNegocios,
  Panel,
  NegociosListAdmin,
  Register,
  AdminUserManagement,
  AdminBilletera,
  PostsAdmin,
  DeliverySettingsAdmin,
} from "../components/admin";
import {
  FaTachometerAlt,
  FaRegNewspaper,
  FaUsers,
  FaWallet,
  FaBell,
  FaEnvelope,
  FaUser,
  FaBars,
  FaTimes,
  FaEye,
  FaEyeSlash,
  FaSignOutAlt,
  FaBolt,
  FaClipboardList,
  FaTags,
  FaStore,
} from "react-icons/fa";
import Swal from "sweetalert2";
import RegisterFormMotorizado from "../components/admin/registro/RegisterMotorizado";
import { useAuthAdmin } from "../context";
import OrderSettings from "../components/admin/dashboard/orders/OrderSettings"; // ✅ Import

const Dashboard = () => {
  const { logoutAdmin } = useAuthAdmin();

  const [activePage, setActivePage] = useState("Panel");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const menuRef = useRef(null);
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleNavClick = (label) => {
    if (label === "Registro") {
      setIsVerifying(true);
    } else {
      setIsVerifying(false); // Cancelar verificación si se sale de "Registro"
      setActivePage(label);
    }
    setSidebarOpen(false);
  };

  const CodigoVerificacion = () => {
    const [inputCode, setInputCode] = useState("");
    const [showCode, setShowCode] = useState(false);

    const handleVerify = () => {
      const correctCode = "123456";
      if (inputCode === correctCode) {
        Swal.fire("Acceso concedido", "", "success");
        setIsVerifying(false);
        setActivePage("Registro");
      } else {
        Swal.fire("Código incorrecto", "Intenta nuevamente", "error");
      }
    };

    return (
      <div
        className="min-h-dvh bg-cover bg-center px-4 py-10 flex flex-col items-center justify-center"
        style={{ backgroundImage: "url('/fondo.avif')" }}
      >
        <div className="flex flex-col justify-center items-center gap-4 bg-slate-500/35 p-4 rounded-2xl">
          <h2 className="text-lg font-bold text-white">
            Ingresa el código de verificación
          </h2>
          <div className="relative">
            <input
              type={showCode ? "text" : "password"}
              value={inputCode}
              onChange={(e) => setInputCode(e.target.value)}
              className="p-2 pr-10 rounded text-black"
              placeholder="Código"
            />
            <button
              type="button"
              onClick={() => setShowCode((prev) => !prev)}
              className="absolute right-2 top-2 text-gray-600"
            >
              {showCode ? <FaEyeSlash /> : <FaEye />}
            </button>
          </div>
          <button onClick={handleVerify} className="btn">
            Verificar
          </button>
        </div>
      </div>
    );
  };

  const navItems = [
    { label: "Panel", icon: FaTachometerAlt },
    { label: "Publicaciones", icon: FaRegNewspaper },
    { label: "Usuarios", icon: FaUsers },
    { label: "Recargas", icon: FaBolt }, // o FaMobileAlt si es recarga de móvil
    { label: "Registro", icon: FaClipboardList }, // si es “alta de usuarios”, usa FaUserPlus
    { label: "Categorias Negocios", icon: FaTags }, // o FaLayerGroup
    { label: "Negocios", icon: FaStore },
    { label: "Precios", icon: FaStore },
    { label: "Pedidos", icon: FaClipboardList }, // ✅ Nuevo Item
  ];
  const renderContent = () => {
    if (isVerifying) return <CodigoVerificacion />;

    switch (activePage) {
      case "Panel":
        return <Panel />;
      case "Publicaciones":
        return <PostsAdmin />;
      case "Usuarios":
        return <AdminUserManagement />;
      case "Recargas":
        return <AdminBilletera />;
      case "Registro":
        return <Register />;
      case "Categorias Negocios":
        return <CategoriasNegocios />;
      case "Negocios":
        return <NegociosListAdmin />;
      case "Precios":
        return <DeliverySettingsAdmin />;
      case "Pedidos": // ✅ Nueva view
        return <OrderSettings />;
      default:
        return <Panel />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-950 to-slate-600 text-gray-100 font-sans">
      <div className="flex">
        {sidebarOpen && (
          <div
            className="fixed inset-0 bg-black bg-opacity-50 z-40"
            onClick={() => setSidebarOpen(false)}
          />
        )}
        <aside
          className={`fixed z-50 top-0 left-0 h-screen w-64 bg-gradient-to-b from-gray-800 to-gray-900 p-6 space-y-6 shadow-xl transform ${sidebarOpen ? "translate-x-0" : "-translate-x-full"
            } md:translate-x-0 transition-transform duration-300 ease-in-out`}
        >
          <div className="flex items-center justify-between mb-6 md:mb-10">
            <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-wider">
              ATUCUCHO SHOP
            </h1>
            <button
              className="md:hidden text-gray-300"
              onClick={() => setSidebarOpen(false)}
            >
              <FaTimes className="w-6 h-6" />
            </button>
          </div>
          <nav className="space-y-4">
            {navItems.map(({ label, icon: Icon }) => (
              <button
                key={label}
                className={`flex items-center gap-4 w-full px-2 py-2 rounded-lg transition-colors hover:bg-purple-800/30 ${activePage === label ? "text-purple-400" : "text-gray-300"
                  }`}
                onClick={() => handleNavClick(label)}
              >
                <Icon className="w-5 h-5" />
                <span className="text-md font-semibold">{label}</span>
              </button>
            ))}
          </nav>
        </aside>

        <main className="flex-1 pt-0 md:ml-64 h-screen overflow-y-auto">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-6 bg-gradient-to-b from-gray-800 to-gray-900">
            <div className="flex items-center justify-between w-full sm:w-auto">
              <button
                className="md:hidden text-gray-300"
                onClick={() => setSidebarOpen(true)}
              >
                <FaBars className="w-6 h-6" />
              </button>
            </div>

            {/* USUARIO + MENSAJES */}
            <div className="relative flex items-center gap-6" ref={menuRef}>
              <FaEnvelope className="w-6 h-6 cursor-pointer hover:text-pink-400" />
              <FaBell className="w-6 h-6 cursor-pointer hover:text-yellow-400" />

              <FaUser
                onClick={() => setUserMenuOpen((prev) => !prev)}
                className="w-8 h-8 rounded-full bg-gray-700 p-1 text-white cursor-pointer hover:ring-2 hover:ring-purple-500"
              />

              {userMenuOpen && (
                <div className="absolute right-0 top-12 w-48 bg-white rounded-lg shadow-md border z-50 overflow-hidden text-sm text-gray-700">
                  <div className="px-4 py-3 border-b">Administrador</div>
                  <button
                    onClick={() => {
                      Swal.fire({
                        title: "¿Cerrar sesión?",
                        text: "Se cerrará tu sesión de administrador.",
                        icon: "warning",
                        showCancelButton: true,
                        confirmButtonColor: "#d33",
                        cancelButtonColor: "#3085d6",
                        confirmButtonText: "Sí, salir",
                        cancelButtonText: "Cancelar",
                      }).then((result) => {
                        if (result.isConfirmed) {
                          logoutAdmin();
                          window.location.href = "/admin";
                        }
                      });
                    }}
                    className="flex items-center w-full gap-2 px-4 py-2 hover:bg-red-100 text-red-600"
                  >
                    <FaSignOutAlt className="w-4 h-4" />
                    Cerrar sesión
                  </button>
                </div>
              )}
            </div>
          </div>

          <div>{renderContent()}</div>
        </main>
      </div>
    </div>
  );
};

export default Dashboard;
