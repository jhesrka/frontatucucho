import { Navigate, Outlet } from "react-router";
import { useAuthMotorizadoLogin } from "../../context";

function PublicMotorizado({ children }) {
  const { isAuthMotorizado } = useAuthMotorizadoLogin();
  if (isAuthMotorizado) return <Navigate to="/motorizado" />;
  return children ? children : <Outlet />;
}

export default PublicMotorizado;
