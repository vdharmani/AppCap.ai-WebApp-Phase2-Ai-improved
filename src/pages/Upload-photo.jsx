import { useState, useRef, useEffect, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { showError, showSuccess } from "../services/toastService";
import { TEMPORARY_UPLOAD, REVIEW_WITH_AI, CHECK_POSTING_ACCESS } from "../api/ApiUrl";
import apiClient from "../api/apiClient";
import { TranslationContext } from "../contexts/TranslationContext";
import { useNavigationBlocker } from "../hooks/useNavigationBlocker";

function UploadPhoto() {
    const [selectedFile, setSelectedFile] = useState(null);
    const [preview, setPreview] = useState(null);
    const [description, setDescription] = useState("");
    const [isDragging, setIsDragging] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [reviewing, setReviewing] = useState(false);
    const [actionLinks, setActionLinks] = useState([]);
    const fileInputRef = useRef(null);
    const navigate = useNavigate();

    const { updateTranslationData } = useContext(TranslationContext);

    const isProcessing = uploading || reviewing;
    
    useNavigationBlocker(
        isProcessing,
        "Please wait, image is processing..."
    );

    const handleFile = (file) => {
        if (!file) return;
        if (!file.type.startsWith("image/")) {
            showError("Please upload a valid image file (JPG, PNG, etc.)");
            return;
        }
        setSelectedFile(file);
        setPreview(URL.createObjectURL(file));
        setDescription("");
    };

    const handleFileChange = (e) => handleFile(e.target.files[0]);
    const handleDragOver = (e) => { e.preventDefault(); setIsDragging(true); };
    const handleDragLeave = (e) => { e.preventDefault(); setIsDragging(false); };

    const handleDrop = (e) => {
        e.preventDefault();
        setIsDragging(false);
        handleFile(e.dataTransfer.files[0]);
    };

    const handleRemove = () => {
        setSelectedFile(null);
        if (preview) URL.revokeObjectURL(preview);
        setPreview(null);
        setDescription("");
    };

    const handleContinue = async () => {
        if (!description.trim() || !selectedFile) return;

        // 🔒 Block uploads when user only has long_video_credit type
        try {
            const res = await apiClient.get(CHECK_POSTING_ACCESS);
            if (res?.data?.code === 200 && res.data.type === "long_video_credit") {
                showError("Only long videos are allowed. Photos are not allowed with your current plan.");
                return;
            }
        } catch (err) {
            console.error("Access check failed:", err);
            showError("Unable to verify upload access. Please try again.");
            return;
        }

        setUploading(true);
        try {
            const formData = new FormData();
            formData.append("media", selectedFile);

            const response = await apiClient.post(TEMPORARY_UPLOAD, formData, {
                headers: { "Content-Type": "multipart/form-data" },
            });

            const { media_name } = response.data.data;

            const img = new Image();
            img.src = media_name;
            img.onload = () => {
                const height = img.naturalHeight;
                const width = img.naturalWidth;

                const external_links = actionLinks
                    .filter((link) => link.label.trim() || link.url.trim())
                    .map((link) => ({
                        label: link.label.trim(),
                        url: link.url.trim(),
                        is_primary: !!link.isPrimary,
                    }));

                updateTranslationData({
                    media_type: "image",
                    media_name,
                    description: description.trim(),
                    height,
                    width,
                    external_links,
                });

                navigate("/select-language", {
                    state: { from: "upload", type: "primary" },
                });
            };

        } catch (err) {
            console.error(err);
            showError(err.message || "Failed to upload image. Please try again.");
            setUploading(false);
        }
    };

    const handleReview = async () => {
        if (!description.trim()) return;
        setReviewing(true);

        try {
            const payload = { text: description.trim() };
            const response = await apiClient.post(REVIEW_WITH_AI, payload);

            if (response.data.code === 200 && response.data.corrected) {
                setDescription(response.data.corrected);
                showSuccess("Description corrected successfully!");
            } else {
                showError("Failed to review the description.");
            }

        } catch (err) {
            console.error(err);
            showError(err.message || "Something went wrong during AI review.");
        } finally {
            setReviewing(false);
        }
    };

    const handleAddLink = () => {
        if (actionLinks.length >= 4) return;
        setActionLinks((prev) => [
            ...prev,
            { id: Date.now(), label: "", url: "", isPrimary: prev.length === 0 },
        ]);
    };

    const handleLinkChange = (id, field, value) => {
        setActionLinks((prev) =>
            prev.map((link) => (link.id === id ? { ...link, [field]: value } : link))
        );
    };

    const handleRemoveLink = (id) => {
        setActionLinks((prev) => {
            const filtered = prev.filter((link) => link.id !== id);
            if (filtered.length > 0 && !filtered.some((link) => link.isPrimary)) {
                filtered[0] = { ...filtered[0], isPrimary: true };
            }
            return filtered;
        });
    };

    const handleSetPrimary = (id) => {
        setActionLinks((prev) =>
            prev.map((link) => ({ ...link, isPrimary: link.id === id }))
        );
    };

    useEffect(() => {
        return () => { if (preview) URL.revokeObjectURL(preview); };
    }, [preview]);

    return (
        <div className="common_bg">
            <div className="main_common_sec">
                <div className="video_upload">
                    <div className="cstm_container">

                        <h2 className="common_title_bk">
                            <Link to="#" onClick={(e) => { e.preventDefault(); navigate(-1); }}>
                                <i className="bi bi-chevron-left"></i>
                            </Link>
                            Upload Your Photo
                        </h2>

                        {!selectedFile && (
                            <div className={`drop_box ${isDragging ? "dragging" : ""}`}
                                onDragOver={handleDragOver}
                                onDragLeave={handleDragLeave}
                                onDrop={handleDrop}
                                onClick={() => fileInputRef.current.click()}>
                                <input type="file" ref={fileInputRef} accept="image/*"
                                    onChange={handleFileChange} style={{ display: "none" }} />
                                <img src={`${process.env.PUBLIC_URL}/assets/images/photo-icon.svg`} alt="Icon" />
                                <h3>Drop your photo here</h3>
                                <h4>or <span>browse from your computer</span></h4>
                                <p>Supports JPG, PNG, WebP (Max 10MB)</p>
                            </div>
                        )}

                        {selectedFile && preview && (
                            <div className="after_upload">
                                <div className="img">
                                    <img src={preview} alt="Preview" />
                                    <span className="remove-btn" onClick={handleRemove}>
                                        <i className="bi bi-x-lg"></i>
                                    </span>
                                </div>

                                <span className="text-white">Notes: 1 credit per photo</span>

                                <textarea
                                    className="form-control"
                                    placeholder="Describe your photo..."
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    rows={4}
                                />

                                <Link to="#" className="link" onClick={(e) => { e.preventDefault(); handleReview(); }}>
                                    {reviewing ? "Reviewing..." : "Review with AI"}
                                </Link>

                            </div>
                        )}

                        {/* Action Links */}
                        {selectedFile && preview && (
                            <div className="Add_website">
                                <div className="action_links">
                                    <div className="action_head">
                                        <h3>Action Links</h3>
                                        <span>Up To {actionLinks.length > 0 ? `${actionLinks.length}/4` : "4"}</span>
                                    </div>

                                    {actionLinks.map((link) => (
                                        <div className="link_card" key={link.id}>
                                            <div className="card_top">
                                                {link.isPrimary ? (
                                                    <span className="primary_badge">Primary</span>
                                                ) : (
                                                    <button type="button" className="set_primary" onClick={() => handleSetPrimary(link.id)}>
                                                        Set Primary
                                                    </button>
                                                )}
                                                <button type="button" className="delete_btn" onClick={() => handleRemoveLink(link.id)}>
                                                    <i className="bi bi-trash3"></i>
                                                </button>
                                            </div>

                                            <div className="field">
                                                <label>Label</label>
                                                <input
                                                    type="text"
                                                    className="form-control"
                                                    placeholder="Enter label"
                                                    value={link.label}
                                                    onChange={(e) => handleLinkChange(link.id, "label", e.target.value)}
                                                />
                                            </div>

                                            <div className="field">
                                                <label>Url</label>
                                                <input
                                                    type="url"
                                                    className="form-control"
                                                    placeholder="Enter URL"
                                                    value={link.url}
                                                    onChange={(e) => handleLinkChange(link.id, "url", e.target.value)}
                                                />
                                            </div>
                                        </div>
                                    ))}

                                    {actionLinks.length < 4 && (
                                        <div className="add_link" onClick={handleAddLink}>
                                            <i className="bi bi-plus-circle"></i>
                                            <span>Add Store or Website Links</span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {selectedFile && preview && description.trim().length > 0 && (
                            <div className="after_upload">
                                <button className="btn" onClick={handleContinue} disabled={uploading}>
                                    {uploading ? "Processing..." : "Continue Translation"}
                                </button>
                            </div>
                        )}

                    </div>
                </div>
            </div>
        </div>
    );
}

export default UploadPhoto;