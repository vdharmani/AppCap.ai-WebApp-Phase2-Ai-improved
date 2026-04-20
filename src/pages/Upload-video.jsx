import { useState, useRef, useEffect, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { showError, showSuccess } from "../services/toastService";
import { TEMPORARY_UPLOAD, REVIEW_WITH_AI } from "../api/ApiUrl";
import apiClient from "../api/apiClient";
import { TranslationContext } from "../contexts/TranslationContext";
import { useVideoTrimmer } from "../hooks/useVideoTrimmer";
import { VideoTrimmer } from "../components/VideoTrimmer";
import { useNavigationBlocker } from "../hooks/useNavigationBlocker";

function UploadVideo() {
    const [selectedFile, setSelectedFile] = useState(null);
    const [preview, setPreview] = useState(null);
    const [description, setDescription] = useState("");
    const [isDragging, setIsDragging] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [reviewing, setReviewing] = useState(false);
    const [duration, setDuration] = useState(0);
    const [isCompleted, setIsCompleted] = useState(false);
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
            // if (videoDuration > 195) {
            //     showError("Maximum video duration is 3 minutes 15 seconds");
            //     URL.revokeObjectURL(videoURL);
            //     return;
            // }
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

    /*const generateThumbnail11 = () => {
        return new Promise((resolve, reject) => {
            const video = document.createElement("video");
            video.src = preview;
            video.onloadedmetadata = () => {
                video.currentTime = video.duration / 2;
            };
            video.onseeked = () => {
                try {
                    const canvas = document.createElement("canvas");
                    canvas.width = video.videoWidth;
                    canvas.height = video.videoHeight;
                    const ctx = canvas.getContext("2d");
                    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
                    canvas.toBlob((blob) => {
                        if (!blob) return reject("Thumbnail failed");

                        const file = new File([blob], "thumbnail.png", {
                            type: "image/png",
                        });

                        resolve(file);
                    }, "image/png");
                } catch (err) {
                    reject(err);
                }
            };

            video.onerror = reject;
        });
    };*/

    const generateThumbnail = (videoUrl, timestamp) => {
        return new Promise((resolve, reject) => {
            const video = document.createElement('video');
            video.src = videoUrl;
            video.muted = true;
            video.crossOrigin = "Anonymous"; // Add this to avoid CORS issues

            // Add a timeout to prevent infinite hanging
            const timeout = setTimeout(() => {
                reject(new Error("Thumbnail generation timeout"));
            }, 10000);

            const handleError = (error) => {
                clearTimeout(timeout);
                reject(new Error(`Thumbnail generation failed: ${error}`));
            };

            video.onloadedmetadata = () => {
                console.log("Video metadata loaded for thumbnail");
                video.currentTime = timestamp;
            };

            video.onseeked = () => {
                console.log("Video seeked to:", video.currentTime);
                try {
                    const canvas = document.createElement('canvas');
                    canvas.width = video.videoWidth;
                    canvas.height = video.videoHeight;
                    const ctx = canvas.getContext('2d');

                    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

                    canvas.toBlob((blob) => {
                        clearTimeout(timeout);
                        if (blob) {
                            console.log("Thumbnail generated, size:", blob.size);
                            resolve(blob);
                        } else {
                            reject(new Error("Failed to create thumbnail blob"));
                        }
                    }, 'image/jpeg', 0.8);
                } catch (err) {
                    clearTimeout(timeout);
                    reject(err);
                }
            };

            video.onerror = () => {
                clearTimeout(timeout);
                reject(new Error("Failed to load video for thumbnail"));
            };

            // Load the video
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
                    video.muted = false;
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

            const { media_name, thumbnail_name, media_url } = response.data.data;

            const video = document.createElement("video");
            video.src = media_url;

            video.onloadedmetadata = () => {
                const height = video.videoHeight;
                const width = video.videoWidth;

                updateTranslationData({
                    media_type: "video",
                    media_name,
                    thumbnail_name,
                    description: description.trim(),
                    height,
                    width,
                    duration: formatDuration(duration),
                });

                setIsCompleted(true);
                navigate("/select-language", {
                    state: { from: "upload", type: "primary" },
                });
            };

        } catch (err) {
            console.error(err);
            showError("Failed to upload video. Please try again.");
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
            showError("Something went wrong during AI review.");
        } finally {
            setReviewing(false);
        }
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

                                {description.trim().length > 0 && !isCompleted && (
                                    <button
                                        className="btn"
                                        onClick={handleContinue}
                                        disabled={uploading}
                                    >
                                        {uploading ? "Processing..." : "Continue Translation"}
                                    </button>
                                )}
                            </div>
                        )}

                    </div>
                </div>
            </div>
        </div>
    );
}

export default UploadVideo;