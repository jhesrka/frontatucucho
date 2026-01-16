import { useState, useEffect } from "react";
import Swal from "sweetalert2";
import { useUserAdminStore } from "../../../../context";
import { CreatingPostAnimated } from "../../../../utils";

function UserSearch() {
  const { users, searchUsersLoading, searchUsersError, searchUsers, setUsers } =
    useUserAdminStore();
  // Asegúrate de exponer setUsers o función equivalente en tu store para limpiar usuarios

  const [query, setQuery] = useState("");
  const [searched, setSearched] = useState(false);
  useEffect(() => {
    if (query && searchUsersError) {
      useUserAdminStore.setState({ searchUsersError: null });
    }
  }, [query]);

  useEffect(() => {
    if (searchUsersError) {
      Swal.fire("Error", searchUsersError, "error");
    }
  }, [searchUsersError]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!query.trim()) {
      if (!searched) {
        Swal.fire({
          title: "Atención",
          text: "Ingresa un término de búsqueda.",
          icon: "warning",
          confirmButtonText: "Entendido",
          customClass: {
            confirmButton: "btn", // Aquí aplicas tu clase personalizada
          },
          buttonsStyling: false, // ¡IMPORTANTE! Para que respete tus estilos
        });
      }
      return;
    }
    searchUsers(query.trim());
    setSearched(true);
  };

  const handleCancel = () => {
    setQuery("");
    setUsers([]); // limpia la lista de usuarios en el store
    setSearched(false);
  };

  return (
    <div>
      <h2 className="text-xl font-semibold mb-4">Buscar Usuarios</h2>

      <form onSubmit={handleSubmit} className="mb-4 flex gap-2 ">
        <input
          type="text"
          placeholder="Buscar por nombre, apellido o email"
          className="border border-gray-300 rounded px-3 py-2 flex-grow bg-gray-200 placeholder-gray-500 text-gray-900 "
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          disabled={searchUsersLoading}
        />
        <button type="submit" disabled={searchUsersLoading} className="btn">
          {searchUsersLoading ? "Buscando..." : "Buscar"}
        </button>
        {/* Botón cancelar */}
        <button
          type="button"
          onClick={handleCancel}
          disabled={searchUsersLoading}
          className="btn-cancelar"
        >
          Cancelar
        </button>
      </form>
      
    </div>
  );
}

export default UserSearch;
