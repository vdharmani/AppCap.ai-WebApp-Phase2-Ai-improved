import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import Loader from "../components/Loader";

const BasePrivateRoute = () => {
    const { token, user, loading } = useAuth();

    if (loading || (token && !user)) {
        return <Loader visible />;
    }

    return token ? <Outlet /> : <Navigate to="/login" replace />;
};

export default BasePrivateRoute;