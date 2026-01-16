import { Navigate, Outlet } from "react-router";
import { useAuthMotorizadoLogin } from "../../context";

function ProtectedMotorizado({ children }) {
  const { isAuthMotorizado } = useAuthMotorizadoLogin();
  if (!isAuthMotorizado) return <Navigate to="/loginmotorizado" />;
  return children ? children : <Outlet />;
}

export default ProtectedMotorizado;
