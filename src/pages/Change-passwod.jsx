    import { useState, useEffect } from "react";
    import { Link, useNavigate } from "react-router-dom";
    import { showSuccess, showError } from "../services/toastService";
    import { useLoader } from "../contexts/LoaderContext";
    import apiClient from "../api/apiClient";
    import { CHANGE_PASSWORD } from "../api/ApiUrl";

    const ChangePassword = () => {
        const [oldPassword, setOldPassword] = useState("");
        const [newPassword, setNewPassword] = useState("");
        const [confirmPassword, setConfirmPassword] = useState("");
        const [showOldPassword, setShowOldPassword] = useState(false);
        const [showNewPassword, setShowNewPassword] = useState(false);
        const [showConfirmPassword, setShowConfirmPassword] = useState(false);
        const [isLoading, setIsLoading] = useState(false);
        const { showLoader, hideLoader } = useLoader();
        const navigate = useNavigate();

        useEffect(() => {
            return () => {
                setOldPassword("");
                setNewPassword("");
                setConfirmPassword("");
            };
        }, []);

        const handleSubmit = async (e) => {
            e.preventDefault();

            if (!oldPassword) {
                showError("Please enter your current password");
                return;
            }
            
            if (!newPassword) {
                showError("Please enter your new password");
                return;
            }

            if (!confirmPassword) {
                showError("Please confirm your new password");
                return;
            }

            if (newPassword !== confirmPassword) {
                showError("New password and confirm password do not match");
                return;
            }

            const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
            if (!passwordRegex.test(newPassword)) {
                showError(
                    "Password must be at least 8 characters long and include uppercase, lowercase, number, and special character"
                );
                return;
            }

            try {
                setIsLoading(true);
                showLoader();

                const payload = {
                    old_password: oldPassword,
                    new_password: newPassword,
                    confirm_password: confirmPassword,
                };

                const response = await apiClient.post(CHANGE_PASSWORD, payload);

                if (response.data?.success || response.status === 200) {
                    showSuccess(response.data?.message || "Password changed successfully!");
                    setTimeout(() => {
                        navigate("/dashboard");
                    }, 1500);
                }

            } catch (error) {
                showError(error.message || "Failed to change password. Please try again.");
            } finally {
                setIsLoading(false);
                hideLoader();
            }
        };

        return (
            <>
                <div className="common_bg">
                    <div className="main_common_sec"> 
                    <div className="login_sec">
                        <div className="cstm_container">
                            <div className="box">
                                <h1>Change Password</h1>
                                <h5>Enter your current and new password</h5>

                                <form onSubmit={handleSubmit}>
                                    
                                    {/* Old Password */}
                                    <div className="form-group">
                                        <label>Current Password</label>
                                        <div className="input_with_icon">
                                            <input
                                                className="form-control"
                                                type={showOldPassword ? "text" : "password"}
                                                placeholder="Enter Current Password"
                                                value={oldPassword}
                                                onChange={(e) => setOldPassword(e.target.value)}
                                                disabled={isLoading}
                                                required
                                            />
                                            <span>
                                                <svg width="17" height="19" viewBox="0 0 17 19" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                    <path d="M14.1667 8.33301H2.49999C1.57952 8.33301 0.833328 9.0792 0.833328 9.99967V15.833C0.833328 16.7535 1.57952 17.4997 2.49999 17.4997H14.1667C15.0871 17.4997 15.8333 16.7535 15.8333 15.833V9.99967C15.8333 9.0792 15.0871 8.33301 14.1667 8.33301Z" stroke="#9CA3AF" stroke-width="1.66667" stroke-linecap="round" stroke-linejoin="round" />
                                                    <path d="M4.16666 8.33301V4.99967C4.16666 3.89461 4.60564 2.8348 5.38704 2.0534C6.16845 1.27199 7.22825 0.833008 8.33332 0.833008C9.43839 0.833008 10.4982 1.27199 11.2796 2.0534C12.061 2.8348 12.5 3.89461 12.5 4.99967V8.33301" stroke="#9CA3AF" stroke-width="1.66667" stroke-linecap="round" stroke-linejoin="round" />
                                                </svg>
                                            </span>
                                            <span className="eye"
                                                onClick={() => setShowOldPassword(!showOldPassword)}
                                                style={{ cursor: "pointer" }}>
                                                {showOldPassword ? (
                                                    // Open Eye SVG
                                                    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                        <path d="M10 4.16699C6.66667 4.16699 3.83333 6.25033 2.5 10.0003C3.83333 13.7503 6.66667 15.8337 10 15.8337C13.3333 15.8337 16.1667 13.7503 17.5 10.0003C16.1667 6.25033 13.3333 4.16699 10 4.16699Z" stroke="#9CA3AF" strokeWidth="1.66667" strokeLinecap="round" strokeLinejoin="round" />
                                                        <path d="M10 12.5003C11.3807 12.5003 12.5 11.381 12.5 10.0003C12.5 8.61962 11.3807 7.50033 10 7.50033C8.61929 7.50033 7.5 8.61962 7.5 10.0003C7.5 11.381 8.61929 12.5003 10 12.5003Z" stroke="#9CA3AF" strokeWidth="1.66667" strokeLinecap="round" strokeLinejoin="round" />
                                                    </svg>
                                                ) : (
                                                    // Closed Eye SVG
                                                    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                        <path d="M8.94416 4.22991C10.8853 3.99858 12.8488 4.40893 14.5349 5.39829C16.2209 6.38764 17.5368 7.90164 18.2817 9.70908C18.3511 9.89617 18.3511 10.102 18.2817 10.2891C17.9749 11.0313 17.5702 11.7292 17.0783 12.3641M11.7367 11.7982C11.2652 12.2536 10.6336 12.5056 9.97815 12.4999C9.32266 12.4942 8.69563 12.2313 8.23211 11.7678C7.76859 11.3043 7.50567 10.6772 7.49997 10.0217C7.49428 9.36626 7.74626 8.73475 8.20166 8.26325" stroke="#9CA3AF" strokeWidth="1.66667" strokeLinecap="round" strokeLinejoin="round" />
                                                        <path d="M14.5658 14.5828C13.4604 15.2376 12.2271 15.647 10.9495 15.7832C9.67188 15.9193 8.37996 15.779 7.16136 15.3719C5.94276 14.9647 4.82599 14.3002 3.88684 13.4234C2.94769 12.5467 2.20813 11.4781 1.71833 10.2903C1.64888 10.1032 1.64888 9.89742 1.71833 9.71033C2.45719 7.91854 3.75723 6.4147 5.42333 5.42449M1.66667 1.66699L18.3333 18.3337" stroke="#9CA3AF" strokeWidth="1.66667" strokeLinecap="round" strokeLinejoin="round" />
                                                    </svg>
                                                )}
                                            </span>
                                        </div>
                                    </div>

                                    {/* New Password */}
                                    <div className="form-group">
                                        <label>New Password</label>
                                        <div className="input_with_icon">
                                            <input
                                                className="form-control"
                                                type={showNewPassword ? "text" : "password"}
                                                placeholder="Enter New Password"
                                                value={newPassword}
                                                onChange={(e) => setNewPassword(e.target.value)}
                                                disabled={isLoading}
                                                required
                                            />
                                            <span>
                                                <svg width="17" height="19" viewBox="0 0 17 19" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                    <path d="M14.1667 8.33301H2.49999C1.57952 8.33301 0.833328 9.0792 0.833328 9.99967V15.833C0.833328 16.7535 1.57952 17.4997 2.49999 17.4997H14.1667C15.0871 17.4997 15.8333 16.7535 15.8333 15.833V9.99967C15.8333 9.0792 15.0871 8.33301 14.1667 8.33301Z" stroke="#9CA3AF" stroke-width="1.66667" stroke-linecap="round" stroke-linejoin="round" />
                                                    <path d="M4.16666 8.33301V4.99967C4.16666 3.89461 4.60564 2.8348 5.38704 2.0534C6.16845 1.27199 7.22825 0.833008 8.33332 0.833008C9.43839 0.833008 10.4982 1.27199 11.2796 2.0534C12.061 2.8348 12.5 3.89461 12.5 4.99967V8.33301" stroke="#9CA3AF" stroke-width="1.66667" stroke-linecap="round" stroke-linejoin="round" />
                                                </svg>
                                            </span>
                                            <span className="eye"
                                                onClick={() => setShowNewPassword(!showNewPassword)}
                                                style={{ cursor: "pointer" }}>
                                                {showNewPassword ? (
                                                    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                        <path d="M10 4.16699C6.66667 4.16699 3.83333 6.25033 2.5 10.0003C3.83333 13.7503 6.66667 15.8337 10 15.8337C13.3333 15.8337 16.1667 13.7503 17.5 10.0003C16.1667 6.25033 13.3333 4.16699 10 4.16699Z" stroke="#9CA3AF" strokeWidth="1.66667" strokeLinecap="round" strokeLinejoin="round" />
                                                        <path d="M10 12.5003C11.3807 12.5003 12.5 11.381 12.5 10.0003C12.5 8.61962 11.3807 7.50033 10 7.50033C8.61929 7.50033 7.5 8.61962 7.5 10.0003C7.5 11.381 8.61929 12.5003 10 12.5003Z" stroke="#9CA3AF" strokeWidth="1.66667" strokeLinecap="round" strokeLinejoin="round" />
                                                    </svg>
                                                ) : (
                                                    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                        <path d="M8.94416 4.22991C10.8853 3.99858 12.8488 4.40893 14.5349 5.39829C16.2209 6.38764 17.5368 7.90164 18.2817 9.70908C18.3511 9.89617 18.3511 10.102 18.2817 10.2891C17.9749 11.0313 17.5702 11.7292 17.0783 12.3641M11.7367 11.7982C11.2652 12.2536 10.6336 12.5056 9.97815 12.4999C9.32266 12.4942 8.69563 12.2313 8.23211 11.7678C7.76859 11.3043 7.50567 10.6772 7.49997 10.0217C7.49428 9.36626 7.74626 8.73475 8.20166 8.26325" stroke="#9CA3AF" strokeWidth="1.66667" strokeLinecap="round" strokeLinejoin="round" />
                                                        <path d="M14.5658 14.5828C13.4604 15.2376 12.2271 15.647 10.9495 15.7832C9.67188 15.9193 8.37996 15.779 7.16136 15.3719C5.94276 14.9647 4.82599 14.3002 3.88684 13.4234C2.94769 12.5467 2.20813 11.4781 1.71833 10.2903C1.64888 10.1032 1.64888 9.89742 1.71833 9.71033C2.45719 7.91854 3.75723 6.4147 5.42333 5.42449M1.66667 1.66699L18.3333 18.3337" stroke="#9CA3AF" strokeWidth="1.66667" strokeLinecap="round" strokeLinejoin="round" />
                                                    </svg>
                                                )}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Confirm Password */}
                                    <div className="form-group">
                                        <label>Confirm New Password</label>
                                        <div className="input_with_icon">
                                            <input
                                                className="form-control"
                                                type={showConfirmPassword ? "text" : "password"}
                                                placeholder="Confirm New Password"
                                                value={confirmPassword}
                                                onChange={(e) => setConfirmPassword(e.target.value)}
                                                disabled={isLoading}
                                                required
                                            />
                                            <span>
                                                <svg width="17" height="19" viewBox="0 0 17 19" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                    <path d="M14.1667 8.33301H2.49999C1.57952 8.33301 0.833328 9.0792 0.833328 9.99967V15.833C0.833328 16.7535 1.57952 17.4997 2.49999 17.4997H14.1667C15.0871 17.4997 15.8333 16.7535 15.8333 15.833V9.99967C15.8333 9.0792 15.0871 8.33301 14.1667 8.33301Z" stroke="#9CA3AF" stroke-width="1.66667" stroke-linecap="round" stroke-linejoin="round" />
                                                    <path d="M4.16666 8.33301V4.99967C4.16666 3.89461 4.60564 2.8348 5.38704 2.0534C6.16845 1.27199 7.22825 0.833008 8.33332 0.833008C9.43839 0.833008 10.4982 1.27199 11.2796 2.0534C12.061 2.8348 12.5 3.89461 12.5 4.99967V8.33301" stroke="#9CA3AF" stroke-width="1.66667" stroke-linecap="round" stroke-linejoin="round" />
                                                </svg>
                                            </span>
                                            <span className="eye"
                                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                                style={{ cursor: "pointer" }}>
                                                {showConfirmPassword ? (
                                                    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                        <path d="M10 4.16699C6.66667 4.16699 3.83333 6.25033 2.5 10.0003C3.83333 13.7503 6.66667 15.8337 10 15.8337C13.3333 15.8337 16.1667 13.7503 17.5 10.0003C16.1667 6.25033 13.3333 4.16699 10 4.16699Z" stroke="#9CA3AF" strokeWidth="1.66667" strokeLinecap="round" strokeLinejoin="round" />
                                                        <path d="M10 12.5003C11.3807 12.5003 12.5 11.381 12.5 10.0003C12.5 8.61962 11.3807 7.50033 10 7.50033C8.61929 7.50033 7.5 8.61962 7.5 10.0003C7.5 11.381 8.61929 12.5003 10 12.5003Z" stroke="#9CA3AF" strokeWidth="1.66667" strokeLinecap="round" strokeLinejoin="round" />
                                                    </svg>
                                                ) : (
                                                    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                        <path d="M8.94416 4.22991C10.8853 3.99858 12.8488 4.40893 14.5349 5.39829C16.2209 6.38764 17.5368 7.90164 18.2817 9.70908C18.3511 9.89617 18.3511 10.102 18.2817 10.2891C17.9749 11.0313 17.5702 11.7292 17.0783 12.3641M11.7367 11.7982C11.2652 12.2536 10.6336 12.5056 9.97815 12.4999C9.32266 12.4942 8.69563 12.2313 8.23211 11.7678C7.76859 11.3043 7.50567 10.6772 7.49997 10.0217C7.49428 9.36626 7.74626 8.73475 8.20166 8.26325" stroke="#9CA3AF" strokeWidth="1.66667" strokeLinecap="round" strokeLinejoin="round" />
                                                        <path d="M14.5658 14.5828C13.4604 15.2376 12.2271 15.647 10.9495 15.7832C9.67188 15.9193 8.37996 15.779 7.16136 15.3719C5.94276 14.9647 4.82599 14.3002 3.88684 13.4234C2.94769 12.5467 2.20813 11.4781 1.71833 10.2903C1.64888 10.1032 1.64888 9.89742 1.71833 9.71033C2.45719 7.91854 3.75723 6.4147 5.42333 5.42449M1.66667 1.66699L18.3333 18.3337" stroke="#9CA3AF" strokeWidth="1.66667" strokeLinecap="round" strokeLinejoin="round" />
                                                    </svg>
                                                )}
                                            </span>
                                        </div>
                                    </div>

                                    <button
                                        className="sub_btn"
                                        type="submit"
                                        disabled={isLoading}
                                    >
                                        {isLoading ? "Updating Password..." : "Change Password"}
                                    </button>
                                </form>

                                <div className="text-center mt-3">
                                    <Link to="/dashboard" className="back_to_login">
                                        Back to Dashboard
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </div>
                    </div>  
                </div>
            </>
        );
    };

    export default ChangePassword;