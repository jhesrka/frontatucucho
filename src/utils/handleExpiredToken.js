// src/utils/handleExpiredToken.js
import {
  useAuth,
  useAuthAdmin,
  useAuthMotorizado,
  useRedirectStore,
  usePost,
} from "../context";
import { useNavigate } from "react-router-dom";

export function useHandleExpiredToken() {
  const navigate = useNavigate();
  const { isRedirecting, setRedirecting } = useRedirectStore();

  const { logout } = useAuth();
  const { logoutAdmin } = useAuthAdmin();
  const { logoutMotorizado } = useAuthMotorizado();
  const { resetPostState } = usePost(); // Obtener la acción para resetear posts

  async function handleExpiredToken(userType) {
    if (isRedirecting) return; // ya está redirigiendo, no hacer nada
    setRedirecting(true);

    switch (userType) {
      case "user":
        resetPostState(); // Limpiar estado de posts
        logout();
        navigate("/login", { replace: true }); // Usar replace para evitar volver atrás
        break;

      case "admin":
        logoutAdmin();
        navigate("/loginadmin");
        break;
      case "motorizado":
        logoutMotorizado();
        navigate("/loginmotorizado");
        break;
      default:
        // fallback
        navigate("/");
        break;
    }
  }

  return handleExpiredToken;
}
