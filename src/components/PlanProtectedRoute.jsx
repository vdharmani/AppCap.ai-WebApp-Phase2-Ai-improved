import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { needsPlan } from "../utils/authHelper";
import Loader from "../components/Loader";
import { useEffect, useState } from "react";

const PlanProtectedRoute = () => {
  const { user, refreshUser } = useAuth();
  const location = useLocation();

  const [checkingPayment, setCheckingPayment] = useState(false);

  const params = new URLSearchParams(location.search);
  const sessionId = params.get("session_id"); // Stripe checkout session

  useEffect(() => {
    if (!sessionId) return;

    setCheckingPayment(true);

    let attempts = 5;
    const interval = setInterval(async () => {
      try {
        await refreshUser(); // refresh user data from backend
      } catch (err) {
        console.error("Failed to refresh user", err);
      }

      // Stop polling if user now has a plan or credits
      if (!needsPlan(user)) {
        clearInterval(interval);
        setCheckingPayment(false);

        // Clean URL
        const url = new URL(window.location);
        url.searchParams.delete("session_id");
        window.history.replaceState({}, "", url);
      }

      attempts--;
      if (attempts === 0) {
        clearInterval(interval);
        setCheckingPayment(false);

        // Clean URL anyway
        const url = new URL(window.location);
        url.searchParams.delete("session_id");
        window.history.replaceState({}, "", url);
      }
    }, 2000);

    return () => clearInterval(interval);
  }, [sessionId, refreshUser, user]);

  if (!user) return <Loader visible />;

  if (checkingPayment) return <Loader visible text="Activating your plan..." />;

  if (needsPlan(user)) return <Navigate to="/choose-plan" replace />;

  return <Outlet />;
};

export default PlanProtectedRoute;
/*import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { needsPlan } from "../utils/authHelper";
import Loader from "../components/Loader";

const PlanProtectedRoute = () => {
  const { user } = useAuth();

  if (!user) return <Loader visible />;

  if (needsPlan(user)) {
    return <Navigate to="/choose-plan" replace />;
  }

  return <Outlet />;
};

export default PlanProtectedRoute;*/