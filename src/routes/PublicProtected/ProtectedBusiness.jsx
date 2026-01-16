import { Navigate, Outlet } from "react-router-dom";
import { useAuthBusiness } from "../../context/business/AuthBusiness";

export const ProtectedBusiness = () => {
    const { isAuthenticated, token } = useAuthBusiness();

    if (!isAuthenticated || !token) {
        return <Navigate to="/business/login" />;
    }

    return <Outlet />;
};
