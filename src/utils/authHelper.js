export const hasAccessToDashboard = (user) =>
    !(user?.plan_id === 0 && user?.credits === 0 && user?.long_video_credits === 0);

export const needsPlan = (user) =>
    user?.plan_id === 0 && user?.credits === 0 && user?.long_video_credits === 0;

export const isAuthenticated = (token) => !!token;

export const clearAuth = () => {
    localStorage.removeItem("appcap_key");
    sessionStorage.removeItem("appcap_key");
};