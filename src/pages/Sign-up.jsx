import { useEffect, useState } from "react";
import { useGoogleLogin } from "@react-oauth/google";
import AppleSignin from "react-apple-signin-auth";
import { useLocation, Link, useNavigate } from "react-router-dom";
import { showSuccess, showError } from "../services/toastService";
import { useLoader } from "../contexts/LoaderContext";
import apiClient from "../api/apiClient";
import { useAuth } from "../contexts/AuthContext";
import { STANDARD_SIGNUP, GOOGLE_LOGIN, APPLE_LOGIN } from "../api/ApiUrl";
import Seo from "../components/Seo";

const generateRandomToken = (length = 32) => {
    const array = new Uint8Array(length);
    crypto.getRandomValues(array);
    return Array.from(array, b => b.toString(16).padStart(2, "0")).join("");
};

const Signup = () => {
    const { login } = useAuth();
    const appleClientId = process.env.REACT_APP_APPLE_CLIENT_ID;
    const appleRedirectUri = process.env.REACT_APP_APPLE_REDIRECT_URI;
    const location = useLocation();
    const [appleState] = useState(() => generateRandomToken());
    const [appleNonce] = useState(() => generateRandomToken());
    const navigate = useNavigate();
    const { showLoader, hideLoader } = useLoader();
    const [fullName, setFullName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [refCode, setRefCode] = useState("");
    const [isRefFromLink, setIsRefFromLink] = useState(false);
    const [isAgreed, setIsAgreed] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    useEffect(() => {
        const params = new URLSearchParams(location.search);
        let ref = params.get("ref");
        if (!ref) {
            ref = localStorage.getItem("ref_code");
        }
        if (ref) {
            setRefCode(ref);
            setIsRefFromLink(true);
        }
    }, [location.search]);

    const handleSubmit = async (e) => {
        e.preventDefault();

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

        if (!fullName || !email || !password || !confirmPassword) {
            showError("All fields are required");
            return;
        }

        if (!emailRegex.test(email)) {
            showError("Please enter a valid email address");
            return;
        }

        if (!passwordRegex.test(password)) {
            showError(
                "Password must be at least 8 characters and include uppercase, lowercase, number, and special character"
            );
            return;
        }

        if (password !== confirmPassword) {
            showError("Passwords do not match");
            return;
        }

        if (!isAgreed) {
            showError("Please agree to the Terms & Conditions and Privacy Policy");
            return;
        }

        const payload = {
            full_name: fullName,
            email: email,
            password: password,
            confirm_password: confirmPassword,
            referred_by_code: refCode || null,
        };

        try {
            showLoader();
            const response = await apiClient.post(STANDARD_SIGNUP, payload);
            showSuccess(response?.data?.message || "Signup successful!");
            localStorage.removeItem("ref_code");
            navigate("/login");
        } catch (error) {
            showError(error.message);
        } finally {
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
                    referred_by_code: refCode || null,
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
                referred_by_code: refCode || null,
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

    return (
        <>
            <Seo
                title="Sign Up"
                description="Create your free AppCap.ai account and start preparing captions in 100+ languages."
                path="/sign-up"
                noindex
            />
            <div className="common_bg">
                <div className="login_sec">
                    <div className="cstm_container">
                        <div className="box">
                            <h1>Sign Up</h1>
                            <h5>Enter your email and password to sign up</h5>

                            <form onSubmit={handleSubmit}>

                                {/* Name */}
                                <div className="form-group">
                                    <label>Name</label>
                                    <input className="form-control"
                                        type="text"
                                        placeholder="Enter Name"
                                        value={fullName}
                                        onChange={(e) => {
                                            const value = e.target.value;
                                            if (/^[A-Za-z\s]*$/.test(value)) {
                                                setFullName(value);
                                            }
                                        }}
                                        minLength={3}
                                        maxLength={25}
                                        required
                                    />
                                    <span>
                                        <svg width="14" height="17" viewBox="0 0 14 17" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <path d="M12.5 15.833V14.1663C12.5 13.2823 12.1489 12.4344 11.5237 11.8093C10.8986 11.1842 10.0508 10.833 9.16671 10.833H4.16671C3.28265 10.833 2.43481 11.1842 1.80968 11.8093C1.18456 12.4344 0.833374 13.2823 0.833374 14.1663V15.833" stroke="#9CA3AF" stroke-width="1.66667" stroke-linecap="round" stroke-linejoin="round" />
                                            <path d="M6.66671 7.49967C8.50766 7.49967 10 6.00729 10 4.16634C10 2.32539 8.50766 0.833008 6.66671 0.833008C4.82576 0.833008 3.33337 2.32539 3.33337 4.16634C3.33337 6.00729 4.82576 7.49967 6.66671 7.49967Z" stroke="#9CA3AF" stroke-width="1.66667" stroke-linecap="round" stroke-linejoin="round" />
                                        </svg>
                                    </span>
                                </div>

                                {/* Email */}
                                <div className="form-group">
                                    <label>Email Address</label>
                                    <input className="form-control" type="email" placeholder="Enter Email Address" value={email} onChange={(e) => setEmail(e.target.value)} required />
                                    <span>
                                        <svg width="19" height="15" viewBox="0 0 19 15" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <path d="M17.5001 3.33301L10.0076 8.10551C9.75335 8.25318 9.46455 8.33097 9.17052 8.33097C8.87649 8.33097 8.58769 8.25318 8.33343 8.10551L0.833435 3.33301" stroke="#9CA3AF" stroke-width="1.66667" stroke-linecap="round" stroke-linejoin="round" />
                                            <path d="M15.8334 0.833008H2.5001C1.57963 0.833008 0.833435 1.5792 0.833435 2.49967V12.4997C0.833435 13.4201 1.57963 14.1663 2.5001 14.1663H15.8334C16.7539 14.1663 17.5001 13.4201 17.5001 12.4997V2.49967C17.5001 1.5792 16.7539 0.833008 15.8334 0.833008Z" stroke="#9CA3AF" stroke-width="1.66667" stroke-linecap="round" stroke-linejoin="round" />
                                        </svg>
                                    </span>
                                </div>

                                {/* Password */}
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
                                            <path d="M14.1667 8.33301H2.49999C1.57952 8.33301 0.833328 9.0792 0.833328 9.99967V15.833C0.833328 16.7535 1.57952 17.4997 2.49999 17.4997H14.1667C15.0871 17.4997 15.8333 16.7535 15.8333 15.833V9.99967C15.8333 9.0792 15.0871 8.33301 14.1667 8.33301Z" stroke="#9CA3AF" stroke-width="1.66667" stroke-linecap="round" stroke-linejoin="round" />
                                            <path d="M4.16666 8.33301V4.99967C4.16666 3.89461 4.60564 2.8348 5.38704 2.0534C6.16845 1.27199 7.22825 0.833008 8.33332 0.833008C9.43839 0.833008 10.4982 1.27199 11.2796 2.0534C12.061 2.8348 12.5 3.89461 12.5 4.99967V8.33301" stroke="#9CA3AF" stroke-width="1.66667" stroke-linecap="round" stroke-linejoin="round" />
                                        </svg>
                                    </span>
                                    <span className="eye" onClick={() => setShowPassword(!showPassword)} style={{ cursor: "pointer" }}>
                                        {showPassword ? (
                                            // Open Eye SVG (Show Password)
                                            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                <path d="M10 4.16699C6.66667 4.16699 3.83333 6.25033 2.5 10.0003C3.83333 13.7503 6.66667 15.8337 10 15.8337C13.3333 15.8337 16.1667 13.7503 17.5 10.0003C16.1667 6.25033 13.3333 4.16699 10 4.16699Z" stroke="#9CA3AF" strokeWidth="1.66667" strokeLinecap="round" strokeLinejoin="round" />
                                                <path d="M10 12.5003C11.3807 12.5003 12.5 11.381 12.5 10.0003C12.5 8.61962 11.3807 7.50033 10 7.50033C8.61929 7.50033 7.5 8.61962 7.5 10.0003C7.5 11.381 8.61929 12.5003 10 12.5003Z" stroke="#9CA3AF" strokeWidth="1.66667" strokeLinecap="round" strokeLinejoin="round" />
                                            </svg>
                                        ) : (
                                            // Closed Eye SVG (Hide Password)
                                            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                <path d="M8.94416 4.22991C10.8853 3.99858 12.8488 4.40893 14.5349 5.39829C16.2209 6.38764 17.5368 7.90164 18.2817 9.70908C18.3511 9.89617 18.3511 10.102 18.2817 10.2891C17.9749 11.0313 17.5702 11.7292 17.0783 12.3641M11.7367 11.7982C11.2652 12.2536 10.6336 12.5056 9.97815 12.4999C9.32266 12.4942 8.69563 12.2313 8.23211 11.7678C7.76859 11.3043 7.50567 10.6772 7.49997 10.0217C7.49428 9.36626 7.74626 8.73475 8.20166 8.26325" stroke="#9CA3AF" strokeWidth="1.66667" strokeLinecap="round" strokeLinejoin="round" />
                                                <path d="M14.5658 14.5828C13.4604 15.2376 12.2271 15.647 10.9495 15.7832C9.67188 15.9193 8.37996 15.779 7.16136 15.3719C5.94276 14.9647 4.82599 14.3002 3.88684 13.4234C2.94769 12.5467 2.20813 11.4781 1.71833 10.2903C1.64888 10.1032 1.64888 9.89742 1.71833 9.71033C2.45719 7.91854 3.75723 6.4147 5.42333 5.42449M1.66667 1.66699L18.3333 18.3337" stroke="#9CA3AF" strokeWidth="1.66667" strokeLinecap="round" strokeLinejoin="round" />
                                            </svg>
                                        )}
                                    </span>
                                </div>

                                {/* Confirm Password */}
                                <div className="form-group">
                                    <label>Confirm Password</label>
                                    <input
                                        className="form-control"
                                        type={showConfirmPassword ? "text" : "password"}
                                        placeholder="Confirm Password"
                                        value={confirmPassword}
                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                        required
                                    />
                                    <span>
                                        <svg width="17" height="19" viewBox="0 0 17 19" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <path d="M14.1667 8.33301H2.49999C1.57952 8.33301 0.833328 9.0792 0.833328 9.99967V15.833C0.833328 16.7535 1.57952 17.4997 2.49999 17.4997H14.1667C15.0871 17.4997 15.8333 16.7535 15.8333 15.833V9.99967C15.8333 9.0792 15.0871 8.33301 14.1667 8.33301Z" stroke="#9CA3AF" stroke-width="1.66667" stroke-linecap="round" stroke-linejoin="round" />
                                            <path d="M4.16666 8.33301V4.99967C4.16666 3.89461 4.60564 2.8348 5.38704 2.0534C6.16845 1.27199 7.22825 0.833008 8.33332 0.833008C9.43839 0.833008 10.4982 1.27199 11.2796 2.0534C12.061 2.8348 12.5 3.89461 12.5 4.99967V8.33301" stroke="#9CA3AF" stroke-width="1.66667" stroke-linecap="round" stroke-linejoin="round" />
                                        </svg>
                                    </span>
                                    <span className="eye" onClick={() => setShowConfirmPassword(!showConfirmPassword)} style={{ cursor: "pointer" }}>
                                        {showConfirmPassword ? (
                                            // Open Eye
                                            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                <path d="M10 4.16699C6.66667 4.16699 3.83333 6.25033 2.5 10.0003C3.83333 13.7503 6.66667 15.8337 10 15.8337C13.3333 15.8337 16.1667 13.7503 17.5 10.0003C16.1667 6.25033 13.3333 4.16699 10 4.16699Z" stroke="#9CA3AF" strokeWidth="1.66667" strokeLinecap="round" strokeLinejoin="round" />
                                                <path d="M10 12.5003C11.3807 12.5003 12.5 11.381 12.5 10.0003C12.5 8.61962 11.3807 7.50033 10 7.50033C8.61929 7.50033 7.5 8.61962 7.5 10.0003C7.5 11.381 8.61929 12.5003 10 12.5003Z" stroke="#9CA3AF" strokeWidth="1.66667" strokeLinecap="round" strokeLinejoin="round" />
                                            </svg>
                                        ) : (
                                            // Closed Eye
                                            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                <path d="M8.94416 4.22991C10.8853 3.99858 12.8488 4.40893 14.5349 5.39829C16.2209 6.38764 17.5368 7.90164 18.2817 9.70908C18.3511 9.89617 18.3511 10.102 18.2817 10.2891C17.9749 11.0313 17.5702 11.7292 17.0783 12.3641M11.7367 11.7982C11.2652 12.2536 10.6336 12.5056 9.97815 12.4999C9.32266 12.4942 8.69563 12.2313 8.23211 11.7678C7.76859 11.3043 7.50567 10.6772 7.49997 10.0217C7.49428 9.36626 7.74626 8.73475 8.20166 8.26325" stroke="#9CA3AF" strokeWidth="1.66667" strokeLinecap="round" strokeLinejoin="round" />
                                                <path d="M14.5658 14.5828C13.4604 15.2376 12.2271 15.647 10.9495 15.7832C9.67188 15.9193 8.37996 15.779 7.16136 15.3719C5.94276 14.9647 4.82599 14.3002 3.88684 13.4234C2.94769 12.5467 2.20813 11.4781 1.71833 10.2903C1.64888 10.1032 1.64888 9.89742 1.71833 9.71033C2.45719 7.91854 3.75723 6.4147 5.42333 5.42449M1.66667 1.66699L18.3333 18.3337" stroke="#9CA3AF" strokeWidth="1.66667" strokeLinecap="round" strokeLinejoin="round" />
                                            </svg>
                                        )}
                                    </span>
                                </div>

                                {/* Referral Code */}
                                <div className="form-group">
                                    <label>Referral Code</label>
                                    <input
                                        className={`form-control ${isRefFromLink ? "bg-gray-200 text-gray-700 cursor-not-allowed" : ""}`}
                                        type="text"
                                        placeholder="Referral Code"
                                        value={refCode}
                                        onChange={(e) => setRefCode(e.target.value)}
                                        readOnly={isRefFromLink}
                                    />
                                    <span>
                                        <svg width="17" height="19" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <path d="M20.59 13.41L13.42 20.58C13.2343 20.7658 13.0137 20.9134 12.7709 21.0141C12.5281 21.1148 12.2678 21.1666 12.005 21.1666C11.7422 21.1666 11.4819 21.1148 11.2391 21.0141C10.9963 20.9134 10.7757 20.7658 10.59 20.58L2 12V2H12L20.59 10.59C20.9625 10.9647 21.1716 11.4716 21.1716 12C21.1716 12.5284 20.9625 13.0353 20.59 13.41Z" stroke="#9CA3AF" strokeWidth="1.66667" strokeLinecap="round" strokeLinejoin="round" />
                                            <circle cx="7" cy="7" r="1.5" fill="#9CA3AF" />
                                        </svg>
                                    </span>
                                </div>

                                {/* Checkbox */}
                                <div className="flex_box">
                                    <div className="form-check">
                                        <input className="form-check-input" type="checkbox" id="flexCheckDefault" checked={isAgreed} onChange={(e) => setIsAgreed(e.target.checked)} />
                                        <label className="form-check-label" htmlFor="flexCheckDefault">
                                            I agree to the <Link to="/terms-of-service">Terms & Conditions</Link> and <Link to="/privacy-policy">Privacy Policy</Link>
                                        </label>
                                    </div>
                                </div>

                                <button type="submit" className="sub_btn">Sign Up</button>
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

                            <p>Already have an Account? <Link to="/login">Sign In</Link></p>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default Signup;