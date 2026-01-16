import { useState, useEffect } from "react";
import Swal from "sweetalert2";
import { useUserAdminStore } from "../../../../context";
import { FaWhatsapp, FaEnvelope } from "react-icons/fa";
import { FiCopy } from "react-icons/fi";
import { capitalize, CreatingPostAnimated } from "../../../../utils";

function UserFullProfile() {
  const statusColors = {
    DELETED: "text-white bg-red-500",
    BANNED: "text-white bg-yellow-500 ",
    ACTIVE: "text-white bg-green-500 ",
    INACTIVE: "text-white bg-gray-500",
  };
  const {
    user,
    getUserFullProfileLoading,
    getUserFullProfileError,
    getUserFullProfile,
    clearGetUserFullProfileError,
  } = useUserAdminStore();
  const [userId, setUserId] = useState("");

  useEffect(() => {
    if (getUserFullProfileError) {
      Swal.fire({
        title: "Error",
        text: getUserFullProfileError,
        icon: "error",
        confirmButtonText: "Entendido",
        customClass: {
          confirmButton: "btn",
        },
        buttonsStyling: false,
      }).then(() => {
        clearGetUserFullProfileError();
      });
    }
  }, [getUserFullProfileError, clearGetUserFullProfileError]);

  const handleFetch = async (e) => {
    e.preventDefault();
    if (!userId.trim()) {
      Swal.fire(
        "Atención",
        "Por favor ingresa un ID de usuario válido.",
        "warning"
      );
      return;
    }
    await getUserFullProfile(userId.trim());
  };

  const handleCopyToClipboard = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      Swal.fire({
        toast: true,
        position: "top-end",
        icon: "success",
        title: "ID copiado al portapapeles",
        showConfirmButton: false,
        timer: 1500,
        timerProgressBar: true,
      });
    } catch (err) {
      Swal.fire("Error", "No se pudo copiar el ID", "error");
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h2 className="text-2xl font-bold text-white mb-6 text-center">
        Perfil completo del usuario
      </h2>

      <form
        onSubmit={handleFetch}
        className="mb-6 flex flex-col sm:flex-row items-center gap-4"
      >
        <input
          type="text"
          placeholder="ID del usuario"
          value={userId}
          onChange={(e) => setUserId(e.target.value)}
          className="w-full sm:w-auto flex-grow border border-gray-300 rounded-lg px-4 py-2 text-gray-900"
          disabled={getUserFullProfileLoading}
        />
        <button
          type="submit"
          disabled={getUserFullProfileLoading}
          className="btn"
        >
          {getUserFullProfileLoading ? "Cargando..." : "Buscar"}
        </button>
      </form>

      {getUserFullProfileLoading && (
        <CreatingPostAnimated
          message="Cargando Perfil..."
          textColor="text-white"
        />
      )}

      {user && (
        <div className="bg-white border border-gray-200 rounded-xl shadow-md p-6 space-y-6">
          {/* Datos personales */}
          <div className="flex flex-col sm:flex-row items-center gap-6">
            {user.photoperfil && (
              <img
                src={user.photoperfil}
                alt="Foto de perfil"
                className="w-32 h-32 rounded-full object-cover border-4 border-blue-950"
              />
            )}
            <div className="grid grid-cols-2 text-center sm:text-left gap-2 space-x-4">
              <h3 className="text-2xl font-bold text-gray-800 col-span-2">
                {capitalize(user.name)} {capitalize(user.surname)}
              </h3>

              <p className="text-sm text-gray-600 flex items-center gap-2">
                <span className="font-semibold">ID:</span>{" "}
                <span>{user.id}</span>
                <FiCopy
                  className="cursor-pointer text-gray-400 hover:text-gray-700"
                  title="Copiar ID"
                  onClick={() => handleCopyToClipboard(user.id)}
                />
              </p>

              <p className="text-sm text-gray-600">
                <span className="font-semibold">Estado:</span>{" "}
                <span
                  className={`px-2 py-1 rounded font-semibold uppercase ${
                    statusColors[user.status] || "text-gray-600 bg-gray-100"
                  }`}
                >
                  {user.status}
                </span>
              </p>

              <p className="text-sm text-gray-600">
                <span className="font-semibold">Cumpleaños:</span>{" "}
                <span>{user.birthday}</span>
              </p>

              <p className="text-sm text-gray-600">
                <span className="font-semibold">Registrado:</span>{" "}
                <span>{new Date(user.createdAt).toLocaleDateString()}</span>
              </p>

              <div className="flex gap-4 mt-2 justify-center sm:justify-start col-span-2">
                <a
                  href={`https://wa.me/593${user.whatsapp?.replace(/^0/, "")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-green-600 hover:underline"
                >
                  <FaWhatsapp /> {user.whatsapp}
                </a>
                <a
                  href={`mailto:${user.email}`}
                  className="inline-flex items-center gap-2 text-blue-600 hover:underline"
                >
                  <FaEnvelope /> {user.email}
                </a>
              </div>
            </div>
          </div>

          {/* Conteo de entidades */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <SectionCard title="Posts" counts={user.postCounts} colors="blue" />
            <SectionCard
              title="Stories"
              counts={user.storieCounts}
              colors="green"
            />
            <SectionCard
              title="Negocios"
              counts={user.negocioCounts}
              colors="purple"
            />
            <SectionCard
              title="Productos"
              counts={user.productoCounts}
              colors="pink"
            />
          </div>
        </div>
      )}
    </div>
  );
}

function SectionCard({ title, counts, colors }) {
  const colorMap = {
    blue: "bg-blue-100 text-blue-800",
    green: "bg-green-100 text-green-800",
    purple: "bg-purple-100 text-purple-800",
    pink: "bg-pink-100 text-pink-800",
  };

  return (
    <div className="bg-gray-50 rounded-lg p-4 shadow-sm border border-gray-200">
      <h4 className="text-md font-semibold text-gray-700 mb-2">{title}</h4>
      <ul className="grid grid-cols-2 gap-2 text-sm">
        {Object.entries(counts || {}).map(([key, value]) => (
          <li key={key} className="flex justify-between">
            <span className="capitalize text-gray-600">{key}</span>
            <span
              className={`px-2 py-0.5 rounded-full text-xs font-medium ${colorMap[colors]}`}
            >
              {value}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default UserFullProfile;
