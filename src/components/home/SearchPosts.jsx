import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";
import { capitalize } from "../../utils";

const SearchPosts = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false); // Estado para verificar si se ha buscado
  const navigate = useNavigate();

  // Función para obtener los posts cuando se hace clic en el botón de búsqueda
  const handleSearch = async () => {
    if (!searchTerm.trim()) return;
    setLoading(true);
    setSearched(true); // Marcar que se ha realizado la búsqueda
    try {
      const response = await api.get(
        `/api/post/search?searchTerm=${searchTerm}`
      );
      setResults(response.data);
    } catch (error) {
      console.error("Error buscando posts:", error);
    } finally {
      setLoading(false);
    }
  };

  // Función para manejar cambios en el input
  const handleChange = (e) => {
    setSearchTerm(e.target.value);
    if (!e.target.value.trim()) {
      // Si el input está vacío, restablecer los resultados
      setResults([]);
      setSearched(false); // No se ha realizado búsqueda
    }
  };

  // Función para limpiar la búsqueda
  const handleClear = () => {
    setSearchTerm(""); // Limpia el campo de búsqueda
    setResults([]); // Restablece los resultados
    setSearched(false); // No se ha realizado búsqueda
  };

  const handleClick = (postId) => {
    navigate(`/posts/${postId}`);
  };

  return (
    <div className="max-w-xl mx-auto  ">
      <div className="flex items-center gap-3 ">
        <input
          type="text"
          className="flex-1 px-3  border-b-2 border-blue-950  focus:outline-none bg-white p-1 text-gray-800 placeholder-gray-400 rounded-xl"
          placeholder="Buscar por título, subtítulo o autor..."
          value={searchTerm}
          onChange={handleChange}
        />

        <img
          className="w-10"
          src="/iconosearch.png"
          alt=""
          onClick={handleSearch}
        />

        {searchTerm && (
          <button
            onClick={handleClear}
            className="text-red-500 hover:text-red-700 transition"
          >
            <img className="w-5" src="/iconox.png" alt="" />
          </button>
        )}
      </div>

      {loading ? (
        <p className="text-gray-400 mt-4 ">Buscando...</p>
      ) : (
        <ul className="mt-4 space-y-4">
          {results.length > 0
            ? results.map((post) => (
                <li
                  key={post.id}
                  className="bg-white p-4 rounded-xl cursor-pointer shadow-md hover:bg-blue-950 transition transform hover:scale-105"
                  onClick={() => handleClick(post.id)}
                >
                  <h2 className="text-xl font-bold text-blue-950 hover:text-gray-100">
                    {post.title.toUpperCase()}
                  </h2>
                  <p className="text-gray-500">{capitalize(post.subtitle)}</p>
                  <div className="flex items-center gap-2 mt-2">
                    <img
                      src={post.user.photoperfil}
                      alt={`${post.user.name} ${post.user.surname}`}
                      className="w-10 h-10 rounded-full object-cover border"
                    />
                    <p className="text-md text-gray-600">
                      {capitalize(post.user.name)}{" "}
                      {capitalize(post.user.surname)}
                    </p>
                  </div>
                </li>
              ))
            : searched && (
                <p className="flex justify-center  bg-gray-50 rounded-lg text-red-500">
                  No se encontraron resultados.
                </p>
              )}
        </ul>
      )}
    </div>
  );
};

export default SearchPosts;
