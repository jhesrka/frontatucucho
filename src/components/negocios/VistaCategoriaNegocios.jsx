import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { FaArrowLeft, FaUtensils } from "react-icons/fa";
import { useNegocio } from "../../context/useNegocio";
import { capitalize, CreatingPostAnimated } from "../../utils";

const VistaCategoriaNegocios = () => {
  const navigate = useNavigate();
  const { categoriaId } = useParams();

  const { negocios, loading, error, getNegociosByCategoria } = useNegocio();

  const [bannerImagen, setBannerImagen] = useState(
    "https://images.unsplash.com/photo-1498654896293-37aacf113fd9?auto=format&fit=crop&w=900&q=80"
  );

  useEffect(() => {
    if (categoriaId) {
      getNegociosByCategoria(categoriaId);
    }
  }, [categoriaId]);

  // Elegir imagen aleatoria de los negocios
  useEffect(() => {
    if (negocios.length > 0) {
      const negociosConImagen = negocios.filter((n) => n.imagenUrl);
      if (negociosConImagen.length > 0) {
        const randomIndex = Math.floor(
          Math.random() * negociosConImagen.length
        );
        setBannerImagen(negociosConImagen[randomIndex].imagenUrl);
      }
    }
  }, [negocios]);

  const nombreCategoria = "Negocios";

  return (
    <div className="min-h-screen bg-gray-100 p-4">
      {/* Banner */}
      <div
        className="relative rounded-xl overflow-hidden mb-8 shadow-lg "
        style={{ height: 180 }}
      >
        <img
        
          src={bannerImagen}
          alt={nombreCategoria}
          className="w-full h-full object-cover brightness-75"
        />
        <div className="absolute inset-0 flex flex-col justify-center items-center text-white text-center px-6">
          <FaUtensils className="text-5xl mb-2 text-red-600" />
          <h2 className="text-3xl font-bold drop-shadow-lg">
            {nombreCategoria}
          </h2>
          <p className="mt-1 text-lg drop-shadow-md">
            Encuentra los mejores negocios en esta categoría.
          </p>
        </div>
      </div>

      {/* Botón Volver */}
      <div className="flex w-full justify-end px-4">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center mb-4 text-blue-600 hover:text-blue-800"
        >
          <FaArrowLeft className="mr-2" /> Volver
        </button>
      </div>

      {/* Mensajes de estado */}
      {loading && <CreatingPostAnimated message="Cargando Negocios" />}
      {error && (
        <p className="text-center text-red-600 font-semibold">{error}</p>
      )}
      {!loading && negocios.length === 0 && !error && (
        <p className="text-center text-gray-500">
          No hay negocios disponibles en esta categoría.
        </p>
      )}

      {/* Lista de negocios */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
        {negocios.map(({ id, nombre, descripcion, imagenUrl }) => (
          <div
            key={id}
            onClick={() => navigate(`/negocio/${id}`)}
            className="bg-white rounded-xl shadow-md overflow-hidden cursor-pointer hover:shadow-xl transition-shadow duration-300 text-center"
          >
            <img
              src={
                imagenUrl ||
                "https://via.placeholder.com/600x240?text=Sin+imagen"
              }
              alt={nombre}
              className="w-full aspect-video object-cover"
            />
            <div className="p-4">
              <h4 className="text-lg font-semibold mb-1 text-gray-900 capitalize">
                {nombre}
              </h4>
              <p className="text-gray-600 text-sm">{capitalize(descripcion)}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default VistaCategoriaNegocios;
