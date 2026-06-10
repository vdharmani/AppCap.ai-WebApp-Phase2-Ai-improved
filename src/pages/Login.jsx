import { useState, useEffect } from "react";
import { useGoogleLogin } from "@react-oauth/google";
import AppleSignin from "react-apple-signin-auth";
import { Link, useNavigate } from "react-router-dom";
import { showSuccess, showError } from "../services/toastService";
import { useLoader } from "../contexts/LoaderContext";
import apiClient from "../api/apiClient";
import { STANDARD_LOGIN, GOOGLE_LOGIN, APPLE_LOGIN } from "../api/ApiUrl";
import { useAuth } from "../contexts/AuthContext";
import Seo from "../components/Seo";

const generateRandomToken = (length = 32) => {
    const array = new Uint8Array(length);
    crypto.getRandomValues(array);
    return Array.from(array, b => b.toString(16).padStart(2, "0")).join("");
};

const Login = () => {
    const navigate = useNavigate();
    const { showLoader, hideLoader } = useLoader();
    const { login } = useAuth();
    const appleClientId = process.env.REACT_APP_APPLE_CLIENT_ID;
    const appleRedirectUri = process.env.REACT_APP_APPLE_REDIRECT_URI;
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [rememberMe, setRememberMe] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [appleState] = useState(() => generateRandomToken());
    const [appleNonce] = useState(() => generateRandomToken());

    useEffect(() => {
        const savedEmail = localStorage.getItem("rememberedEmail");
        if (savedEmail) {
            setEmail(savedEmail);
            setRememberMe(true);
        }
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!email || !password) {
            showError("Please enter both email and password");
            return;
        }

        try {
            setIsLoading(true);
            showLoader();

            const response = await apiClient.post(STANDARD_LOGIN, { email, password, device_type: "Web" });
            const resData = response.data?.data;

            if (response.data?.success || response.status === 200) {
                if (rememberMe) {
                    localStorage.setItem("rememberedEmail", email);
                } else {
                    localStorage.removeItem("rememberedEmail");
                }

                login(resData);
                showSuccess("Login successful!");
                navigate("/dashboard", { replace: true });
            }
        } catch (error) {
            const errorMessage =
                error.response?.data?.message ||
                error.message ||
                "Login failed. Please try again.";
            showError(errorMessage);
        } finally {
            setIsLoading(false);
            hideLoader();
        }
    };

    const googleLogin = useGoogleLogin({
        flow: "implicit",
        onSuccess: async (tokenResponse) => {
            try {
                showLoader();
                const userInfo = await fetch(
                    "https://www.googleapis.com/oauth2/v3/userinfo",
                    {
                        headers: {
                            Authorization: `Bearer ${tokenResponse.access_token}`,
                        },
                    }
                ).then(res => res.json());

                const payload = {
                    email: userInfo.email,
                    full_name: userInfo.name,
                    profile_image: userInfo.picture,
                    google_token: userInfo.sub,
                    google_access_token: tokenResponse.access_token,
                    device_type: "Web",
                };

                const response = await apiClient.post(GOOGLE_LOGIN, payload);
                const resData = response.data?.data;
                if (response.data?.code === 200) {
                    login(resData);
                    showSuccess("Login successful!");
                    localStorage.removeItem("ref_code");
                    navigate("/dashboard", { replace: true });
                }
            } catch (error) {
                showError(error.message || "Google Login Failed");
            } finally {
                hideLoader();
            }
        },
    });

    const handleAppleSuccess = async (response) => {
        try {
            showLoader();

            const idToken = response.authorization.id_token;
            const appleSubPayload = JSON.parse(atob(idToken.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
            const fullName = response.user?.name
                ? `${response.user.name.firstName || ""} ${response.user.name.lastName || ""}`.trim()
                : "Apple User";

            const payload = {
                full_name: fullName,
                apple_token: appleSubPayload.sub,
                id_token: idToken,
                device_type: "Web",
                profile_image: null,
            };

            const apiResponse = await apiClient.post(APPLE_LOGIN, payload);
            const resData = apiResponse.data?.data;
            if (apiResponse.data?.code === 200) {
                login(resData);
                showSuccess("Login successful!");
                localStorage.removeItem("ref_code");
                navigate("/dashboard", { replace: true });
            }
        } catch (error) {
            showError(error.message || "Apple Login Failed");
        } finally {
            hideLoader();
        }
    };

    const togglePasswordVisibility = () => {
        setShowPassword(!showPassword);
    };

    return (
        <>
            <Seo
                title="Sign In"
                description="Sign in to your AppCap.ai account to manage captions, languages, and plan settings."
                path="/login"
                noindex
            />
            <div className="common_bg">
                <div className="login_sec">
                    <div className="cstm_container">
                        <div className="box">
                            <h1>Sign In</h1>

                            <form onSubmit={handleSubmit}>
                                {/* Email Field */}
                                <div className="form-group">
                                    <label>Email Address</label>
                                    <input
                                        className="form-control"
                                        type="email"
                                        placeholder="Enter Email Address"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        required
                                    />
                                    <span>
                                        <svg width="19" height="15" viewBox="0 0 19 15" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <path d="M17.5001 3.33301L10.0076 8.10551C9.75335 8.25318 9.46455 8.33097 9.17052 8.33097C8.87649 8.33097 8.58769 8.25318 8.33343 8.10551L0.833435 3.33301" stroke="#9CA3AF" strokeWidth="1.66667" strokeLinecap="round" strokeLinejoin="round" />
                                            <path d="M15.8334 0.833008H2.5001C1.57963 0.833008 0.833435 1.5792 0.833435 2.49967V12.4997C0.833435 13.4201 1.57963 14.1663 2.5001 14.1663H15.8334C16.7539 14.1663 17.5001 13.4201 17.5001 12.4997V2.49967C17.5001 1.5792 16.7539 0.833008 15.8334 0.833008Z" stroke="#9CA3AF" strokeWidth="1.66667" strokeLinecap="round" strokeLinejoin="round" />
                                        </svg>
                                    </span>
                                </div>

                                {/* Password Field */}
                                <div className="form-group">
                                    <label>Password</label>
                                    <input
                                        className="form-control"
                                        type={showPassword ? "text" : "password"}
                                        placeholder="Enter Password"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        required
                                    />
                                    <span>
                                        <svg width="17" height="19" viewBox="0 0 17 19" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <path d="M14.1667 8.33301H2.49999C1.57952 8.33301 0.833328 9.0792 0.833328 9.99967V15.833C0.833328 16.7535 1.57952 17.4997 2.49999 17.4997H14.1667C15.0871 17.4997 15.8333 16.7535 15.8333 15.833V9.99967C15.8333 9.0792 15.0871 8.33301 14.1667 8.33301Z" stroke="#9CA3AF" strokeWidth="1.66667" strokeLinecap="round" strokeLinejoin="round" />
                                            <path d="M4.16666 8.33301V4.99967C4.16666 3.89461 4.60564 2.8348 5.38704 2.0534C6.16845 1.27199 7.22825 0.833008 8.33332 0.833008C9.43839 0.833008 10.4982 1.27199 11.2796 2.0534C12.061 2.8348 12.5 3.89461 12.5 4.99967V8.33301" stroke="#9CA3AF" strokeWidth="1.66667" strokeLinecap="round" strokeLinejoin="round" />
                                        </svg>
                                    </span>

                                    {/* Eye Icon for Password Toggle */}
                                    <span className="eye" onClick={togglePasswordVisibility} style={{ cursor: "pointer" }}>
                                        {showPassword ? (
                                            // Eye Off (Crossed) SVG
                                            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                <path d="M8.94416 4.22991C10.8853 3.99858 12.8488 4.40893 14.5349 5.39829C16.2209 6.38764 17.5368 7.90164 18.2817 9.70908C18.3511 9.89617 18.3511 10.102 18.2817 10.2891C17.9749 11.0313 17.5702 11.7292 17.0783 12.3641M11.7367 11.7982C11.2652 12.2536 10.6336 12.5056 9.97815 12.4999C9.32266 12.4942 8.69563 12.2313 8.23211 11.7678C7.76859 11.3043 7.50567 10.6772 7.49997 10.0217C7.49428 9.36626 7.74626 8.73475 8.20166 8.26325" stroke="#9CA3AF" strokeWidth="1.66667" strokeLinecap="round" strokeLinejoin="round" />
                                                <path d="M14.5658 14.5828C13.4604 15.2376 12.2271 15.647 10.9495 15.7832C9.67188 15.9193 8.37996 15.779 7.16136 15.3719C5.94276 14.9647 4.82599 14.3002 3.88684 13.4234C2.94769 12.5467 2.20813 11.4781 1.71833 10.2903C1.64888 10.1032 1.64888 9.89742 1.71833 9.71033C2.45719 7.91854 3.75723 6.4147 5.42333 5.42449M1.66667 1.66699L18.3333 18.3337" stroke="#9CA3AF" strokeWidth="1.66667" strokeLinecap="round" strokeLinejoin="round" />
                                            </svg>
                                        ) : (
                                            // Eye SVG (Visible)
                                            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                <path d="M10 4.16667C13.3333 4.16667 16.25 6.25 17.9167 10C16.25 13.75 13.3333 15.8333 10 15.8333C6.66667 15.8333 3.75 13.75 2.08333 10C3.75 6.25 6.66667 4.16667 10 4.16667Z" stroke="#9CA3AF" strokeWidth="1.66667" strokeLinecap="round" strokeLinejoin="round" />
                                                <circle cx="10" cy="10" r="2.5" stroke="#9CA3AF" strokeWidth="1.66667" />
                                            </svg>
                                        )}
                                    </span>
                                </div>

                                {/* Remember Me & Forgot Password */}
                                <div className="flex_box">
                                    <div className="form-check">
                                        <input
                                            className="form-check-input"
                                            type="checkbox"
                                            id="flexCheckDefault"
                                            checked={rememberMe}
                                            onChange={(e) => setRememberMe(e.target.checked)}
                                        />
                                        <label className="form-check-label" htmlFor="flexCheckDefault">
                                            Remember me
                                        </label>
                                    </div>
                                    <Link to="/Forgot-password">Forgot Password?</Link>
                                </div>

                                {/* Submit Button */}
                                <button
                                    className="sub_btn"
                                    type="submit"
                                    disabled={isLoading}
                                >
                                    {isLoading ? "Signing In..." : "Sign In"}
                                </button>
                            </form>

                            <div className="line"><span>or sign in using</span></div>

                            <div className="socail">
                                <div onClick={() => googleLogin()} style={{ cursor: "pointer" }}>
                                    <img src={`${process.env.PUBLIC_URL}/assets/images/google-icon.svg`} alt="Google" />
                                </div>

                                <AppleSignin
                                    authOptions={{
                                        clientId: appleClientId,
                                        scope: "email name",
                                        redirectURI: appleRedirectUri,
                                        usePopup: true,
                                        state: appleState,
                                        nonce: appleNonce,
                                    }}
                                    onSuccess={handleAppleSuccess}
                                    onError={() => {
                                        showError("Apple Login Failed");
                                    }}
                                    render={(props) => (
                                        <div onClick={props.onClick} style={{ cursor: "pointer" }}>
                                            <img src={`${process.env.PUBLIC_URL}/assets/images/apple-icon.svg`} alt="Apple" />
                                        </div>
                                    )}
                                />
                            </div>

                            <p>Don't have an account? <Link to="/Sign-up">Sign Up</Link></p>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default Login;