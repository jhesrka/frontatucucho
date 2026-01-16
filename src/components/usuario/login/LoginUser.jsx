import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate } from "react-router";
import { useAuth } from "../../../context";
import { loginSchema } from "../../../validations/authSchemas";
import Swal from "sweetalert2";
import { useEffect, useState, useRef } from "react";
import { FiEye, FiEyeOff } from "react-icons/fi";
import { GoogleLogin } from "@react-oauth/google";

function LoginUser() {
  const [showPassword, setShowPassword] = useState(false);
  const isFirstRender = useRef(true);
  const { loginError, login, loginStatus, resetLoginState, loginWithGoogle } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    resetLoginState();
  }, []);

  const {
    handleSubmit,
    register,
    formState: { errors },
    reset,
  } = useForm({
    resolver: zodResolver(loginSchema),
  });

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      if (loginStatus === "rejected") return;
    }

    if (loginStatus === "resolved") {
      Swal.fire({
        title: "¡Bienvenido!",
        text: "Has iniciado sesión correctamente",
        icon: "success",
        timer: 2000,
        showConfirmButton: true,
        customClass: {
          confirmButton: "btn",
          buttonsStyling: false,
        },
        timerProgressBar: true,
      }).then(() => {
        reset();
        navigate("/");
      });
    }

    if (loginStatus === "rejected") {
      const errorMsg = loginError?.message || loginError || "Verifica tus credenciales";
      const isSessionActive = loginError?.status === 409;

      if (!isSessionActive) {
        Swal.fire({
          title: "Error de inicio de sesión",
          text: errorMsg,
          icon: "error",
          confirmButtonText: "Intentar de nuevo",
          customClass: {
            confirmButton: "btn",
            buttonsStyling: false,
          },
        });
      }
    }
  }, [loginStatus, loginError]);

  const onSubmit = async (dataForm) => {
    try {
      await login(dataForm);
    } catch (error) {
      if (error.response?.status === 409) {
        Swal.fire({
          title: 'Sesión Activa',
          text: "Tu cuenta ya tiene una sesión activa en otro dispositivo.",
          icon: 'warning',
          showCancelButton: true,
          confirmButtonColor: '#3085d6',
          cancelButtonColor: '#d33',
          confirmButtonText: 'Cerrar sesión en otros dispositivos',
          cancelButtonText: 'Cancelar'
        }).then((result) => {
          if (result.isConfirmed) {
            login({ ...dataForm, force: true });
          }
        });
      }
    }
  };
  return (
    <form
      className="flex flex-col gap-3 w-full px-4 pt-5"
      onSubmit={handleSubmit(onSubmit)}
    >
      <h2 className="text-2xl font-bold">Iniciar Sesión</h2>

      <input
        className="input"
        type="email"
        placeholder="Ingresa tu correo"
        {...register("email")}
      />
      {errors.email && (
        <span className="error-validation">{errors.email.message}</span>
      )}
      <div className="relative">
        <input
          className="input pr-10"
          type={showPassword ? "text" : "password"}
          placeholder="Ingresa tu contraseña"
          {...register("password")}
        />
        <button
          type="button"
          onClick={() => setShowPassword((prev) => !prev)}
          className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-500"
        >
          {showPassword ? <FiEyeOff /> : <FiEye />}
        </button>
      </div>
      {errors.password && (
        <span className="error-validation">{errors.password.message}</span>
      )}

      <button
        type="submit"
        className="btn"
        disabled={loginStatus === "pending"}
      >
        {loginStatus === "pending" ? "Iniciando sesión..." : "Iniciar Sesión"}
      </button>

      <div className="flex justify-center my-3">
        <GoogleLogin
          onSuccess={async (credentialResponse) => {
            try {
              await loginWithGoogle(credentialResponse.credential);
            } catch (error) {
              if (error.response?.status === 409) {
                Swal.fire({
                  title: 'Sesión Activa',
                  text: "Tu cuenta de Google ya tiene una sesión activa en otro dispositivo.",
                  icon: 'warning',
                  showCancelButton: true,
                  confirmButtonColor: '#3085d6',
                  cancelButtonColor: '#d33',
                  confirmButtonText: 'Cerrar sesión en otros dispositivos',
                  cancelButtonText: 'Cancelar'
                }).then((result) => {
                  if (result.isConfirmed) {
                    loginWithGoogle(credentialResponse.credential, true);
                  }
                });
              }
            }
          }}
          onError={() => {
            console.log("Login Failed");
          }}
          useOneTap
          shape="circle"
          theme="outline"
        />
      </div>

      <Link className="text-blue-900" to="/user/recuperar">
        ¿Olvidaste tu contraseña?
      </Link>

      <hr className="border-1 border-gray-300 my-2" />

      <Link to="/register">
        <button type="button" className="btn bg-green-600 mx-auto">
          Crear una cuenta
        </button>
      </Link>
    </form>
  );
}

export default LoginUser;
