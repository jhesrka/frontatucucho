import { zodResolver } from "@hookform/resolvers/zod";
import ReCAPTCHA from "react-google-recaptcha";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import { registerSchema } from "../../../validations";
import { useAuth } from "../../../context";
import { RiLockPasswordLine } from "react-icons/ri";
import { AiOutlineEye, AiOutlineEyeInvisible } from "react-icons/ai";
import { GoogleLogin } from "@react-oauth/google";
import { optimizeImage } from "../../../utils/imageOptimizer";

function RegisterUser() {
  const [showPassword, setShowPassword] = useState(false);
  const [captchaValue, setCaptchaValue] = useState(null);
  const siteKey = import.meta.env.VITE_RECAPTCHA_SITE_KEY;
  const { registeruser, registerStatus, registerError, resetRegister, loginWithGoogle } =
    useAuth();
  const navigate = useNavigate();
  const [previewImage, setPreviewImage] = useState(null);
  const [isOptimizing, setIsOptimizing] = useState(false);

  const {
    handleSubmit,
    register,
    formState: { errors },
    reset,
    setValue,
  } = useForm({
    resolver: zodResolver(registerSchema),
  });
  const onSubmit = async (dataForm) => {
    await registeruser(dataForm);
  };

  useEffect(() => {
    return () => {
      resetRegister();
    };
  }, []);

  useEffect(() => {
    if (registerStatus === "resolved") {
      Swal.fire({
        icon: "success",
        title: "Cuenta registrada",
        text: "Revisa tu correo para activar tu cuenta antes de iniciar sesión.",
        confirmButtonText: "Ir al login",
        customClass: {
          confirmButton: "btn",
          buttonsStyling: false,
        },
      }).then(() => {
        reset();
        setPreviewImage(null);
        navigate("/login");
      });
    }

    if (registerStatus === "rejected") {
      Swal.fire({
        icon: "error",
        title: "Error al registrarte",
        text: registerError || "Ocurrió un error inesperado.",
      }).then(() => {
        reset();
      });
    }
  }, [registerStatus, registerError]);

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-3">
      <div className="text-center">
        <h2 className="text-xl font-bold text-gray-800">Crea una cuenta</h2>
        <p className="text-sm text-gray-600">Es rápido y fácil.</p>
      </div>

      <hr className="border-gray-300" />

      {/* Foto de perfil */}
      <div className="flex flex-col items-center gap-2 mb-1">
        <label
          htmlFor="photoperfil"
          className="cursor-pointer border-2 border-dashed border-gray-300 rounded-full w-24 h-24 flex justify-center items-center overflow-hidden"
        >
          {previewImage ? (
            <img
              src={previewImage}
              alt="Preview"
              className="w-full h-full object-cover rounded-full"
            />
          ) : (
            <span className="text-gray-500">+ Foto</span>
          )}
        </label>
        <input
          id="photoperfil"
          type="file"
          accept="image/*"
          className="hidden"
          onChange={async (e) => {
            const file = e.target.files?.[0];
            if (file) {
              setIsOptimizing(true);
              try {
                const optimizedFile = await optimizeImage(file, 'profile');

                const reader = new FileReader();
                reader.onloadend = () => {
                  setPreviewImage(reader.result);
                  setIsOptimizing(false);
                };
                reader.readAsDataURL(optimizedFile);
                setValue("photoperfil", optimizedFile, { shouldValidate: true });
              } catch (error) {
                setIsOptimizing(false);
                Swal.fire({
                  icon: 'error',
                  title: 'Error de imagen',
                  text: error.message
                });
              }
            }
          }}
        />
        {isOptimizing && <p className="text-xs text-blue-600 mt-1">Optimizando imagen...</p>}
        {errors.photoperfil && (
          <span className="error-validation">{errors.photoperfil.message}</span>
        )}
      </div>

      {/* Nombre */}
      <div>
        <input
          type="text"
          placeholder="Nombre"
          className="input"
          {...register("name")}
        />
        {errors.name && (
          <span className="error-validation">{errors.name.message}</span>
        )}
      </div>

      {/* Apellido */}
      <div>
        <input
          type="text"
          placeholder="Apellido"
          className="input"
          {...register("surname")}
        />
        {errors.surname && (
          <span className="error-validation">{errors.surname.message}</span>
        )}
      </div>

      {/* Correo */}
      <div>
        <input
          type="email"
          placeholder="Correo electrónico"
          className="input"
          {...register("email")}
        />
        {errors.email && (
          <span className="error-validation">{errors.email.message}</span>
        )}
      </div>

      {/* Contraseña */}
      <div className="relative">
        <input
          type={showPassword ? "text" : "password"}
          placeholder="Contraseña"
          className="input"
          {...register("password")}
        />

        <button
          type="button"
          className="absolute right-0 top-2.5 pr-2 text-gray-500 focus:outline-none"
          onClick={() => setShowPassword(!showPassword)}
        >
          {showPassword ? (
            <AiOutlineEyeInvisible size={20} />
          ) : (
            <AiOutlineEye size={20} />
          )}
        </button>
        {errors.password && (
          <span className="error-validation">{errors.password.message}</span>
        )}
      </div>

      {/* WhatsApp */}
      <div>
        <input
          type="text"
          placeholder="WhatsApp"
          className="input"
          {...register("whatsapp")}
        />
        {errors.whatsapp && (
          <span className="error-validation">{errors.whatsapp.message}</span>
        )}
      </div>

      {/* Cumpleaños */}
      <div>
        <label>Fecha de tu cumpleaños</label>
        <input
          type="date"
          className="w-full border border-gray-300 p-2 rounded mt-2"
          {...register("birthday")}
        />
        {errors.birthday && (
          <span className="error-validation">{errors.birthday.message}</span>
        )}
      </div>
      <ReCAPTCHA
        sitekey={siteKey}
        onChange={(value) => setCaptchaValue(value)}
      />

      {/* Botón de envío */}
      <button
        type="submit"
        className="btn"
        disabled={registerStatus === "pending" || !captchaValue || isOptimizing}
      >
        {registerStatus === "pending" ? "Registrando..." : "Registrarte"}
      </button>

      <div className="flex justify-center my-3">
        <GoogleLogin
          onSuccess={(credentialResponse) => {
            loginWithGoogle(credentialResponse.credential);
          }}
          onError={() => {
            console.log("Login Failed");
          }}
          useOneTap
          shape="circle"
          theme="outline"
        />
      </div>

      <Link to="/login">
        <p className="text-center text-blue-950 hover:underline">
          ¿Ya tienes una cuenta?
        </p>
      </Link>
    </form>
  );
}

export default RegisterUser;
