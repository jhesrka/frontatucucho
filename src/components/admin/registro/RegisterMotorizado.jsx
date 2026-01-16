import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { useState } from "react";
import ReCAPTCHA from "react-google-recaptcha";
import { zodResolver } from "@hookform/resolvers/zod";
import Swal from "sweetalert2";
import { useAuthMotorizado } from "../../../context";
import { registerMotorizadoSchema } from "../../../validations/authSchemas";
import { MdDriveFileRenameOutline } from "react-icons/md";
import { FaUser, FaLock, FaIdCard } from "react-icons/fa";
import { HiOutlinePhone } from "react-icons/hi";
import { RiLockPasswordLine } from "react-icons/ri";
import { AiOutlineEye, AiOutlineEyeInvisible } from "react-icons/ai";

const RegisterMotorizado = () => {
  const [captchaValue, setCaptchaValue] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const siteKey = import.meta.env.VITE_RECAPTCHA_SITE_KEY;

  const {
    registerMotorizado,
    registerMotorizadoStatus,
    registerMotorizadoError,
    resetRegisterMotorizado,
  } = useAuthMotorizado();

  const {
    handleSubmit,
    register,
    formState: { errors },
    reset,
  } = useForm({
    resolver: zodResolver(registerMotorizadoSchema),
  });

  const onSubmit = async (dataForm) => {
    await registerMotorizado(dataForm);
  };

  useEffect(() => {
    return () => {
      resetRegisterMotorizado();
    };
  }, []);

  useEffect(() => {
    if (registerMotorizadoStatus === "resolved") {
      Swal.fire({
        icon: "success",
        title: "Cuenta registrada",
        text: "Registro exitoso. Un administrador revisará y activará tu cuenta próximamente.",
        confirmButtonText: "Creado",
        customClass: {
          confirmButton: "btn",
          buttonsStyling: false,
        },
      }).then(() => {
        reset();
      });
    }

    if (registerMotorizadoStatus === "rejected") {
      Swal.fire({
        icon: "error",
        title: "Error al registrarte",
        text: registerMotorizadoError || "Ocurrió un error inesperado.",
      }).then(() => {
        reset();
      });
    }
  }, [registerMotorizadoStatus]);
  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 text-center">
      <div className="relative">
        <input
          type="text"
          placeholder="Nombre"
          className="w-full bg-transparent border-b-2 border-white/70 pl-8 py-2 focus:outline-none placeholder-gray-200"
          {...register("name")}
        />
        <MdDriveFileRenameOutline className="absolute left-0 top-2.5 text-white" />
        {errors.name && (
          <span className="error-validation error-validation-bg">
            {errors.name.message}
          </span>
        )}
      </div>
      <div className="relative">
        <input
          type="text"
          placeholder="Apellido"
          className="w-full bg-transparent border-b-2 border-white/70 pl-8 py-2 focus:outline-none placeholder-gray-200"
          {...register("surname")}
        />
        <FaUser className="absolute left-0 top-2.5 text-white" />
        {errors.surname && (
          <span className="error-validation error-validation-bg">
            {errors.surname.message}
          </span>
        )}
      </div>
      <div className="relative">
        <input
          type="number"
          placeholder="Cedula del Motorizado"
          className="w-full bg-transparent border-b-2 border-white/70 pl-8 py-2 focus:outline-none placeholder-gray-200"
          {...register("cedula")}
        />
        <FaIdCard className="absolute left-0 top-2.5 text-white" />
        {errors.cedula && (
          <span className="error-validation error-validation-bg">
            {errors.cedula.message}
          </span>
        )}
      </div>
      <div className="relative">
        <input
          type={showPassword ? "text" : "password"}
          placeholder="Contraseña"
          className="w-full bg-transparent border-b-2 border-white/70 pl-8 py-2 focus:outline-none placeholder-gray-200"
          {...register("password")}
        />
        <RiLockPasswordLine className="absolute left-0 top-2.5 text-white" />
        <button
          type="button"
          className="absolute right-0 top-2.5 pr-2 text-white focus:outline-none"
          onClick={() => setShowPassword(!showPassword)}
        >
          {showPassword ? (
            <AiOutlineEyeInvisible size={20} />
          ) : (
            <AiOutlineEye size={20} />
          )}
        </button>
        <FaLock className="absolute left-0 top-2.5 text-white" />
        {errors.password && (
          <span className="error-validation error-validation-bg">
            {errors.password.message}
          </span>
        )}
      </div>
      <div className="relative">
        <input
          type="tel"
          placeholder="Número de WhatsApp"
          className="w-full bg-transparent border-b-2 border-white/70 pl-8 py-2 focus:outline-none placeholder-gray-200"
          {...register("whatsapp")}
        />
        <HiOutlinePhone className="absolute left-0 top-2.5 text-white" />
        {errors.whatsapp && (
          <span className="error-validation error-validation-bg">
            {errors.whatsapp.message}
          </span>
        )}
      </div>
      <ReCAPTCHA
        sitekey={siteKey}
        onChange={(value) => setCaptchaValue(value)}
      />
      7
      <button
        type="submit"
        className="btn mx-auto"
        disabled={registerMotorizadoStatus === "pending" || !captchaValue}
      >
        {registerMotorizadoStatus === "pending"
          ? "Registrando..."
          : "Registrarte"}
      </button>
    </form>
  );
};

export default RegisterMotorizado;
