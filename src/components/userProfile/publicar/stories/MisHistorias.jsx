import { useEffect, useState } from "react";
import { useStorie } from "../../../../context";
import { CreatingPostAnimated } from "../../../../utils";
import { FaCrown } from "react-icons/fa";
import { MdVerified } from "react-icons/md";

function MisHistorias() {
  const { getStoriesByUser, storiesByUser, loadingGetByUser, errorGetByUser } =
    useStorie();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalImage, setModalImage] = useState(null);

  useEffect(() => {
    getStoriesByUser();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openModal = (img) => {
    setModalImage(img);
    setIsModalOpen(true);
  };

  const closeModal = (e) => {
    if (!e || e.target === e.currentTarget) {
      setIsModalOpen(false);
      setModalImage(null);
    }
  };

  if (loadingGetByUser) {
    return <CreatingPostAnimated message="Cargando historias..." />;
  }

  if (errorGetByUser) {
    return <p className="text-center text-red-500 py-4">{errorGetByUser}</p>;
  }

  if (!storiesByUser || storiesByUser.length === 0) {
    return (
      <div className="text-center text-gray-500 py-8">
        No has publicado ninguna historia aún.
      </div>
    );
  }

  return (
    <div className="container mx-auto md:px-2 py-4">
      <h1 className="text-2xl font-bold mb-6">Mis Historias</h1>

      <div className="space-y-6">
        {storiesByUser.map((story) => {
          const fechaPublicada = new Date(story.createdAt);
          const fechaExpira = new Date(story.expires_at);

          const ahora = new Date();
          const msPerDay = 1000 * 60 * 60 * 24;
          const msRestantes = fechaExpira.getTime() - ahora.getTime();

          // Estados de vencimiento
          const vencida = msRestantes <= 0;
          const venceHoy = msRestantes > 0 && msRestantes < msPerDay;
          // Días restantes con redondeo hacia abajo para días completos
          const diasRestantes = Math.max(0, Math.floor(msRestantes / msPerDay));

          return (
            <div
              key={story.id}
              className="w-full max-w-2xl mx-auto bg-white rounded-lg shadow-md overflow-hidden border border-gray-300"
            >
              {/* Encabezado */}
              <div className="flex justify-evenly items-center px-4 py-3 bg-gray-100">
                <div className="flex items-center gap-2">
                  <span className="px-3 py-1 text-xs rounded-3xl btn bg-purple-800 text-purple-100 flex items-center gap-1">
                    <FaCrown className="text-yellow-400 text-sm" />
                    Premium
                  </span>
                </div>
                <span className="px-3 py-1 text-xs rounded-3xl btn bg-blue-800 text-blue-100 flex items-center gap-1">
                  <MdVerified className="text-yellow-400 text-sm" />
                  {story.statusStorie}
                </span>
              </div>

              {/* Contador / aviso */}
              <div className="p-2">
                <p
                  className={`text-center text-md font-semibold ${
                    vencida ? "text-red-600" : "text-purple-800"
                  }`}
                >
                  {vencida
                    ? "Expirada"
                    : venceHoy
                    ? "Vence hoy"
                    : `Vence en ${diasRestantes} día${
                        diasRestantes !== 1 ? "s" : ""
                      }`}
                </p>
              </div>

              {/* Imagen */}
              <div className="relative">
                <img
                  src={story.imgstorie}
                  alt="Historia"
                  className="object-cover w-full h-80 cursor-pointer"
                  onClick={() => openModal(story.imgstorie)}
                />
              </div>

              {/* Descripción */}
              <div className="px-4 py-4 text-sm text-gray-700 break-words">
                <p className="whitespace-pre-line leading-relaxed">
                  {story.description}
                </p>
              </div>

              {/* Fechas */}
              <div className="flex justify-evenly bg-gray-100 text-center py-4 px-1 gap-2 text-gray-500 text-sm">
                <div className="flex btn bg-white text-green-600 gap-2">
                  Inicio:{" "}
                  <span className="font-medium text-blue-950">
                    {fechaPublicada.toLocaleDateString("es-EC", {
                      year: "numeric",
                      month: "2-digit",
                      day: "2-digit",
                    })}
                  </span>
                  <span>
                    {fechaPublicada.toLocaleTimeString("es-EC", {
                      hour: "2-digit",
                      minute: "2-digit",
                      hour12: false,
                    })}
                  </span>
                </div>
                <div className="flex btn bg-white gap-2 text-red-600">
                  Fin:{" "}
                  <span className="font-medium text-blue-950">
                    {fechaExpira.toLocaleDateString("es-EC", {
                      year: "numeric",
                      month: "2-digit",
                      day: "2-digit",
                    })}
                  </span>
                  <span>
                    {fechaExpira.toLocaleTimeString("es-EC", {
                      hour: "2-digit",
                      minute: "2-digit",
                      hour12: false,
                    })}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal de imagen ampliada */}
      {isModalOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-60 flex justify-center items-center z-50"
          onClick={closeModal}
        >
          <div className="relative">
            <img
              src={modalImage}
              alt="Imagen ampliada"
              className="max-w-full max-h-screen object-contain"
            />
            <button
              onClick={closeModal}
              className="absolute top-2 right-2 text-xl font-extrabold btn-cancelar"
            >
              X
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default MisHistorias;
