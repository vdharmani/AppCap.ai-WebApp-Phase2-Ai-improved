import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { showSuccess, showError } from "../services/toastService";
import { useLoader } from "../contexts/LoaderContext";
import apiClient from "../api/apiClient";
import { EDIT_PROFILE } from "../api/ApiUrl";
import { useAuth } from "../contexts/AuthContext";

function EditProfile() {
    const { user, refreshUser } = useAuth();
    const navigate = useNavigate();
    const { showLoader, hideLoader } = useLoader();
    const [image, setImage] = useState(null);
    const [preview, setPreview] = useState(`${process.env.PUBLIC_URL}/assets/images/user.jpg`);
    const [fullName, setFullName] = useState("");
    const [email, setEmail] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        if (user) {
            setFullName(user.full_name || "");
            setEmail(user.email || "");
            if (user.profile_image) {
                setPreview(user.profile_image);
            } else {
                setPreview(`${process.env.PUBLIC_URL}/assets/images/user.jpg`);
            }
        }
    }, [user]);

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setImage(file);
            setPreview(URL.createObjectURL(file));
        }
    };

    const isValidName = (name) => {
        const regex = /^[A-Za-z\s]+$/;
        return name.trim().length >= 3 &&
            name.trim().length <= 25 &&
            regex.test(name);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!fullName.trim()) {
            showError("Please enter your full name");
            return;
        }

        if (!isValidName(fullName)) {
            showError("Name must be 3-25 characters and contain only letters and spaces");
            return;
        }

        try {
            setIsLoading(true);
            showLoader();

            const formData = new FormData();
            formData.append("full_name", fullName.trim());
            if (image) {
                formData.append("profile_image", image);
            }

            const response = await apiClient.put(EDIT_PROFILE, formData, {
                headers: {
                    "Content-Type": "multipart/form-data",
                },
            });

            if (response.data?.code === 200 || response.status === 200) {
                showSuccess(response.data?.message || "Profile updated successfully!");
                await refreshUser();
                setTimeout(() => {
                    navigate("/dashboard");
                }, 1000);
            }
        } catch (error) {
            showError(error.message || "An error occurred while updating your profile. Please try again.");
        } finally {
            setIsLoading(false);
            hideLoader();
        }
    };

    const getInitial = (name) => {
        return name?.charAt(0)?.toUpperCase() || "U";
    };

    return (
        <>
            <div className="common_bg">
                <div className="main_common_sec">
                    <div className="Edit_profile">
                        <div className="cstm_container">
                            <div className="box">
                                <h2>
                                    <Link to="/dashboard">
                                        <i className="bi bi-chevron-left"></i>
                                    </Link>
                                    Edit Profile
                                </h2>

                                <form onSubmit={handleSubmit} encType="multipart/form-data">

                                    {/* Image Upload Section */}
                                    <div className="image_upload">
                                        <div className="preview_container">
                                            {preview && preview !== `${process.env.PUBLIC_URL}/assets/images/user.jpg` ? (
                                                <img
                                                    src={preview}
                                                    alt="Profile Preview"
                                                    className="preview_img"
                                                />
                                            ) : (
                                                <div className="initial_avatar">
                                                    {getInitial(fullName || user?.full_name)}
                                                </div>
                                            )}
                                        </div>

                                        <div className="pencil">
                                            <span><i className="bi bi-pencil-fill"></i></span>
                                            <input
                                                type="file"
                                                accept="image/*"
                                                onChange={handleImageChange}
                                                disabled={isLoading}
                                            />
                                        </div>
                                    </div>

                                    {/* Name Field */}
                                    <div className="form_group">
                                        <label>Name</label>
                                        <input
                                            type="text"
                                            name="name"
                                            placeholder="Enter your full name"
                                            value={fullName}
                                            maxLength={25}
                                            onChange={(e) => {
                                                const value = e.target.value;
                                                if (/^[A-Za-z\s]*$/.test(value)) {
                                                    setFullName(value);
                                                }
                                            }}
                                            disabled={isLoading}
                                            required
                                        />
                                    </div>

                                    {/* Email Field - Read Only */}
                                    <div className="form_group">
                                        <label>Email Address</label>
                                        <input
                                            type="email"
                                            value={email}
                                            disabled
                                            className="disabled-input"
                                        />
                                    </div>

                                    {/* Submit Button */}
                                    <button
                                        type="submit"
                                        className="btn_save"
                                        disabled={isLoading}
                                    >
                                        {isLoading ? "Saving Changes..." : "Save Changes"}
                                    </button>

                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}

export default EditProfile;