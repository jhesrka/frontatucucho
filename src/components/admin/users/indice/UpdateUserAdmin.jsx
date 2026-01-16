import { useState, useEffect } from "react";
import Swal from "sweetalert2";
import { FiImage } from "react-icons/fi";
import { useUserAdminStore } from "../../../../context";

function UpdateUserAdmin() {
  const {
    updateUserFromAdmin,
    updateUserFromAdminLoading,
    updateUserFromAdminError,
    clearUpdateUserFromAdminError,
  } = useUserAdminStore();

  const [userId, setUserId] = useState("");
  const [formData, setFormData] = useState({
    name: "",
    surname: "",
    email: "",
    whatsapp: "",
    photoperfil: null,
  });
  const [previewImage, setPreviewImage] = useState(null);

  useEffect(() => {
    if (updateUserFromAdminError) {
      Swal.fire({
        title: "Error",
        text: updateUserFromAdminError,
        icon: "error",
        confirmButtonText: "Entendido",
        customClass: { confirmButton: "btn" },
        buttonsStyling: false,
      }).then(() => {
        clearUpdateUserFromAdminError?.();
      });
    }
  }, [updateUserFromAdminError, clearUpdateUserFromAdminError]);

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (name === "photoperfil") {
      const file = files[0];
      setFormData((prev) => ({ ...prev, photoperfil: file || null }));
      if (file) {
        const reader = new FileReader();
        reader.onloadend = () => {
          setPreviewImage(reader.result);
        };
        reader.readAsDataURL(file);
      } else {
        setPreviewImage(null);
      }
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!userId.trim()) {
      Swal.fire(
        "Atención",
        "Por favor ingresa un ID de usuario válido.",
        "warning"
      );
      return;
    }

    try {
      const message = await updateUserFromAdmin(userId.trim(), formData);
      Swal.fire({
        title: "Actualizado",
        text: message,
        icon: "success",
        confirmButtonText: "Entendido",
        customClass: { confirmButton: "btn" },
        buttonsStyling: false,
      });

      setUserId("");
      setFormData({
        name: "",
        surname: "",
        email: "",
        whatsapp: "",
        photoperfil: null,
      });
      setPreviewImage(null);
    } catch (err) {
      Swal.fire(
        "Error",
        err.message || "Error al actualizar usuario",
        "error"
      );
    }
  };

  return (
    <div>
      <h2 className="text-xl font-semibold mb-4">Actualizar Usuario desde Admin</h2>

      <form
        onSubmit={handleSubmit}
        className="max-w-md space-y-4 bg-white p-6 rounded shadow"
      >
        <input
          type="text"
          placeholder="ID del usuario"
          value={userId}
          onChange={(e) => setUserId(e.target.value)}
          disabled={updateUserFromAdminLoading}
          className="w-full border border-gray-300 rounded px-3 py-2 text-gray-950 bg-gray-100"
          required
        />

        <input
          type="text"
          name="name"
          placeholder="Nombre"
          value={formData.name}
          onChange={handleChange}
          className="w-full border border-gray-300 rounded px-3 py-2 text-gray-950 bg-gray-100"
          disabled={updateUserFromAdminLoading}
        />
        <input
          type="text"
          name="surname"
          placeholder="Apellido"
          value={formData.surname}
          onChange={handleChange}
          className="w-full border border-gray-300 rounded px-3 py-2 text-gray-950 bg-gray-100"
          disabled={updateUserFromAdminLoading}
        />
        <input
          type="email"
          name="email"
          placeholder="Correo electrónico"
          value={formData.email}
          onChange={handleChange}
          className="w-full border border-gray-300 rounded px-3 py-2 text-gray-950 bg-gray-100"
          disabled={updateUserFromAdminLoading}
        />
        <input
          type="text"
          name="whatsapp"
          placeholder="WhatsApp"
          value={formData.whatsapp}
          onChange={handleChange}
          className="w-full border border-gray-300 rounded px-3 py-2 text-gray-950 bg-gray-100"
          disabled={updateUserFromAdminLoading}
        />

        <div className="flex flex-col items-center gap-3">
          <label
            htmlFor="photoperfil"
            className="cursor-pointer border-2 border-dashed border-gray-300 rounded-lg w-full max-w-sm aspect-video flex justify-center items-center overflow-hidden p-1 hover:border-blue-950 transition"
            title="Subir imagen de perfil"
          >
            {previewImage ? (
              <img
                src={previewImage}
                alt="Preview"
                className="w-full h-full object-cover rounded-lg"
              />
            ) : (
              <span className="text-gray-400 flex flex-col items-center gap-2 text-center text-sm">
                <FiImage size={24} />
                + Imagen de perfil <br />
                Relación 16:9 <br />
                Sugerido: 1920 × 1080 px
              </span>
            )}
          </label>

          <input
            id="photoperfil"
            type="file"
            name="photoperfil"
            accept="image/*"
            onChange={handleChange}
            className="hidden"
            disabled={updateUserFromAdminLoading}
          />
        </div>

        <button
          type="submit"
          disabled={updateUserFromAdminLoading}
          className="btn mx-auto"
        >
          {updateUserFromAdminLoading ? "Actualizando..." : "Actualizar Usuario"}
        </button>
      </form>
    </div>
  );
}

export default UpdateUserAdmin;
