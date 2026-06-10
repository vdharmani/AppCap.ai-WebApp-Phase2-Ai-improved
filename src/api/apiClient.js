import axios from "axios";
import { API_BASE_URL, API_BASE_URL_WITHOUT_VERSION, PARTNER_SIGNUP } from "./ApiUrl";
import { showError } from "../services/toastService";
import { clearAuth } from "../utils/authHelper";

// =======================================
// CONSTANTS
// =======================================
const AUTH_TOKEN_KEY = "appcap_key";

// =======================================
// CREATE AXIOS INSTANCE
// =======================================
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000, // 15 seconds
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

// =======================================
// REQUEST INTERCEPTOR
// =======================================
apiClient.interceptors.request.use(
  (config) => {
    const isPartnerSignup = config.url === PARTNER_SIGNUP;

    // Override baseURL for partner signup to remove version prefix
    if (isPartnerSignup) {
      config.baseURL = API_BASE_URL_WITHOUT_VERSION;
    }
    const token = localStorage.getItem(AUTH_TOKEN_KEY);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// =======================================
// LOGOUT HELPER
// =======================================
let isRedirecting = false;

const handleLogout = (message = "Session expired. Please log in again.") => {
  if (isRedirecting) return;
  isRedirecting = true;

  showError(message);

  // Remove token
  clearAuth();

  // Redirect to login
  setTimeout(() => {
    window.location.replace("/login");
  }, 2000);
};

// =======================================
// RESPONSE INTERCEPTOR
// =======================================
apiClient.interceptors.response.use(
  (response) => {
    // Handle API returning code 401 (even if HTTP status 200)
    if (response?.data?.code === 401) {
      handleLogout(response?.data?.message);
      return Promise.reject({
        status: 401,
        data: response.data,
        message: response.data.message || "Unauthorized",
      });
    }
    return response;
  },
  (error) => {
    const status = error?.response?.status;
    const data = error?.response?.data;

    // Handle HTTP 401 or API code 401
    if (status === 401 || data?.code === 401) {
      handleLogout(data?.message);
      return Promise.reject({
        status: 401,
        data: data || null,
        message: data?.message || "Unauthorized",
      });
    }

    // Normalized error responses
    if (error?.response) {
      return Promise.reject({
        status,
        data,
        message: data?.message || data?.error || "Something went wrong",
      });
    }

    // Request timeout
    if (error?.code === "ECONNABORTED") {
      return Promise.reject({
        status: 408,
        message: "Request timeout. Please try again.",
      });
    }

    // Network error
    return Promise.reject({
      status: 500,
      message: "Network error. Please check your connection.",
    });
  }
);

export default apiClient;