import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState, useEffect, useRef } from "react";
import Swal from "sweetalert2";
import { capitalize, CreatingPostAnimated } from "../../../../utils";
import { publicarPostSchema } from "../../../../validations";
import { useAuth, usePost } from "../../../../context";
import { UserMiniCard } from "../../UserInfo";
import Spinner from "../../../../utils/Spinner";
import { FaGift } from "react-icons/fa";
import { FaDollarSign } from "react-icons/fa";
import { MdSubscriptions, MdPublish } from "react-icons/md";
import SubscriptionPlans from "../../suscrptions/SubscriptionPlans ";
import { optimizeImage } from "../../../../utils/imageOptimizer";

const PublicarPost = () => {
  const { user } = useAuth();
  const {
    createPost,
    loadingCreate,
    errorCreate,
    clearErrorCreate,
    userPostStatus,
    getUserPostStatus,
  } = usePost();

  const [previewImages, setPreviewImages] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadingPostStatus, setLoadingPostStatus] = useState(true);
  const [isPaid, setIsPaid] = useState(true); // default: pagado
  const [showPlans, setShowPlans] = useState(false);
  const plansRef = useRef(null);

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(publicarPostSchema),
  });

  useEffect(() => {
    setTimeout(() => setIsLoading(false), 500);
  }, []);
  useEffect(() => {
    if (showPlans && plansRef.current) {
      plansRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [showPlans]);
  useEffect(() => {
    if (user?.id) getUserPostStatus();
  }, [user?.id]);

  useEffect(() => {
    const fetchStatus = async () => {
      if (user?.id) {
        setLoadingPostStatus(true);
        await getUserPostStatus();
        setLoadingPostStatus(false);
      }
    };

    fetchStatus();
  }, [user?.id]);

  useEffect(() => {
    return () => clearErrorCreate();
  }, [clearErrorCreate]);

  useEffect(() => {
    if (errorCreate) {
      Swal.fire({
        icon: "error",
        title: "Error al publicar",
        text: errorCreate,
        customClass: { confirmButton: "btn" },
      });
      clearErrorCreate();
    }
    // ... inside effect ...
  }, [errorCreate, clearErrorCreate]);

  const [isOptimizing, setIsOptimizing] = useState(false);

  const handleImageChange = async (e) => {
    const files = Array.from(e.target.files).slice(0, 5);
    if (files.length === 0) return;

    setIsOptimizing(true);
    const optimizedFiles = [];
    const previews = [];

    try {
      for (const file of files) {
        try {
          const optimized = await optimizeImage(file, 'post');
          optimizedFiles.push(optimized);
          previews.push(URL.createObjectURL(optimized));
        } catch (err) {
          console.error(err);
          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: `Error optimizando ${file.name}: ${err.message}`
          });
        }
      }

      setPreviewImages(previews);
      setValue("imgs", optimizedFiles);
    } finally {
      setIsOptimizing(false);
    }
  };

  const onSubmit = async (data) => {
    const formData = new FormData();
    formData.append("title", data.title);
    formData.append("subtitle", data.subtitle);
    formData.append("content", data.content);
    formData.append("userId", user.id);

    if (data.imgs && data.imgs.length > 0) {
      data.imgs.forEach((img) => formData.append("imgs", img));
    }

    try {
      await createPost(formData, isPaid);

      Swal.fire({
        icon: "success",
        title: "¡Publicación exitosa!",
        text: "Tu post ha sido publicado correctamente.",
        showConfirmButton: true,
        customClass: { confirmButton: "btn" },
      });

      setPreviewImages([]);
      reset();
      if (!isPaid) setIsPaid(true); // reset al valor pagado por defecto
    } catch (error) {
      // error manejado en store
    }
  };

  if (isLoading) return <CreatingPostAnimated message="Cargando formulario" />;

  // Determinar estados del switch
  const canPublishGratis = userPostStatus.freePostsRemaining > 0;
  const canPublishPagado = userPostStatus.subscriptionStatus === "ACTIVA";

  return (
    <div className="py-3 px-0">
      <div className="bg-white rounded-lg shadow-lg p-4 w-full max-w-xl mx-auto">
        <UserMiniCard actionText="Crear Post" />

        {loadingPostStatus ? (
          <div className="flex justify-center items-center h-20">
            <Spinner />
          </div>
        ) : (
          <div className="flex flex-col gap-2 mb-4">
            {/* Botones de tipo de post */}
            <div className="flex items-start gap-2">
              {/* Botón Gratis */}
              <label
                className={`flex items-center gap-2 px-4 py-2 rounded transition 
          ${!canPublishGratis
                    ? "opacity-50 cursor-not-allowed btn-cancelar"
                    : !isPaid
                      ? "btn"
                      : "btn-cancelar"
                  }
        `}
              >
                <input
                  type="radio"
                  name="postType"
                  checked={!isPaid}
                  disabled={!canPublishGratis}
                  onChange={() => setIsPaid(false)}
                  className="hidden"
                />
                <FaGift />
                Gratis ({userPostStatus.freePostsRemaining})
              </label>

              {/* Botón Pagada */}
              <label
                className={`flex items-center gap-2 px-4 py-2 rounded transition 
          ${!canPublishPagado
                    ? "opacity-50 cursor-not-allowed btn-cancelar"
                    : isPaid
                      ? "btn"
                      : "btn-cancelar"
                  }
        `}
              >
                <input
                  type="radio"
                  name="postType"
                  checked={isPaid}
                  disabled={!canPublishPagado}
                  onChange={() => setIsPaid(true)}
                  className="hidden"
                />
                <FaDollarSign />
                Pagada
                <span
                  className={`font-semibold ${userPostStatus.subscriptionStatus === "ACTIVA"
                    ? "btn bg-green-600 text-xs px-2 py-0"
                    : userPostStatus.subscriptionStatus === "EXPIRADA"
                      ? "btn bg-red-600 text-xs px-2 py-0"
                      : userPostStatus.subscriptionStatus === "CANCELADA"
                        ? "btn bg-gray-600 text-xs px-2 py-0"
                        : userPostStatus.subscriptionStatus === "PENDIENTE"
                          ? "btn bg-yellow-600 text-xs px-2 py-0"
                          : ""
                    }`}
                >
                  {userPostStatus.subscriptionStatus || "Sin estado"}
                </span>
              </label>
            </div>
            {/* Mensajes dinámicos */}
            <div className="text-sm text-gray-600 mt-2">
              {!canPublishGratis && userPostStatus.freePostsRemaining === 0 && (
                <p className="mb-4 text-center">
                  ¡No te preocupes! Cada primer día del mes recibirás{" "}
                  <span className="bg-yellow-300 px-2 rounded-md font-semibold">
                    5 publicaciones GRATIS
                  </span>{" "}
                  para usar.
                </p>
              )}

              {!canPublishPagado &&
                (!userPostStatus.subscriptionStatus ||
                  userPostStatus.subscriptionStatus !== "ACTIVA") && (
                  <div className="text-center">
                    <p>
                      Para publicar con posts pagados necesitas una suscripción
                      activa.
                    </p>

                    {/* BOTÓN TOGGLE (ya no abre modal) */}
                    <button
                      onClick={() => setShowPlans((v) => !v)}
                      className="btn bg-yellow-500 max-w-max mx-auto mt-2"
                      type="button"
                    >
                      <MdSubscriptions />
                      {showPlans ? "Ocultar planes" : "Activa tu suscripción"}
                    </button>

                    {/* CONTENEDOR INLINE DEBAJO DEL BOTÓN */}
                    {showPlans && (
                      <div ref={plansRef} className="mt-4">
                        {/* Tu componente de planes */}
                        <SubscriptionPlans
                          onActivated={handleActivated}
                          onGoToRecharge={handleGoToRecharge}
                        />
                      </div>
                    )}
                  </div>
                )}
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <input
            type="text"
            placeholder="Título de la publicación"
            {...register("title")}
            className="input w-full"
            disabled={loadingCreate}
          />
          {errors.title && (
            <p className="error-validation">{errors.title.message}</p>
          )}

          <input
            type="text"
            placeholder="Subtítulo de la publicación"
            {...register("subtitle")}
            className="input w-full"
            disabled={loadingCreate}
          />
          {errors.subtitle && (
            <p className="error-validation">{errors.subtitle.message}</p>
          )}

          <textarea
            placeholder={`¿Qué estás pensando, ${capitalize(user.name)}?`}
            rows={4}
            {...register("content")}
            className="input w-full"
            disabled={loadingCreate}
          />
          {errors.content && (
            <p className="error-validation">{errors.content.message}</p>
          )}

          <label className="cursor-pointer border-2 border-dashed border-gray-300 rounded-sm w-full flex flex-col justify-center items-center p-4">
            {previewImages.length > 0 ? (
              <div className="flex flex-wrap justify-center items-center w-full space-y-2">
                {previewImages.map((src, i) => (
                  <img
                    key={i}
                    src={src}
                    alt={`Preview ${i}`}
                    className="w-32 h-auto max-h-64 object-contain rounded-sm border border-gray-200"
                  />
                ))}
              </div>
            ) : (
              <span className="text-gray-500 text-center">
                + Haz clic para subir imágenes <br />
                (máx. 5)
              </span>
            )}
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleImageChange}
              className="hidden"
              disabled={loadingCreate || isOptimizing}
            />
          </label>
          {isOptimizing && <p className="text-center text-xs text-blue-600 mt-1">Optimizando imágenes... Por favor espera.</p>}

          <button
            type="submit"
            className="btn mx-auto"
            disabled={loadingCreate || (!canPublishGratis && !canPublishPagado) || isOptimizing}
          >
            {loadingCreate || isOptimizing ? (
              <span className="flex items-center justify-center gap-2">
                <Spinner /> {isOptimizing ? "Optimizando..." : "Publicando..."}
              </span>
            ) : (
              <>
                <MdPublish />
                Publicar Post
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default PublicarPost;
