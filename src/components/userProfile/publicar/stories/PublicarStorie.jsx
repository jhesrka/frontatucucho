import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState, useEffect } from "react";
import Swal from "sweetalert2";
import { capitalize, CreatingPostAnimated } from "../../../../utils";
import { publicarStorieSchema } from "../../../../validations";
import { UserMiniCard } from "../../UserInfo";
import { useAuth, useStorie } from "../../../../context";
import Spinner from "../../../../utils/Spinner";
import { FiRefreshCw } from "react-icons/fi";
import { MdPublish } from "react-icons/md";
import { optimizeImage } from "../../../../utils/imageOptimizer";

const PublicarStorie = () => {
  const { user } = useAuth();
  const {
    createStorie,
    calculatePrice,
    precioCalculado,
    loadingPrecio,
    clearPrecio,
  } = useStorie();

  const [previewImage, setPreviewImage] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [dias, setDias] = useState(""); // Input de días
  const [isOptimizing, setIsOptimizing] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(publicarStorieSchema),
    defaultValues: { dias: "" },
  });

  // Cargar animación inicial
  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 500);
    return () => clearTimeout(timer);
  }, []);

  // Auto-calcular precio cada vez que cambia el input de días
  useEffect(() => {
    const diasNumber = Number(dias);
    if (diasNumber >= 1) {
      calculatePrice(diasNumber);
    } else {
      clearPrecio();
    }
  }, [dias]);

  const handleReset = () => {
    setDias("");
    clearPrecio();
    reset({ dias: "" });
  };

  const onSubmit = async (data) => {
    const diasNumber = Number(dias);
    if (!dias || diasNumber < 1) {
      Swal.fire({ icon: "error", title: "Ingresa un número válido de días" });
      return;
    }

    setIsSubmitting(true);
    const formData = new FormData();
    formData.append("description", data.description);
    formData.append("dias", diasNumber);
    formData.append("userId", user.id);

    if (data.imgstorie && data.imgstorie.length > 0) {
      formData.append("imgstorie", data.imgstorie[0]);
    }

    try {
      await createStorie(formData);
      Swal.fire({
        icon: "success",
        title: "¡Storie publicada!",
        timer: 2000,
        showConfirmButton: false,
      });
      setPreviewImage(null);
      handleReset();
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Error al publicar",
        text: error?.response?.data?.message || "Ocurrió un error inesperado.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleImageChange = async (e) => {
    const file = e.target.files[0];
    if (file) {
      setIsOptimizing(true);
      try {
        const optimized = await optimizeImage(file, 'story');
        setPreviewImage(URL.createObjectURL(optimized));
        setValue("imgstorie", [optimized]);
      } catch (err) {
        Swal.fire({
          icon: 'error',
          title: 'Error de imagen',
          text: err.message
        });
      } finally {
        setIsOptimizing(false);
      }
    }
  };

  if (isLoading) return <CreatingPostAnimated message="Cargando formulario" />;

  return (
    <div className="bg-white rounded-lg shadow-lg p-4 w-full max-w-xl mx-auto mt-6">
      <UserMiniCard actionText="Publicar Storie" />
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* Días y precio */}
        <div className="flex flex-col btn py-2 px-5 max-w-max mx-auto shadow-md space-y-2">
          <div className="flex items-center">
            <input
              type="number"
              {...register("dias")}
              value={dias}
              onChange={(e) => setDias(e.target.value)}
              className="input text-gray-500 w-20 rounded-none border-none rounded-tl-lg rounded-bl-lg"
              disabled={isSubmitting}
              placeholder="Nº dias"
              min={1}
            />
            <div className="btn bg-green-600 font-extrabold rounded-none rounded-tr-lg rounded-br-lg w-24 text-center mr-4">
              {loadingPrecio ? (
                <Spinner className="w-4 h-4" />
              ) : (
                `$${precioCalculado ?? 0}`
              )}
            </div>
            <div className="flex items-center justify-center ">
              <button
                type="button"
                className="btn-cancelar "
                onClick={handleReset}
                disabled={isSubmitting || loadingPrecio}
                title="Resetear"
              >
                <FiRefreshCw />
              </button>
            </div>
          </div>
        </div>

        {/* Descripción */}
        <textarea
          placeholder={`¿Qué historia quieres compartir, ${capitalize(
            user.name
          )}?`}
          rows={3}
          {...register("description")}
          className="input w-full"
          disabled={isSubmitting}
        />
        {errors.description && (
          <p className="error-validation">{errors.description.message}</p>
        )}

        {/* Imagen */}
        <label className="cursor-pointer border-2 border-dashed border-gray-300 rounded-sm w-full flex flex-col justify-center items-center p-4">
          {previewImage ? (
            <img
              src={previewImage}
              alt="preview"
              className="w-full h-60 object-cover rounded-sm border border-gray-200"
            />
          ) : (
            <span className="text-gray-500 text-center">
              + Haz clic para subir una imagen
            </span>
          )}
          <input
            type="file"
            accept="image/*"
            onChange={handleImageChange}
            className="hidden"
            disabled={isSubmitting || isOptimizing}
          />
        </label>
        {isOptimizing && <p className="text-center text-xs text-blue-600 mt-1">Optimizando imagen...</p>}
        {errors.imgstorie && (
          <p className="error-validation">{errors.imgstorie.message}</p>
        )}

        {/* Botón publicar */}
        <button type="submit" disabled={isSubmitting || isOptimizing} className="btn mx-auto">
          {isSubmitting || isOptimizing ? (
            <span className="flex items-center justify-center gap-2">
              <Spinner /> {isOptimizing ? "Optimizando..." : "Publicando..."}
            </span>
          ) : (
            <>
              <MdPublish />
              Publicar Storie
            </>
          )}
        </button>
      </form>
    </div>
  );
};

export default PublicarStorie;
