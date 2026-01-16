import { useEffect } from "react";
import { useForm } from "react-hook-form";
import ReCAPTCHA from "react-google-recaptcha";
import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import Swal from "sweetalert2";
import { useAuthAdmin } from "../../../context";
import { registerAdminSchema } from "../../../validations/authSchemas";
import { FiUser } from "react-icons/fi";
import { MdDriveFileRenameOutline } from "react-icons/md";
import { GiHairStrands } from "react-icons/gi";
import { AiOutlineMail } from "react-icons/ai";
import { RiLockPasswordLine } from "react-icons/ri";
import { IoLogoWhatsapp } from "react-icons/io5";
import { AiOutlineEye, AiOutlineEyeInvisible } from "react-icons/ai";

const RegisterAdministrador = () => {
  const [captchaValue, setCaptchaValue] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const siteKey = import.meta.env.VITE_RECAPTCHA_SITE_KEY;

  const {
    registeruseradmin,
    registerAdminStatus,
    registerAdminError,
    resetRegisterAdmin,
  } = useAuthAdmin();

  const {
    handleSubmit,
    register,
    formState: { errors },
    reset,
  } = useForm({
    resolver: zodResolver(registerAdminSchema),
  });

  const onSubmit = async (dataForm) => {
    await registeruseradmin(dataForm);
  };

  useEffect(() => {
    return () => {
      resetRegisterAdmin();
    };
  }, []);

  useEffect(() => {
    if (registerAdminStatus === "resolved") {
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

    if (registerAdminStatus === "rejected") {
      Swal.fire({
        icon: "error",
        title: "Error al registrarte",
        text: registerAdminError || "Ocurrió un error inesperado.",
      }).then(() => {
        reset();
      });
    }
  }, [registerAdminStatus, registerAdminError]);

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 text-center">
      <div className="relative">
        <input
          type="text"
          placeholder="Usuario"
          className="w-full bg-transparent border-b-2 border-white/70 pl-8 py-2 focus:outline-none placeholder-gray-200"
          {...register("username")}
        />
        <FiUser className="absolute left-0 top-2.5 text-white" />
        {errors.username && (
          <span className="error-validation error-validation-bg">
            {errors.username.message}
          </span>
        )}
      </div>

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
        <GiHairStrands className="absolute left-0 top-2.5 text-white" />
        {errors.surname && (
          <span className="error-validation error-validation-bg">
            {errors.surname.message}
          </span>
        )}
      </div>

      <div className="relative">
        <input
          type="email"
          placeholder="Correo electrónico"
          className="w-full bg-transparent border-b-2 border-white/70 pl-8 py-2 focus:outline-none placeholder-gray-200"
          {...register("email")}
        />
        <AiOutlineMail className="absolute left-0 top-2.5 text-white" />
        {errors.email && (
          <span className="error-validation error-validation-bg">
            {errors.email.message}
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
        <IoLogoWhatsapp className="absolute left-0 top-2.5 text-white" />
        {errors.whatsapp && (
          <span className="error-validation error-validation-bg">
            {errors.whatsapp.message}
          </span>
        )}
      </div>

      <div className="text-sm text-left">
        <label className="block mb-1">Rol:</label>
        <select
          className="w-full bg-transparent border-b-2 border-white/70 py-2 focus:outline-none text-white"
          {...register("rol")}
        >
          <option className="text-black" value="ADMIN">
            Administrador
          </option>
          <option className="text-black" value="ASISTENTE">
            Asistente
          </option>
        </select>
        {errors.rol && (
          <span className="error-validation error-validation-bg">
            {errors.rol.message}
          </span>
        )}
      </div>
      <ReCAPTCHA
        sitekey={siteKey}
        onChange={(value) => setCaptchaValue(value)}
      />
      <button
        type="submit"
        className="btn mx-auto"
        disabled={registerAdminStatus === "pending" || !captchaValue}
      >
        {registerAdminStatus === "pending" ? "Registrando..." : "Registrarte"}
      </button>
    </form>
  );
};

export default RegisterAdministrador;
