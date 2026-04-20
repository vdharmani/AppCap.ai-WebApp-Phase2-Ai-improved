import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import Loader from "../components/Loader";
import { hasAccessToDashboard } from "../utils/authHelper";

const PublicRoute = () => {
  const { token, user, loading } = useAuth();

  if (loading || (token && !user)) {
    return <Loader visible />;
  }

  if (token && user) {
    return hasAccessToDashboard(user)
      ? <Navigate to="/dashboard" replace />
      : <Navigate to="/choose-plan" replace />;
  }

  return <Outlet />;
};

export default PublicRoute;