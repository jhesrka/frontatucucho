import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaUtensils,
  FaClinicMedical,
  FaStore,
  FaTools,
  FaCouch,
  FaLaptop,
  FaDog,
  FaMusic,
  FaBoxes,
} from "react-icons/fa";
import { useCategorieUserStore } from "../context/CategorieUser";
import { CreatingPostAnimated } from "../utils";

const iconMap = {
  FaUtensils: <FaUtensils className="text-red-600" />,
  FaClinicMedical: <FaClinicMedical className="text-green-600" />,
  FaStore: <FaStore className="text-blue-600" />,
  FaTools: <FaTools className="text-yellow-600" />,
  FaCouch: <FaCouch className="text-purple-600" />,
  FaLaptop: <FaLaptop className="text-indigo-600" />,
  FaDog: <FaDog className="text-pink-600" />,
  FaMusic: <FaMusic className="text-teal-600" />,
  FaBoxes: <FaBoxes className="text-gray-600" />,
};

const Negocios = () => {
  const navigate = useNavigate();

  const { categorias, loadingCategorias, errorCategorias, getAllCategorias } =
    useCategorieUserStore();

  useEffect(() => {
    getAllCategorias();
  }, []);

  const handleCategoriaClick = (id) => {
    const ruta = `/categoria/${id}`;
    navigate(ruta);
  };

  return (
    <div className="min-h-screen bg-gray-100 p-4">
      {/* Banner */}
      <div
        onClick={() => alert("Ir a formulario para registrar negocio")}
        className="relative cursor-pointer rounded-xl overflow-hidden mb-10 shadow-lg hover:shadow-xl transition-shadow duration-300"
        style={{ height: 200 }}
      >
        <img
          src="https://images.unsplash.com/photo-1528605248644-14dd04022da1?auto=format&fit=crop&w=800&q=80"
          alt="Invitación registrar negocio"
          className="w-full h-full object-cover brightness-75"
        />
        <div className="absolute inset-0 flex flex-col justify-center items-center text-white px-6 text-center">
          <h2 className="text-2xl sm:text-3xl font-bold mb-2 drop-shadow-lg">
            ¿Tienes un negocio en tu barrios?
          </h2>
          <p className="text-base sm:text-lg drop-shadow-md">
            Regístralo gratis y llega a más personas de tu comunidad.
          </p>
        </div>
      </div>

      {/* Categorías */}
      <h3 className="text-xl sm:text-2xl font-semibold mb-6 text-gray-800">
        Explora categorías de negocios:
      </h3>

      {loadingCategorias && (
        <CreatingPostAnimated message="Cargando Categorias....."/>
      )}

      {errorCategorias && (
        <p className="text-center text-red-600">{errorCategorias}</p>
      )}

      {!loadingCategorias && !errorCategorias && categorias.length === 0 && (
        <p className="text-center text-gray-500">
          No hay categorías disponibles.
        </p>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
        {categorias.map(({ id, nombre, icono }) => (
          <button
            key={id}
            onClick={() => handleCategoriaClick(id)}
            className="bg-white rounded-xl p-5 shadow-md flex flex-col items-center text-center hover:shadow-xl transition-shadow duration-300"
          >
            <div className="mb-3 text-4xl sm:text-5xl">
              {<p>{icono}</p> || <FaBoxes className="text-gray-600" />}
            </div>
            <h4 className="text-lg sm:text-xl font-semibold mb-1 text-gray-900">
              {nombre}
            </h4>
          </button>
        ))}
      </div>
    </div>
  );
};

export default Negocios;
