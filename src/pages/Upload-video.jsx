import { useState, useRef, useEffect, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { showError, showSuccess } from "../services/toastService";
import { TEMPORARY_UPLOAD, REVIEW_WITH_AI, CHECK_POSTING_ACCESS, CREATE_LONG_VIDEO_CREDIT_SESSION } from "../api/ApiUrl";
import apiClient from "../api/apiClient";
import { TranslationContext } from "../contexts/TranslationContext";
import { useVideoTrimmer } from "../hooks/useVideoTrimmer";
import { VideoTrimmer } from "../components/VideoTrimmer";
import { useNavigationBlocker } from "../hooks/useNavigationBlocker";
import ConfirmModal from "../components/ConfirmModal";

function UploadVideo() {
    const [selectedFile, setSelectedFile] = useState(null);
    const [preview, setPreview] = useState(null);
    const [description, setDescription] = useState("");
    const [isDragging, setIsDragging] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [reviewing, setReviewing] = useState(false);
    const [duration, setDuration] = useState(0);
    const [isCompleted, setIsCompleted] = useState(false);
    const [actionLinks, setActionLinks] = useState([]);
    const [showLongVideoModal, setShowLongVideoModal] = useState(false);
    const [buyingCredits, setBuyingCredits] = useState(false);
    const fileInputRef = useRef(null);
    const navigate = useNavigate();
    const { updateTranslationData } = useContext(TranslationContext);
    const allowedTypes = ["video/mp4", "video/webm", "video/quicktime"];
    const [videoUrl, setVideoUrl] = useState(null);
    const trimmer = useVideoTrimmer();

    const isProcessing =
        uploading ||
        reviewing ||
        trimmer?.isProcessing ||
        isCompleted;

    useNavigationBlocker(
        isProcessing,
        "Please wait, media is processing..."
    );

    const formatDuration = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
    };

    const handleFile = (file) => {
        if (!file) return;
        if (!allowedTypes.includes(file.type)) {
            showError("Only MP4, WebM, and MOV videos are allowed");
            return;
        }
        const videoURL = URL.createObjectURL(file);
        const tempVideo = document.createElement("video");
        tempVideo.src = videoURL;
        tempVideo.onloadedmetadata = () => {
            const videoDuration = tempVideo.duration;
            if (videoDuration < 3) {
                showError("Minimum video duration is 3 seconds");
                URL.revokeObjectURL(videoURL);
                return;
            }
            setDuration(videoDuration);
            setSelectedFile(file);
            setPreview(videoURL);
            setVideoUrl(URL.createObjectURL(file));
            setDescription("");
            setIsCompleted(false);
            trimmer.resetVideo();
        };
    };

    const handleFileChange = (e) => handleFile(e.target.files[0]);

    const handleDragOver = (e) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = (e) => {
        e.preventDefault();
        setIsDragging(false);
    };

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
        setDuration(0);
        setIsCompleted(false);
    };

    const generateThumbnail = (videoUrl, timestamp) => {
        return new Promise((resolve, reject) => {
            const video = document.createElement('video');
            video.src = videoUrl;
            video.muted = true;
            video.crossOrigin = "Anonymous";

            const timeout = setTimeout(() => {
                video.src = "";
                video.load();
                reject(new Error("Thumbnail generation timeout"));
            }, 10000);

            video.onloadedmetadata = () => {
                video.currentTime = timestamp;
            };

            video.onseeked = () => {
                try {
                    const canvas = document.createElement('canvas');
                    canvas.width = video.videoWidth;
                    canvas.height = video.videoHeight;
                    const ctx = canvas.getContext('2d');

                    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

                    canvas.toBlob((blob) => {
                        clearTimeout(timeout);
                        video.src = "";
                        video.load();
                        if (blob) {
                            resolve(blob);
                        } else {
                            reject(new Error("Failed to create thumbnail blob"));
                        }
                    }, 'image/jpeg', 0.8);
                } catch (err) {
                    clearTimeout(timeout);
                    video.src = "";
                    video.load();
                    reject(err);
                }
            };

            video.onerror = () => {
                clearTimeout(timeout);
                video.src = "";
                video.load();
                reject(new Error("Failed to load video for thumbnail"));
            };

            video.load();
        });
    };

    const trimVideo = (videoUrl, startTime, endTime) => {
        return new Promise((resolve, reject) => {
            const video = document.createElement('video');
            video.src = videoUrl;
            video.muted = true; // required for captureStream in some browsers

            video.onloadedmetadata = () => {
                const canvas = document.createElement('canvas');
                canvas.width = video.videoWidth;
                canvas.height = video.videoHeight;
                const ctx = canvas.getContext('2d');

                const stream = canvas.captureStream(30);

                // Capture audio too if available
                if (video.captureStream) {
                    const videoStream = video.captureStream();
                    videoStream.getAudioTracks().forEach(track => stream.addTrack(track));
                }

                const recorder = new MediaRecorder(stream, {
                    mimeType: MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
                        ? 'video/webm;codecs=vp9'
                        : 'video/webm',
                    videoBitsPerSecond: 2_500_000,
                });

                const chunks = [];
                recorder.ondataavailable = (e) => { if (e.data.size > 0) chunks.push(e.data); };
                recorder.onstop = () => resolve(new Blob(chunks, { type: 'video/webm' }));

                video.currentTime = startTime;

                video.onseeked = () => {
                    video.muted = true;
                    recorder.start(100);
                    video.play();

                    const checkEnd = setInterval(() => {
                        if (!video || video.currentTime >= endTime - 0.05) {
                            clearInterval(checkEnd);
                            video.pause();
                            recorder.stop();
                        } else {
                            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
                        }
                    }, 33); // ~30fps
                };

                video.onerror = () => reject(new Error("Video processing failed"));
            };

            video.onerror = () => reject(new Error("Failed to load video"));
        });
    };

    const handleContinue = async () => {
        if (!description.trim() || !selectedFile) return;
        const { startSeconds, endSeconds, duration } = trimmer.getTrimInfo();
        const isLongVideo = duration > 195;

        // 🔒 Posting access gate
        try {
            const res = await apiClient.get(CHECK_POSTING_ACCESS);
            if (res?.data?.code === 200) {
                // Long video + no long-video credits → buy credits popup
                if (isLongVideo && res.data.long_video_credits === 0) {
                    setShowLongVideoModal(true);
                    return;
                }
                // Short video + user only has long_video_credit type → block
                if (!isLongVideo && res.data.type === "long_video_credit") {
                    showError("Only long videos are allowed. Short videos are not allowed with your current plan.");
                    return;
                }
            }
        } catch (err) {
            showError("Unable to verify upload access. Please try again.");
            return;
        }

        // ✅ Pause the preview video immediately before any processing
        if (trimmer.previewVideoRef?.current) {
            trimmer.previewVideoRef.current.pause();
        }

        setUploading(true);

        try {
            // const thumbnailFile = await generateThumbnail();
            const trimmedBlob = await trimVideo(videoUrl, startSeconds, endSeconds);

            // const formData = new FormData();
            // formData.append("media", selectedFile);
            // formData.append("thumbnail", thumbnailFile);
            const formData = new FormData();
            formData.append('media', new File(
                [trimmedBlob],
                `video_${Date.now()}.webm`,
                { type: 'video/webm' }
            ));

            const thumbnailBlob = await generateThumbnail(videoUrl, startSeconds);
            formData.append('thumbnail', new File(
                [thumbnailBlob],
                `thumbnail_${Date.now()}.jpg`,
                { type: 'image/jpeg' }
            ));


            const response = await apiClient.post(TEMPORARY_UPLOAD, formData, {
                headers: { "Content-Type": "multipart/form-data" },
            });

            const { media_name, thumbnail_name } = response.data.data;

            const video = document.createElement("video");
            video.src = media_name;

            video.onloadedmetadata = () => {
                const height = video.videoHeight;
                const width = video.videoWidth;

                const external_links = actionLinks
                    .filter((link) => link.label.trim() || link.url.trim())
                    .map((link) => ({
                        label: link.label.trim(),
                        url: link.url.trim(),
                        is_primary: !!link.isPrimary,
                    }));

                const is_long_video = duration > 195 ? "yes" : "no";

                updateTranslationData({
                    is_long_video,
                    media_type: "video",
                    media_name,
                    thumbnail_name,
                    description: description.trim(),
                    height,
                    width,
                    duration: formatDuration(duration),
                    external_links,
                });

                setIsCompleted(true);
                navigate("/select-language", {
                    state: { from: "upload", type: "primary" },
                });
            };

        } catch (err) {
            showError(err.message || "Failed to upload video. Please try again.");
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
            showError(err.message || "Something went wrong during AI review.");
        } finally {
            setReviewing(false);
        }
    };

    const handleBuyLongVideoCredits = async () => {
        setBuyingCredits(true);
        try {
            const res = await apiClient.post(CREATE_LONG_VIDEO_CREDIT_SESSION, { currency: "usd" });
            const checkoutUrl = res?.data?.url;
            if (checkoutUrl && checkoutUrl.startsWith("https://checkout.stripe.com/")) {
                window.location.href = checkoutUrl;
            } else {
                showError("Failed to start checkout. Please try again.");
                setBuyingCredits(false);
            }
        } catch (err) {
            showError(err.message || "Checkout failed.");
            setBuyingCredits(false);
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
        return () => {
            if (preview) URL.revokeObjectURL(preview);
        };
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
                            Upload your content for global captions
                        </h2>

                        {!selectedFile && (

                            <div
                                className={`drop_box ${isDragging ? "dragging" : ""}`}
                                onDragOver={handleDragOver}
                                onDragLeave={handleDragLeave}
                                onDrop={handleDrop}
                                onClick={() => fileInputRef.current.click()}
                            >
                                <input
                                    type="file"
                                    ref={fileInputRef}
                                    accept="video/*"
                                    onChange={handleFileChange}
                                    style={{ display: "none" }}
                                />
                                <img src={`${process.env.PUBLIC_URL}/assets/images/video-icon.svg`} alt="Icon" />
                                <h3>Drop file or browse</h3>
                                <h4>MP4/MOV up to 2GB • Pre-recorded content only • Used as reference</h4>
                                <h4><span>Upload Video, Podcast, or Music</span></h4>
                                <h4>Captions are translated — your content remains unchanged</h4>
                                <h4><span>Pre-recorded content only — live audio/video not supported</span> </h4>
                                <p>We never modify your original content</p>
                            </div>
                        )}

                        {selectedFile && preview && (
                            <div className="after_upload">

                                {/*<div className="img">
                                    <video src={preview} controls width="100%" />
                                    <span className="remove-btn" onClick={handleRemove}>
                                        <i className="bi bi-x-lg"></i>
                                    </span>
                                </div>*/}

                                {selectedFile && videoUrl && (
                                    <VideoTrimmer videoUrl={videoUrl} hook={trimmer} />
                                )}

                                <span className="text-white">Notes: 1 credit per video</span>

                                <textarea
                                    className="form-control"
                                    placeholder="Describe your video..."
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    rows={4}
                                />

                                <Link
                                    to="#"
                                    className="link"
                                    onClick={(e) => { e.preventDefault(); handleReview(); }}
                                >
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

                        {selectedFile && preview && description.trim().length > 0 && !isCompleted && (
                            <div className="after_upload">
                                <button
                                    className="btn"
                                    onClick={handleContinue}
                                    disabled={uploading}
                                >
                                    {uploading ? "Processing..." : "Continue Translation"}
                                </button>
                            </div>
                        )}

                    </div>

                </div>
            </div>

            <ConfirmModal
                show={showLongVideoModal}
                onClose={() => setShowLongVideoModal(false)}
                onConfirm={handleBuyLongVideoCredits}
                title="Extended Upload Require"
                description="This video is longer than standard posts Upload up to 30 minutes - $6.99"
                image={`${process.env.PUBLIC_URL}/assets/images/alert-icon.svg`}
                confirmText="Continue"
                loading={buyingCredits}
            />
        </div>
    );
}

export default UploadVideo;