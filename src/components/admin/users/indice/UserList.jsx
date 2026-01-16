import { useEffect } from "react";
import Swal from "sweetalert2";
import { useUserAdminStore } from "../../../../context";
import { CreatingPostAnimated } from "../../../../utils";
import UserSearch from "./UserSearch";
import UserFilterStatus from "./UserFilterStatus";
import ExportUsersCSV from "./ExportUsersCSV";
import { FiCopy } from "react-icons/fi";
import { FaWhatsapp } from "react-icons/fa";

function UserList() {
  const {
    users,
    fetchAllUsersLoading,
    fetchAllUsers,
    currentPage,
    totalPages,
    fetchAllUsersError,
    clearFetchAllUsersError,
    searchUsersLoading,
    filterUsersByStatusLoading,
    exportUsersToCSVLoading,
  } = useUserAdminStore();

  useEffect(() => {
    fetchAllUsers(1); // Carga la página inicial
  }, []);

  const handleNext = () => {
    if (currentPage < totalPages) {
      fetchAllUsers(currentPage + 1);
    }
  };

  const handlePrevious = () => {
    if (currentPage > 1) {
      fetchAllUsers(currentPage - 1);
    }
  };

  // Mostrar error con Swal
  if (fetchAllUsersError) {
    Swal.fire("Error", fetchAllUsersError, "error");
    clearFetchAllUsersError();
  }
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
    <>
      <div className="flex justify-end mt-2 mb-4 gap-4">
        <button
          onClick={() => fetchAllUsers(1)}
          className="bg-green-600 hover:bg-green-700 btn"
          disabled={fetchAllUsersLoading}
        >
          {fetchAllUsersLoading ? "Recargando..." : "Recargar usuarios"}
        </button>
        <ExportUsersCSV />
      </div>
      <div className="grid grid-cols-3 gap-10">
        <div className="col-span-2">
          <UserSearch />
        </div>
        <UserFilterStatus />
      </div>

      <div>
        <h2 className="text-xl font-semibold mb-4">Listado de Usuarios</h2>

        {fetchAllUsersLoading && (
          <CreatingPostAnimated
            message="Cargando Lista de Usuario...."
            textColor="text-white"
          />
        )}
        {searchUsersLoading && (
          <CreatingPostAnimated
            message="Buscando Usuario...."
            textColor="text-white"
          />
        )}
        {filterUsersByStatusLoading && (
          <CreatingPostAnimated
            message="Filtrando Usuario...."
            textColor="text-white"
          />
        )}
        {exportUsersToCSVLoading && (
          <CreatingPostAnimated
            message="Filtrando Usuario...."
            textColor="text-white"
          />
        )}

        {!fetchAllUsersLoading && users.length === 0 && (
          <p>No hay usuarios registrados.</p>
        )}

        {!fetchAllUsersLoading && users.length > 0 && (
          <>
            <table className="table-auto w-full border-collapse border border-gray-300">
              <thead>
                <tr className="bg-blue-950">
                  <th className="border border-gray-300 px-4 py-2">Id</th>
                  <th className="border border-gray-300 px-4 py-2">Whatsapp</th>
                  <th className="border border-gray-300 px-4 py-2">Nombre</th>
                  <th className="border border-gray-300 px-4 py-2">Apellido</th>
                  <th className="border border-gray-300 px-4 py-2">Email</th>
                  <th className="border border-gray-300 px-4 py-2">Estado</th>
                </tr>
              </thead>
              <tbody>
                {users.map(({ id, whatsapp, name, surname, email, status }) => (
                  <tr
                    key={id}
                    className="text-gray-500 hover:bg-blue-950 hover:text-white"
                  >
                    <td className="border border-gray-300 px-4 py-2">
                      <div className="flex items-center justify-between gap-2">
                        <span>{id}</span>
                        <FiCopy
                          className="cursor-pointer text-gray-400 hover:text-white"
                          title="Copiar ID"
                          onClick={() => handleCopyToClipboard(id)}
                        />
                      </div>
                    </td>

                    <td className="border border-gray-300 px-4 py-2">
                      <div className="flex items-center justify-between gap-2">
                        <span>{whatsapp}</span>
                        <a
                          href={`https://wa.me/593${whatsapp?.replace(
                            /^0/,
                            ""
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="Enviar WhatsApp"
                        >
                          <FaWhatsapp className="text-green-500 hover:text-green-700" />
                        </a>
                      </div>
                    </td>

                    <td className="border border-gray-300 px-4 py-2">{name}</td>
                    <td className="border border-gray-300 px-4 py-2">
                      {surname}
                    </td>
                    <td className="border border-gray-300 px-4 py-2">
                      {email}
                    </td>
                    <td className="border border-gray-300 px-4 py-2">
                      {status}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Controles de paginación */}
            <div className="flex justify-between items-center mt-4">
              <button
                onClick={handlePrevious}
                disabled={currentPage === 1}
                className="bg-blue-900 text-white px-4 py-2 rounded disabled:opacity-50"
              >
                Anterior
              </button>
              <span className="text-gray-700">
                Página {currentPage} de {totalPages}
              </span>
              <button
                onClick={handleNext}
                disabled={currentPage === totalPages}
                className="bg-blue-900 text-white px-4 py-2 rounded disabled:opacity-50"
              >
                Siguiente
              </button>
            </div>
          </>
        )}
      </div>
    </>
  );
}

export default UserList;
