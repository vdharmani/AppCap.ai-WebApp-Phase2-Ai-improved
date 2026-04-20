// ---------------------------- API BASE URL ------------------------------------

export const API_CONFIG = {
  // BASE_URL: "http://localhost:3488",
  BASE_URL: "https://appcap.ai",
  VERSION: "/api/v1",
};

export const API_BASE_URL = `${API_CONFIG.BASE_URL}${API_CONFIG.VERSION}`;
export const API_BASE_URL_WITHOUT_VERSION = API_CONFIG.BASE_URL; // For partner APIs

export const APP_NAME = "AppCap.ai";


// --------------------------- AUTH URL ------------------------------------
export const STANDARD_SIGNUP = "/user/auth/signup";
export const STANDARD_LOGIN = "/user/auth/login";
export const USER_PROFILE = "/user/profile";
export const GOOGLE_LOGIN = "/user/auth/google-login";
export const APPLE_LOGIN = "/user/auth/apple-login";
export const FORGOT_PASSWORD = "/user/auth/forgot-password";
export const LOG_OUT = "/user/auth/logout";
export const DELETE_ACCOUNT = "/user/auth/delete-account";
export const CHANGE_PASSWORD = "/user/auth/change-password";
export const EDIT_PROFILE = "/user/edit-profile";

export const TEMPORARY_UPLOAD = "/user/temp-upload";
export const START_TRANSLATION = "/user/homeV2web";
export const REVIEW_WITH_AI = "/ai/correct-text";
export const LANGUAGES = "/user/languages";
export const CHECK_POSTING_ACCESS = "/user/check-posting-access";


// ----------------------------- OTHER URLS ------------------------------------
export const CREATE_CREDIT_SESSION = "/user/web/create-credit-session";
export const HOME = "/user/home";
export const PURCHASE_CREDIT= "/purchase/credits";
export const CREATE_STRIPE_INTENT = "/purchase/create-intent";
export const MEDIA_LIST="/user/media";
export const MEDIA_DETAILS = "/user/media-details"; 
export const DELETE_MEDIA="/user/media";
export const WEBHOOK = "/user/web/stripe-webhook";
export const UPDATE_THEME = "/user/set-theme";

export const PARTNER_SIGNUP = "/partner/auth/signup";
export const CREATE_STRIPE_ACCOUNT = "/user/web/create-stripe-account";


export const UPLOAD_VIDEO = "/user/homeV2";
export const GET_FAQS = "/user/faqs";
export const CONTACT_US = "/user/auth/contact-us";
export const HELP_SUPPORT = "/user/auth/help-support";