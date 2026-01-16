import { useEffect, useState } from "react";
import { useAuth } from "../../context";
import { capitalize, CreatingPostAnimated } from "../../utils";
import {
  FiEdit,
  FiMail,
  FiPhone,
  FiUser,
  FiCheckCircle,
  FiGift,
  FiCheckCircle as FiCheckCircleIcon,
} from "react-icons/fi";
import Swal from "sweetalert2";

function UserPerfil() {
  const { fetchCurrentUser, isAuth, user, updateUser } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    surname: "",
    birthday: "",
    photoperfil: null,
  });
  const [previewImage, setPreviewImage] = useState("");

  useEffect(() => {
    if (isAuth) fetchCurrentUser();
  }, [isAuth, fetchCurrentUser]);

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || "",
        surname: user.surname || "",
        birthday: user.birthday ? user.birthday.slice(0, 10) : "", // yyyy-mm-dd
        photoperfil: null,
      });
      setPreviewImage(user.photoperfil || "");
    }
  }, [user]);

  if (!user)
    return (
      <CreatingPostAnimated message="Cargando Perfil..."/>
    );

  const openEdit = () => {
    setFormData({
      name: user.name || "",
      surname: user.surname || "",
      birthday: user.birthday ? user.birthday.slice(0, 10) : "",
      photoperfil: null,
    });
    setPreviewImage(user.photoperfil || "");
    setIsEditing(true);
  };

  const cancelEdit = () => {
    // Resetea el formulario a datos originales y oculta formulario
    setFormData({
      name: user.name || "",
      surname: user.surname || "",
      birthday: user.birthday ? user.birthday.slice(0, 10) : "",
      photoperfil: null,
    });
    setPreviewImage(user.photoperfil || "");
    setIsEditing(false);
    setLoading(false);
  };

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData((prev) => ({ ...prev, photoperfil: file }));

      const imageUrl = URL.createObjectURL(file);
      setPreviewImage(imageUrl);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const data = new FormData();
      data.append("name", formData.name);
      data.append("surname", formData.surname);
      data.append("birthday", formData.birthday);
      if (formData.photoperfil) {
        data.append("photoperfil", formData.photoperfil);
      }

      await updateUser(user.id, data);

      // Recargar datos
      await fetchCurrentUser();

      Swal.fire(
        "Perfil actualizado",
        "Tu información ha sido guardada correctamente.",
        "success"
      );
      setIsEditing(false);
    } catch (error) {
      Swal.fire(
        "Error",
        error.response?.data?.message ||
          error.message ||
          "No se pudo actualizar el perfil",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="flex justify-center items-start w-full bg-gray-50 mx-auto p-4 mt-4 rounded-lg shadow-lg min-h-dvh">
        <div className="max-w-xl w-full bg-white rounded-lg shadow-lg">
          <div className="w-full py-2 bg-gradient-to-t from-white via-blue-50/5 to-blue-950/5">
            <h1 className="text-3xl font-bold text-center text-blue-950 ">
              {capitalize(user.name)} {capitalize(user.surname)}
            </h1>
          </div>
          <div className="flex w-full justify-center gap-3 md:justify-around bg-gradient-to-r from-white via-white to-blue-950/5">
            <div className="flex justify-center items-start flex-col text-blue-950 ">
              <p className=" mt-1 text-sm md:text-lg font-medium flex items-center gap-1">
                <FiUser />
                {user.rol}
              </p>
              <p className=" mt-1 text-sm md:text-base font-medium flex items-center gap-1">
                <FiCheckCircle />
                <span className="font-bold text-white bg-green-500 p-1 rounded-lg px-2">
                  {user.status}
                </span>
              </p>
              <p className=" mt-1 text-sm md:text-base font-medium flex items-center gap-1">
                <FiGift />
                {new Date(user.birthday).toLocaleDateString()}
              </p>
              {!isEditing && (
                <button
                  onClick={openEdit}
                  className="btn mt-4"
                >
                  <FiEdit /> Editar
                </button>
              )}
            </div>
            <div className="border-t-4 border-r-4 border-blue-950">
              <img
                src={previewImage || null}
                alt={`${user.name} ${user.surname}`}
                className="w-40 h-52 object-cover rounded-b-lg"
              />
            </div>
          </div>
          <div className="flex justify-center items-center gap-4 py-4 bg-gradient-to-b from-white via-blue-50/10 to-blue-950/10  text-lg text-gray-700 font-bold">
            <p className=" mt-1 text-sm md:text-base font-medium flex items-center gap-1">
              <FiMail />
              {user.email}
            </p>
            <p className=" mt-1 text-sm md:text-base font-medium flex items-center gap-1">
              <FiPhone />
              {user.whatsapp}
            </p>
          </div>

          {/* Aquí aparece el formulario cuando isEditing es true */}
          {isEditing && (
            <form
              onSubmit={handleSubmit}
              className="space-y-4 m-6"
              encType="multipart/form-data"
            >
              {/* Foto de perfil actual y subida */}
              <div className="flex flex-col items-center">
                <img
                  src={previewImage || null}
                  alt="Foto de perfil preview"
                  className="w-24 h-24 rounded-full object-cover border border-gray-300 mb-3"
                />
                <label
                  htmlFor="photoperfil"
                  className="cursor-pointer text-blue-950 hover:underline hover:text-blue-600 text-sm"
                >
                  Cambiar foto de perfil
                </label>
                <input
                  type="file"
                  id="photoperfil"
                  name="photoperfil"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </div>

              {/* Nombre */}
              <div className="flex flex-col">
                <label
                  htmlFor="name"
                  className="mb-1 font-semibold text-gray-700"
                >
                  Nombre
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className="border rounded-md px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                  autoFocus
                />
              </div>

              {/* Apellido */}
              <div className="flex flex-col">
                <label
                  htmlFor="surname"
                  className="mb-1 font-semibold text-gray-700"
                >
                  Apellido
                </label>
                <input
                  type="text"
                  id="surname"
                  name="surname"
                  value={formData.surname}
                  onChange={handleChange}
                  className="border rounded-md px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              {/* Cumpleaños */}
              <div className="flex flex-col">
                <label
                  htmlFor="birthday"
                  className="mb-1 font-semibold text-gray-700"
                >
                  Fecha de nacimiento
                </label>
                <input
                  type="date"
                  id="birthday"
                  name="birthday"
                  value={formData.birthday}
                  onChange={handleChange}
                  className="border rounded-md px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              {/* Botones Guardar y Cancelar */}
              <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
                <button
                  type="button"
                  onClick={cancelEdit}
                  className="btn-cancelar"
                  disabled={loading}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="btn"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <FiCheckCircleIcon className="animate-spin inline mr-2" />
                      Guardando...
                    </>
                  ) : (
                    "Guardar"
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </>
  );
}

export default UserPerfil;
