import { useNavigate } from "react-router";
import { useAuthMotorizadoLogin } from "../context";

export const useHandleExpiredToken = () => {
  const navigate = useNavigate();

  const logoutMotorizadoExpired = useAuthMotorizadoLogin(
    (state) => state.logoutMotorizadoExpired
  );

  return (userType) => {
    if (userType === "motorizado") {
      logoutMotorizadoExpired(); // 👈 ESTA ES LA FUNCIÓN CORRECTA
      navigate("/motorizado/login", { replace: true });
    }
  };
};