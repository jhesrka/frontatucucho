import { useState } from "react";
import { usePost } from "../../../../context";


export default function PostEditForm({ post, onClose, onUpdated }) {
  const { updatePost } = usePost();
  const [title, setTitle] = useState(post.title || "");
  const [subtitle, setSubtitle] = useState(post.subtitle || "");
  const [content, setContent] = useState(post.content || "");
  const [imgpost, setImgPost] = useState(post.imgpost || []);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const updatedFields = {
        ...(title !== post.title && { title }),
        ...(subtitle !== post.subtitle && { subtitle }),
        ...(content !== post.content && { content }),
        ...(imgpost !== post.imgpost && { imgpost }),
      };

      await updatePost(post.id, updatedFields);
      if (onUpdated) onUpdated(); // Refresca la lista en el componente padre
      onClose();
    } catch (err) {
      setError(err?.response?.data?.message || err.message || "Error al actualizar");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="p-4 bg-gray-100 border-t border-gray-300" onSubmit={handleSubmit}>
      {error && <p className="text-red-500 mb-2">{error}</p>}
      <input
        type="text"
        placeholder="Título"
        className="w-full mb-2 p-2 border rounded"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />
      <input
        type="text"
        placeholder="Subtítulo"
        className="w-full mb-2 p-2 border rounded"
        value={subtitle}
        onChange={(e) => setSubtitle(e.target.value)}
      />
      <textarea
        placeholder="Contenido"
        className="w-full mb-2 p-2 border rounded"
        value={content}
        onChange={(e) => setContent(e.target.value)}
      />
      {/* Puedes agregar un input para imágenes si quieres */}
      <div className="flex justify-end gap-2 mt-2">
        <button
          type="button"
          className="btn bg-gray-400 hover:bg-gray-500"
          onClick={onClose}
          disabled={loading}
        >
          Cancelar
        </button>
        <button type="submit" className="btn" disabled={loading}>
          {loading ? "Actualizando..." : "Actualizar"}
        </button>
      </div>
    </form>
  );
}
