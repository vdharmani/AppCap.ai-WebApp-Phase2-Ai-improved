import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { showSuccess, showError } from "../services/toastService";
import { useLoader } from "../contexts/LoaderContext";
import apiClient from "../api/apiClient";
import { FORGOT_PASSWORD } from "../api/ApiUrl";
import Seo from "../components/Seo";

const ForgotPassword = () => {
    const [email, setEmail] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const { showLoader, hideLoader } = useLoader();
    const [cooldown, setCooldown] = useState(false);
    const [timer, setTimer] = useState(0);
    const navigate = useNavigate();

    useEffect(() => {
        return () => {
            setEmail("");
        };
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!email.trim()) {
            showError("Please enter your email address");
            return;
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            showError("Please enter a valid email address");
            return;
        }

        if (cooldown) {
            showError(`Please wait ${timer} seconds before trying again`);
            return;
        }

        try {
            setIsLoading(true);
            showLoader();

            const payload = {
                email: email.trim()
            };

            const response = await apiClient.post(FORGOT_PASSWORD, payload);

            if (response.data?.success || response.status === 200) {
                showSuccess(response.data.message);

                setCooldown(true);
                setTimer(60);

                const interval = setInterval(() => {
                    setTimer((prev) => {
                        if (prev <= 1) {
                            clearInterval(interval);
                            setCooldown(false);
                            return 0;
                        }
                        return prev - 1;
                    });
                }, 1000);

                setTimeout(() => {
                    navigate("/login");
                }, 1000);
            }

        } catch (error) {
            showError(error.message || "An error occurred while sending the reset link. Please try again.");
        } finally {
            setIsLoading(false);
            hideLoader();
        }
    };

    return (
        <>
            <Seo
                title="Forgot Password"
                description="Reset your AppCap.ai account password."
                path="/forgot-password"
                noindex
            />
            <div className="common_bg">
                <div className="login_sec">
                    <div className="cstm_container">
                        <div className="box">
                            <h1>Forgot Password</h1>
                            <h5>Enter your email to reset your password</h5>

                            <form onSubmit={handleSubmit}>
                                <div className="form-group">
                                    <label>Email Address</label>
                                    <div className="input_with_icon">
                                        <input
                                            className="form-control"
                                            type="email"
                                            placeholder="Enter Email Address"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            disabled={isLoading}
                                            required
                                        />
                                        <span>
                                            <svg width="19" height="15" viewBox="0 0 19 15" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                <path d="M17.5001 3.33301L10.0076 8.10551C9.75335 8.25318 9.46455 8.33097 9.17052 8.33097C8.87649 8.33097 8.58769 8.25318 8.33343 8.10551L0.833435 3.33301" stroke="#9CA3AF" stroke-width="1.66667" stroke-linecap="round" stroke-linejoin="round" />
                                                <path d="M15.8334 0.833008H2.5001C1.57963 0.833008 0.833435 1.5792 0.833435 2.49967V12.4997C0.833435 13.4201 1.57963 14.1663 2.5001 14.1663H15.8334C16.7539 14.1663 17.5001 13.4201 17.5001 12.4997V2.49967C17.5001 1.5792 16.7539 0.833008 15.8334 0.833008Z" stroke="#9CA3AF" stroke-width="1.66667" stroke-linecap="round" stroke-linejoin="round" />
                                            </svg>
                                        </span>
                                    </div>
                                </div>

                                <button
                                    className="sub_btn"
                                    type="submit"
                                    disabled={isLoading || cooldown}
                                >
                                    {isLoading
                                        ? "Sending Reset Link..."
                                        : cooldown
                                            ? `Try again in ${timer}s`
                                            : "Reset Password"}
                                </button>
                            </form>

                            <div className="text-center mt-3">
                                <Link to="/login" className="back_to_login">
                                    Back to Login
                                </Link>
                            </div>
                            
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default ForgotPassword;