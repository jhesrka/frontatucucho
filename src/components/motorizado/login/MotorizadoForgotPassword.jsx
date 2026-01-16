import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import { useMotorizadoPasswordRecovery } from "../../../context";

const schema = z.object({
  cedula: z
    .string()
    .nonempty("La cédula es obligatoria")
    .length(10, "La cédula debe tener 10 dígitos")
    .regex(/^\d+$/, "La cédula solo debe contener números"),
});

export default function MotorizadoForgotPassword() {
  const navigate = useNavigate();

  const {
    forgotPassword,
    forgotStatus,
    forgotError,
    recoveryLink,
    recoveryWhatsapp,
    resetRecoveryState,
  } = useMotorizadoPasswordRecovery();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
  });

  const onSubmit = async ({ cedula }) => {
    await forgotPassword(cedula);
  };

  const openWhatsApp = () => {
    if (recoveryLink && recoveryWhatsapp) {
      const message = `Hola, aquí tienes tu enlace para restablecer tu contraseña:\n\n${recoveryLink}\n\n¡Saludos!`;
      const whatsappLink = `https://wa.me/593${recoveryWhatsapp.slice(
        1
      )}?text=${encodeURIComponent(message)}`;
      window.open(whatsappLink, "_blank");
    }
  };

  useEffect(() => {
    if (forgotStatus === "resolved") {
      Swal.fire({
        icon: "success",
        title: "Enlace generado",
        text: "El enlace de recuperación se generó correctamente.",
        confirmButtonText: "Enviar por WhatsApp",
        customClass: {
          confirmButton: "btn",
          buttonsStyling: false,
        },
      }).then(() => {
        openWhatsApp();
        resetRecoveryState();
        reset();
      });
    }

    if (forgotStatus === "rejected") {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: forgotError || "Ocurrió un error inesperado.",
        confirmButtonText: "Intentar de nuevo",
        customClass: {
          confirmButton: "btn",
          buttonsStyling: false,
        },
      }).then(() => {
        resetRecoveryState();
      });
    }
  }, [forgotStatus]);

  return (
    <div
      className="min-h-screen flex items-center justify-center bg-cover bg-center w-dvw"
      style={{ backgroundImage: "url('/fondo.avif')" }}
    >
      <div className="bg-white/10 backdrop-blur-md p-4 rounded-2xl shadow-xl w-[90%] max-w-md text-white">
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-col gap-4 text-white text-left"
        >
          <h2 className="text-2xl font-bold mb-2 text-center">
            Recuperar Contraseña - Motorizado
          </h2>

          <div className="relative">
            <input
              type="text"
              placeholder="Cédula"
              className="w-full bg-transparent border-b-2 border-white/70 pl-3 py-2 focus:outline-none placeholder-gray-200"
              {...register("cedula")}
            />
            {errors.cedula && (
              <span className="error-validation error-validation-bg">
                {errors.cedula.message}
              </span>
            )}
          </div>

          <button
            type="submit"
            className="btn"
            disabled={forgotStatus === "pending"}
          >
            {forgotStatus === "pending"
              ? "Generando enlace..."
              : "Enviar enlace"}
          </button>

          <button
            type="button"
            onClick={() => {
              resetRecoveryState();
              navigate("/loginmotorizado");
            }}
            className="btn-cancelar"
          >
            Cancelar / Volver al login
          </button>
        </form>
      </div>
    </div>
  );
}
