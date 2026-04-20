import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { showSuccess, showError } from "../services/toastService";
import apiClient from "../api/apiClient";
import { HELP_SUPPORT } from "../api/ApiUrl";
import { useAuth } from "../contexts/AuthContext";

function ContactUs() {
    const { authToken, user } = useAuth();

    const [fullName, setFullName] = useState("");
    const navigate = useNavigate();
    const [email, setEmail] = useState("");
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (user) {
            setFullName(user.full_name || "");
            setEmail(user.email || "");
        }
    }, [user]);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!fullName || !email || !message) {
            showError("Please fill all fields");
            return;
        }

        setLoading(true);
        try {
            const response = await apiClient.post(
                HELP_SUPPORT,
                { full_name: fullName, email, message },
                {
                    headers: {
                        Authorization: `Bearer ${authToken}`,
                        "Content-Type": "application/json",
                    },
                }
            );

            if (response.data.code === 200) {
                showSuccess("Message sent successfully!");

                setTimeout(() => {
                    navigate("/dashboard");
                }, 1000);
            } else {

                console.log(response);
                showError(response.data.message || "Failed to send message");
            }
        } catch (error) {
            console.error("Contact Us Error:", error);
            const errorMessage = error.data.message ||"Failed to send message";
            showError(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="common_bg">
            <div className="main_common_sec">
                <div className="Edit_profile">
                    <div className="cstm_container">
                        <div className="box">
                            <h2>
                                <Link to="/dashboard">
                                    <i className="bi bi-chevron-left"></i>
                                </Link>
                                Contact Us
                            </h2>

                            <form className="mt-5" onSubmit={handleSubmit}>
                                
                                <div className="form_group">
                                    <label>Full Name</label>
                                    <input
                                        type="text"
                                        placeholder="Enter your name"
                                        value={fullName}
                                        maxLength={25}
                                        onChange={(e) => {
                                            const value = e.target.value;
                                            if (/^[a-zA-Z\s]*$/.test(value)) {
                                                setFullName(value);
                                            }
                                        }}
                                    />
                                </div>

                                <div className="form_group">
                                    <label>Email Address</label>
                                    <input
                                        type="email"
                                        placeholder="email@example.com"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                    />
                                </div>

                                <div className="form_group">
                                    <label>Message</label>
                                    <textarea
                                        className="form-control"
                                        rows={4}
                                        placeholder="How can we help?"
                                        value={message}
                                        onChange={(e) => setMessage(e.target.value)}
                                    ></textarea>
                                </div>

                                <button type="submit" className="btn_save" disabled={loading}>
                                    {loading ? "Sending..." : "Send Message"}
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default ContactUs;
