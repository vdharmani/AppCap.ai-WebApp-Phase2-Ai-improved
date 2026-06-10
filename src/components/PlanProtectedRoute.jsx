import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { needsPlan } from "../utils/authHelper";
import Loader from "../components/Loader";
import { useEffect, useRef, useState } from "react";

const PlanProtectedRoute = () => {
  const { user, refreshUser } = useAuth();
  const location = useLocation();
  const userRef = useRef(user);
  const [checkingPayment, setCheckingPayment] = useState(false);

  useEffect(() => {
    userRef.current = user;
  }, [user]);

  const params = new URLSearchParams(location.search);
  const sessionId = params.get("session_id");

  useEffect(() => {
    if (!sessionId) return;

    setCheckingPayment(true);

    let attempts = 5;
    const interval = setInterval(async () => {
      try {
        await refreshUser();
      } catch (err) {
        // refreshUser failure is non-fatal; keep polling
      }

      attempts--;

      const currentUser = userRef.current;
      const planActivated = currentUser && !needsPlan(currentUser);

      if (planActivated || attempts === 0) {
        clearInterval(interval);
        setCheckingPayment(false);

        const url = new URL(window.location.href);
        url.searchParams.delete("session_id");
        window.history.replaceState({}, "", url.toString());
      }
    }, 2000);

    return () => clearInterval(interval);
  }, [sessionId, refreshUser]);

  if (!user) return <Loader visible />;

  if (checkingPayment) return <Loader visible text="Activating your plan..." />;

  if (needsPlan(user)) return <Navigate to="/choose-plan" replace />;

  return <Outlet />;
};

export default PlanProtectedRoute;
