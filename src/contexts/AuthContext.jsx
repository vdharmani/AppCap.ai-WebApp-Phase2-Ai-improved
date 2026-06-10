import { createContext, useContext, useState, useEffect, useCallback } from "react";
import apiClient from "../api/apiClient";
import { USER_PROFILE } from "../api/ApiUrl";
import { clearAuth } from "../utils/authHelper";

const AUTH_TOKEN_KEY = "appcap_key";
const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const initialToken = localStorage.getItem(AUTH_TOKEN_KEY);
  const [token, setToken] = useState(initialToken);
  const [user, setUser] = useState(null);
  // Only `loading` while we actually have a token to verify. Anonymous
  // visitors see public pages immediately — important for hydration: the
  // pre-rendered HTML reflects the no-token state, so the client's initial
  // render must match.
  const [loading, setLoading] = useState(!!initialToken);

  const logout = useCallback(() => {
    clearAuth();
    setToken(null);
    setUser(null);
    window.location.replace(`${process.env.PUBLIC_URL}/login`);
  }, []);

  const fetchUserProfile = useCallback(async () => {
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
  }, [logout]);

  const refreshUser = useCallback(async () => {
    setLoading(true);
    await fetchUserProfile();
  }, [fetchUserProfile]);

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
  }, [token, user, fetchUserProfile]);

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