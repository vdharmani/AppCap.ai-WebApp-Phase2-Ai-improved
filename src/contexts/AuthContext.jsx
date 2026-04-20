import { createContext, useContext, useState, useEffect } from "react";
import apiClient from "../api/apiClient";
import { USER_PROFILE } from "../api/ApiUrl";
import { hasAccessToDashboard } from "../utils/authHelper";
import { clearAuth } from "../utils/authHelper";

const AUTH_TOKEN_KEY = "appcap_key";
const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(localStorage.getItem(AUTH_TOKEN_KEY));
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const logout = () => {
    clearAuth();
    setToken(null);
    setUser(null);
    window.location.replace(`${process.env.PUBLIC_URL}/login`);
  };

  const fetchUserProfile = async () => {
    try {
      const res = await apiClient.get(USER_PROFILE);
      if (res.data.code === 200) {
        const userData = res.data.data;
        setUser(userData);
        if (userData.access_token) {
          localStorage.setItem(AUTH_TOKEN_KEY, userData.access_token);
          setToken(userData.access_token);
        }
      } else {
        logout();
      }
    } catch {
      logout();
    } finally {
      setLoading(false);
    }
  };

  const refreshUser = async () => {
    setLoading(true);
    await fetchUserProfile();
  };

  useEffect(() => {
    let isMounted = true;
    const init = async () => {
      if (!token) {
        if (isMounted) setLoading(false);
        return;
      }
      if (!user) {
        await fetchUserProfile();
      } else {
        if (isMounted) setLoading(false);
      }
    };
    init();
    return () => {
      isMounted = false;
    };
  }, [token]);

  // const login = (resData, navigate) => {
  //   localStorage.setItem(AUTH_TOKEN_KEY, resData.access_token);
  //   setToken(resData.access_token);
  //   setUser(resData);
  //   if (!hasAccessToDashboard(resData)) {
  //     navigate("/choose-plan", { replace: true });
  //   } else {
  //     navigate("/dashboard", { replace: true });
  //   }
  // };

  const login = (resData) => {
    localStorage.setItem(AUTH_TOKEN_KEY, resData.access_token);
    setToken(resData.access_token);
    setUser(resData);
  };

  return (
    <AuthContext.Provider value={{ token, user, login, logout, loading, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);