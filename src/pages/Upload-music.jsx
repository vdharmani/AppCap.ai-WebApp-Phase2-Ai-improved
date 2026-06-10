import { useState, useRef, useEffect, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { showError, showSuccess } from "../services/toastService";
import { TEMPORARY_UPLOAD, CHECK_POSTING_ACCESS, CREATE_LONG_VIDEO_CREDIT_SESSION } from "../api/ApiUrl";
import apiClient from "../api/apiClient";
import { TranslationContext } from "../contexts/TranslationContext";
import { useVideoTrimmer } from "../hooks/useVideoTrimmer";
import { VideoTrimmer } from "../components/VideoTrimmer";
import { useNavigationBlocker } from "../hooks/useNavigationBlocker";
import ConfirmModal from "../components/ConfirmModal";

function UploadMusic() {
    const [audioFile, setAudioFile] = useState(null);
    const [audioURL, setAudioURL] = useState("");
    const [start, setStart] = useState(0);
    const [end, setEnd] = useState(0);
    const [duration, setDuration] = useState(0);
    const [isPlaying, setIsPlaying] = useState(false);
    const [isAudioLoaded, setIsAudioLoaded] = useState(false);
    const [selectedFile, setSelectedFile] = useState(null);
    const [preview, setPreview] = useState(null);
    const [description, setDescription] = useState("");
    const [isDragging, setIsDragging] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [reviewing, setReviewing] = useState(false);
    const [isCompleted, setIsCompleted] = useState(false);
    const [mediaType, setMediaType] = useState(null);
    const [trackTitle, setTrackTitle] = useState("");
    const [artistName, setArtistName] = useState("");
    const [spotifyUrl, setSpotifyUrl] = useState("");
    const [appleMusicUrl, setAppleMusicUrl] = useState("");
    const [amazonMusicUrl, setAmazonMusicUrl] = useState("");
    const [youtubeMusicUrl, setYoutubeMusicUrl] = useState("");
    const [soundCloudUrl, setSoundCloudUrl] = useState("");
    const [bandcampUrl, setBandcampUrl] = useState("");
    const [primaryMusicPlatform, setPrimaryMusicPlatform] = useState(1);
    const [imageDimensions, setImageDimensions] = useState({ width: 0, height: 0 });
    const [showLongVideoModal, setShowLongVideoModal] = useState(false);
    const [buyingCredits, setBuyingCredits] = useState(false);

    const fileInputRef = useRef(null);
    const navigate = useNavigate();
    const { updateTranslationData } = useContext(TranslationContext);

    const allowedTypes = ["video/mp4", "video/webm", "video/quicktime"];
    const imageAllowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
    const [videoUrl, setVideoUrl] = useState(null);
    const trimmer = useVideoTrimmer();

    const audioRef = useRef(null);
    const waveformRef = useRef(null);
    const dragging = useRef(null);
    const playIntervalRef = useRef(null);
    const dragStartX = useRef(0);
    const dragStartStart = useRef(0);
    const dragStartEnd = useRef(0);
    const wasPlayingBeforeDrag = useRef(false);

    const MAX_DURATION = 60;

    const isProcessing =
        uploading ||
        reviewing ||
        trimmer.isProcessing;

    useNavigationBlocker(
        isProcessing,
        "Please wait, media is processing..."
    );

    const trimAudio = async (audioFile, startTime, endTime) => {
        return new Promise((resolve, reject) => {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const fileReader = new FileReader();

            fileReader.onload = async (e) => {
                try {
                    const arrayBuffer = e.target.result;
                    const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);

                    const startSample = Math.floor(startTime * audioBuffer.sampleRate);
                    const endSample = Math.floor(endTime * audioBuffer.sampleRate);
                    const frameCount = endSample - startSample;

                    const newAudioBuffer = audioContext.createBuffer(
                        audioBuffer.numberOfChannels,
                        frameCount,
                        audioBuffer.sampleRate
                    );

                    for (let channel = 0; channel < audioBuffer.numberOfChannels; channel++) {
                        const channelData = audioBuffer.getChannelData(channel);
                        const newChannelData = newAudioBuffer.getChannelData(channel);
                        newChannelData.set(channelData.subarray(startSample, endSample));
                        /*for (let i = 0; i < frameCount; i++) {
                            newChannelData[i] = channelData[startSample + i];
                        }*/
                    }

                    const wavBlob = audioBufferToWav(newAudioBuffer);
                    resolve(wavBlob);
                } catch (error) {
                    reject(error);
                } finally {
                    audioContext.close();
                }
            };

            fileReader.onerror = reject;
            fileReader.readAsArrayBuffer(audioFile);
        });
    };

    const audioBufferToWav = (buffer) => {
        const numChannels = buffer.numberOfChannels;
        const sampleRate = buffer.sampleRate;
        const bitDepth = 16;

        const samples = buffer.length;
        const blockAlign = numChannels * (bitDepth / 8);
        const bufferLength = 44 + samples * blockAlign;

        const arrayBuffer = new ArrayBuffer(bufferLength);
        const view = new DataView(arrayBuffer);

        writeString(view, 0, 'RIFF');
        view.setUint32(4, bufferLength - 8, true);
        writeString(view, 8, 'WAVE');
        writeString(view, 12, 'fmt ');
        view.setUint32(16, 16, true);
        view.setUint16(20, 1, true);
        view.setUint16(22, numChannels, true);
        view.setUint32(24, sampleRate, true);
        view.setUint32(28, sampleRate * blockAlign, true);
        view.setUint16(32, blockAlign, true);
        view.setUint16(34, bitDepth, true);
        writeString(view, 36, 'data');
        view.setUint32(40, samples * blockAlign, true);

        let offset = 44;

        for (let i = 0; i < samples; i++) {
            for (let channel = 0; channel < numChannels; channel++) {
                let sample = buffer.getChannelData(channel)[i];
                sample = Math.max(-1, Math.min(1, sample));

                view.setInt16(
                    offset,
                    sample < 0 ? sample * 0x8000 : sample * 0x7FFF,
                    true
                );

                offset += 2;
            }
        }

        return new Blob([arrayBuffer], { type: 'audio/wav' });
    };

    const writeString = (view, offset, str) => {
        for (let i = 0; i < str.length; i++) {
            view.setUint8(offset + i, str.charCodeAt(i));
        }
    };

    const formatDuration = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
    };

    const getImageDimensions = (file) => {
        return new Promise((resolve, reject) => {
            const img = new Image();
            const url = URL.createObjectURL(file);

            img.onload = () => {
                URL.revokeObjectURL(url);
                resolve({
                    width: img.width,
                    height: img.height
                });
            };

            img.onerror = () => {
                URL.revokeObjectURL(url);
                reject(new Error("Failed to load image dimensions"));
            };

            img.src = url;
        });
    };

    const isValidUrl = (url) => {
        if (!url) return true;
        try {
            new URL(url);
            return true;
        } catch {
            return false;
        }
    };

    const handleFile = async (file) => {
        if (!file) return;

        if (imageAllowedTypes.includes(file.type)) {
            setMediaType('image');
            const imageURL = URL.createObjectURL(file);
            setSelectedFile(file);
            setPreview(imageURL);
            setDescription("");
            setIsCompleted(false);

            // Get image dimensions
            try {
                const dimensions = await getImageDimensions(file);
                setImageDimensions(dimensions);
                console.log("Image dimensions:", dimensions);
            } catch (error) {
                console.error("Error getting image dimensions:", error);
                setImageDimensions({ width: 0, height: 0 });
            }

            showSuccess("Image uploaded successfully");
            return;
        }

        if (allowedTypes.includes(file.type)) {
            setMediaType('video');
            const videoURL = URL.createObjectURL(file);
            const tempVideo = document.createElement("video");
            tempVideo.src = videoURL;
            tempVideo.onloadedmetadata = () => {
                const videoDuration = tempVideo.duration;
                if (videoDuration < 3) {
                    showError("Minimum video duration is 3 seconds");
                    URL.revokeObjectURL(videoURL);
                    setMediaType(null);
                    return;
                }
                // if (videoDuration > 195) {
                //     showError("Maximum video duration is 3 minutes 15 seconds");
                //     URL.revokeObjectURL(videoURL);
                //     setMediaType(null);
                //     return;
                // }
                setDuration(videoDuration);
                setSelectedFile(file);
                setPreview(videoURL);
                setDescription("");
                setIsCompleted(false);
                setVideoUrl(URL.createObjectURL(file));
                setImageDimensions({ width: 0, height: 0 }); // Reset image dimensions for video
                trimmer.resetVideo();

            };
            return;
        }

        showError("Only JPG, PNG, WEBP images or MP4, WebM, MOV videos are allowed");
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
        setMediaType(null);
        setImageDimensions({ width: 0, height: 0 });

        if (audioFile) {
            if (audioURL) URL.revokeObjectURL(audioURL);
            setAudioFile(null);
            setAudioURL("");
            setIsPlaying(false);
            setIsAudioLoaded(false);
        }

        // Reset all music fields
        setTrackTitle("");
        setArtistName("");
        setSpotifyUrl("");
        setAppleMusicUrl("");
        setAmazonMusicUrl("");
        setYoutubeMusicUrl("");
        setSoundCloudUrl("");
        setBandcampUrl("");
        setPrimaryMusicPlatform(1);
    };

    const handleAudioChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            if (audioURL) {
                URL.revokeObjectURL(audioURL);
            }
            const url = URL.createObjectURL(file);
            setAudioFile(file);
            setAudioURL(url);
            setIsPlaying(false);
            setIsAudioLoaded(false);
            setDuration(0);
            if (playIntervalRef.current) {
                clearInterval(playIntervalRef.current);
                playIntervalRef.current = null;
            }
        }
    };

    const loadAudioMetadata = (file) => {
        return new Promise((resolve, reject) => {
            const audio = new Audio();
            const url = URL.createObjectURL(file);

            const cleanup = () => {
                audio.removeEventListener('loadedmetadata', handleLoad);
                audio.removeEventListener('error', handleError);
                URL.revokeObjectURL(url);
            };

            const handleLoad = () => {
                const duration = audio.duration;
                cleanup();
                if (isNaN(duration) || !isFinite(duration)) {
                    reject(new Error("Invalid duration"));
                } else {
                    resolve(duration);
                }
            };

            const handleError = () => {
                cleanup();
                reject(new Error(`Failed to load audio`));
            };

            audio.addEventListener('loadedmetadata', handleLoad);
            audio.addEventListener('error', handleError);
            audio.src = url;
            audio.load();
        });
    };

    useEffect(() => {
        if (audioFile) {
            loadAudioMetadata(audioFile)
                .then((dur) => {
                    setDuration(dur);
                    setIsAudioLoaded(true);
                    const defaultEnd = dur > MAX_DURATION ? MAX_DURATION : dur;
                    setStart(0);
                    setEnd(defaultEnd);
                    if (audioRef.current) {
                        audioRef.current.currentTime = 0;
                    }
                })
                .catch((error) => {
                    console.error("Error loading audio:", error);
                    setIsAudioLoaded(false);
                });
        }
    }, [audioFile]);

    const getClientX = (e) => {
        if (e.touches && e.touches.length > 0) return e.touches[0].clientX;
        if (e.changedTouches && e.changedTouches.length > 0) return e.changedTouches[0].clientX;
        return e.clientX;
    };

    const handleMouseDown = (e, type) => {
        e.preventDefault();
        e.stopPropagation();
        dragging.current = type;

        dragStartX.current = getClientX(e);
        dragStartStart.current = start;
        dragStartEnd.current = end;

        if (isPlaying && audioRef.current) {
            wasPlayingBeforeDrag.current = true;
            audioRef.current.pause();
            setIsPlaying(false);
            if (playIntervalRef.current) {
                clearInterval(playIntervalRef.current);
                playIntervalRef.current = null;
            }
        } else {
            wasPlayingBeforeDrag.current = false;
        }

        document.addEventListener('mousemove', handleMouseMove);
        document.addEventListener('mouseup', handleMouseUp);
        document.addEventListener('touchmove', handleMouseMove, { passive: false });
        document.addEventListener('touchend', handleMouseUp);
    };

    const handleMouseMove = (e) => {
        if (!dragging.current || !duration || !waveformRef.current) return;
        e.preventDefault();

        const rect = waveformRef.current.getBoundingClientRect();
        const deltaX = getClientX(e) - dragStartX.current;
        const deltaPercent = deltaX / rect.width;
        const deltaTime = deltaPercent * duration;

        if (dragging.current === 'left') {
            let newStart = Math.max(0, Math.min(dragStartStart.current + deltaTime, end - 1));
            if (end - newStart > MAX_DURATION) {
                newStart = end - MAX_DURATION;
            }
            setStart(Math.floor(newStart));
        }
        else if (dragging.current === 'right') {
            let newEnd = Math.min(duration, Math.max(dragStartEnd.current + deltaTime, start + 1));
            if (newEnd - start > MAX_DURATION) {
                newEnd = start + MAX_DURATION;
            }
            setEnd(Math.floor(newEnd));
        }
        else if (dragging.current === 'selection') {
            const selectionDuration = dragStartEnd.current - dragStartStart.current;
            let newStart = dragStartStart.current + deltaTime;
            let newEnd = dragStartEnd.current + deltaTime;

            if (newStart < 0) {
                newStart = 0;
                newEnd = selectionDuration;
            }
            if (newEnd > duration) {
                newEnd = duration;
                newStart = duration - selectionDuration;
            }

            if (newEnd - newStart > MAX_DURATION) {
                if (newStart + MAX_DURATION <= duration) {
                    newEnd = newStart + MAX_DURATION;
                } else {
                    newEnd = duration;
                    newStart = duration - MAX_DURATION;
                }
            }

            setStart(Math.floor(newStart));
            setEnd(Math.floor(newEnd));
        }
    };

    const handleMouseUp = async () => {
        dragging.current = null;
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
        document.removeEventListener('touchmove', handleMouseMove);
        document.removeEventListener('touchend', handleMouseUp);

        if (wasPlayingBeforeDrag.current && audioRef.current && duration > 0 && isAudioLoaded) {

            if (playIntervalRef.current) {
                clearInterval(playIntervalRef.current);
                playIntervalRef.current = null;
            }

            audioRef.current.currentTime = start;

            try {
                await audioRef.current.play();
                setIsPlaying(true);

                playIntervalRef.current = setInterval(() => {
                    if (audioRef.current && audioRef.current.currentTime >= end) {
                        audioRef.current.pause();
                        audioRef.current.currentTime = start;
                        setIsPlaying(false);
                        if (playIntervalRef.current) {
                            clearInterval(playIntervalRef.current);
                            playIntervalRef.current = null;
                        }
                    }
                }, 50);
            } catch (error) {
                console.error("Playback failed:", error);
                setIsPlaying(false);
            }
        }

        wasPlayingBeforeDrag.current = false;
    };

    const playTrimmedAudio = async () => {
        if (!audioRef.current || !duration || duration === 0) {
            alert("Audio is still loading. Please wait.");
            return;
        }

        if (playIntervalRef.current) {
            clearInterval(playIntervalRef.current);
            playIntervalRef.current = null;
        }

        if (isPlaying) {
            audioRef.current.pause();
            setIsPlaying(false);
            return;
        }

        audioRef.current.currentTime = start;

        try {
            await audioRef.current.play();
            setIsPlaying(true);

            playIntervalRef.current = setInterval(() => {
                if (audioRef.current) {
                    if (audioRef.current.currentTime >= end) {
                        audioRef.current.pause();
                        audioRef.current.currentTime = start;
                        setIsPlaying(false);
                        if (playIntervalRef.current) {
                            clearInterval(playIntervalRef.current);
                            playIntervalRef.current = null;
                        }
                    }
                }
            }, 50);
        } catch (error) {
            console.error("Playback failed:", error);
            alert("Click play again to play the audio");
            setIsPlaying(false);
        }
    };

    useEffect(() => {
        if (audioRef.current && !isPlaying && isAudioLoaded && !dragging.current) {
            audioRef.current.currentTime = start;
        }
    }, [start, isPlaying, isAudioLoaded]);

    useEffect(() => {
        return () => {
            if (audioURL) {
                URL.revokeObjectURL(audioURL);
            }
            if (playIntervalRef.current) {
                clearInterval(playIntervalRef.current);
                playIntervalRef.current = null;
            }
            document.removeEventListener('mousemove', handleMouseMove);
            document.removeEventListener('mouseup', handleMouseUp);
            document.removeEventListener('touchmove', handleMouseMove);
            document.removeEventListener('touchend', handleMouseUp);
        };
    }, [audioURL]);

    useEffect(() => {
        return () => {
            if (preview) URL.revokeObjectURL(preview);
        };
    }, [preview]);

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

        if (!selectedFile) {
            showError("Please upload a cover image or video");
            return;
        }

        const { startSeconds, endSeconds, duration } = trimmer.getTrimInfo();

        // ✅ ADD THIS — pause preview video before processing
        if (trimmer.previewVideoRef?.current) {
            trimmer.previewVideoRef.current.pause();
        }

        // For music, validate audio file
        if (mediaType !== 'video' && !audioFile) {
            showError("Please upload an audio file");
            return;
        }

        if (!description.trim()) {
            showError("Description is required");
            return;
        }

        // 🔒 Posting access gate
        try {
            const res = await apiClient.get(CHECK_POSTING_ACCESS);
            if (res?.data?.code === 200) {
                if (mediaType === 'video') {
                    const isLongVideo = duration > 195;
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
                } else {
                    // Music (image + audio) + user only has long_video_credit type → block
                    if (res.data.type === "long_video_credit") {
                        showError("Only long videos are allowed. Music uploads are not allowed with your current plan.");
                        return;
                    }
                }
            }
        } catch (err) {
            console.error("Access check failed:", err);
            showError("Unable to verify upload access. Please try again.");
            return;
        }

        const urlFields = [
            { value: spotifyUrl, name: "Spotify URL" },
            { value: appleMusicUrl, name: "Apple Music URL" },
            { value: amazonMusicUrl, name: "Amazon Music URL" },
            { value: youtubeMusicUrl, name: "YouTube Music URL" },
            { value: soundCloudUrl, name: "SoundCloud URL" },
            { value: bandcampUrl, name: "Bandcamp URL" },
        ];

        for (let field of urlFields) {
            if (field.value && !isValidUrl(field.value)) {
                showError(`Invalid ${field.name}`);
                return;
            }
        }

        setUploading(true);

        try {
            let thumbnailFile = null;
            let musicFile = null;
            let trimmedBlob = null;

            if (mediaType === 'video') {
                thumbnailFile = await generateThumbnail(videoUrl, startSeconds);
                trimmedBlob = await trimVideo(videoUrl, startSeconds, endSeconds);

            } else if (mediaType !== 'video' && audioFile) {
                // Trim audio to selected part
                musicFile = await trimAudio(audioFile, start, end);
                console.log(musicFile);
            }

            const formData = new FormData();
            // formData.append("media", selectedFile);
            if (trimmedBlob) {
                formData.append('media', new File(
                    [trimmedBlob],
                    `video_${Date.now()}.webm`,
                    { type: 'video/webm' }
                ));
            } else {
                formData.append("media", selectedFile);
            }

            if (thumbnailFile) {
                formData.append("thumbnail", thumbnailFile);
            }

            if (musicFile) {
                const trimmedFile = new File([musicFile], `trimmed_${audioFile.name}`, { type: 'audio/wav' });
                formData.append("music", trimmedFile);
            }

            const response = await apiClient.post(TEMPORARY_UPLOAD, formData, {
                headers: { "Content-Type": "multipart/form-data" },
            });

            const { media_name, thumbnail_name, music_name } = response.data.data;

            if (mediaType === 'video') {
                const video = document.createElement("video");
                video.src = media_name;

                video.onloadedmetadata = () => {
                    const height = video.videoHeight;
                    const width = video.videoWidth;

                    const is_long_video = duration > 195 ? "yes" : "no";

                    updateTranslationData({
                        is_long_video,
                        media_type: "video",
                        media_name: media_name,
                        thumbnail_name: thumbnail_name,
                        music_name: null,
                        description: description.trim(),
                        height: height,
                        width: width,
                        duration: formatDuration(duration),
                        track_title: trackTitle,
                        artist_name: artistName,
                        spotify_url: spotifyUrl,
                        apple_music_url: appleMusicUrl,
                        amazon_music_url: amazonMusicUrl,
                        youtube_music_url: youtubeMusicUrl,
                        sound_cloud_url: soundCloudUrl,
                        external_url: bandcampUrl,
                        primary_music_platform: primaryMusicPlatform,
                    });

                    setIsCompleted(true);
                    navigate("/select-language", {
                        state: { from: "upload", type: "primary" },
                    });
                };
            } else {
                // For music (image + audio file) - send image dimensions
                updateTranslationData({
                    media_type: "music",
                    media_name: media_name,
                    thumbnail_name: null,
                    music_name: music_name,
                    description: description.trim(),
                    duration: formatDuration(end - start), // Trimmed duration
                    track_title: trackTitle,
                    artist_name: artistName,
                    spotify_url: spotifyUrl,
                    apple_music_url: appleMusicUrl,
                    amazon_music_url: amazonMusicUrl,
                    youtube_music_url: youtubeMusicUrl,
                    sound_cloud_url: soundCloudUrl,
                    external_url: bandcampUrl,
                    height: imageDimensions.height,
                    width: imageDimensions.width,
                    primary_music_platform: primaryMusicPlatform,
                });

                setIsCompleted(true);
                navigate("/select-language", {
                    state: { from: "upload", type: "primary" },
                });
            }

        } catch (err) {
            console.error(err);
            showError(err.message || "Failed to upload media. Please try again.");
            setUploading(false);
        }
    };

    const handleBuyLongVideoCredits = async () => {
        setBuyingCredits(true);
        try {
            const res = await apiClient.post(CREATE_LONG_VIDEO_CREDIT_SESSION, { currency: "usd" });
            if (res?.data?.url) {
                window.location.href = res.data.url;
            } else {
                showError("Failed to start checkout. Please try again.");
                setBuyingCredits(false);
            }
        } catch (err) {
            console.error("Long video credit checkout failed:", err);
            showError(err.message || "Checkout failed.");
            setBuyingCredits(false);
        }
    };

    return (
        <div className="common_bg">
            <div className="main_common_sec">
                <div className="video_upload audio_upload">
                    <div className="cstm_container">

                        <h2 className="common_title_bk">
                            <Link to="#" onClick={(e) => { e.preventDefault(); navigate(-1); }}>
                                <i className="bi bi-chevron-left"></i>
                            </Link>
                            Upload Your Music
                        </h2>

                        <div>
                            <label>Cover Image/Video</label>

                            {!selectedFile && (
                                <div className={`drop_box ${isDragging ? "dragging" : ""}`}
                                    onDragOver={handleDragOver}
                                    onDragLeave={handleDragLeave}
                                    onDrop={handleDrop}
                                    onClick={() => fileInputRef.current.click()}>
                                    <input type="file" ref={fileInputRef} accept="image/*,video/*"
                                        onChange={handleFileChange} style={{ display: "none" }} />
                                    <img src={`${process.env.PUBLIC_URL}/assets/images/audio-icon.svg`} alt="Icon" />
                                    <h3>Upload Music Cover/Video</h3>
                                    <p>JPG, PNG, WEBP, MP4, WEBM, MOV • Max 10 MB</p>
                                </div>
                            )}

                            {selectedFile && preview && (
                                <div className="after_upload">
                                    {mediaType === 'video' ? (
                                        <VideoTrimmer videoUrl={videoUrl} hook={trimmer} />
                                    ) : (
                                        <>
                                            <div className="img">

                                            // <video src={preview} controls style={{ width: '100%', maxHeight: '200px' }} />

                                                <img src={preview} alt="Preview" />
                                                {imageDimensions.width > 0 && imageDimensions.height > 0 && (
                                                    <div style={{
                                                        position: 'absolute',
                                                        bottom: '10px',
                                                        right: '10px',
                                                        background: 'rgba(0,0,0,0.7)',
                                                        color: 'white',
                                                        padding: '4px 8px',
                                                        borderRadius: '4px',
                                                        fontSize: '12px'
                                                    }}>
                                                        {imageDimensions.width} x {imageDimensions.height}
                                                    </div>
                                                )}

                                                <span className="remove-btn" onClick={handleRemove}>
                                                    <i className="bi bi-x-lg"></i>
                                                </span>
                                            </div>
                                        </>
                                    )}
                                </div>
                            )}

                            {/* Only show audio file section if media type is NOT video */}
                            {mediaType !== 'video' && (
                                <div className="audio_file">
                                    <label>Audio File</label>

                                    {!audioFile ? (
                                        <div className="audio_file_box">
                                            <div className="icon">
                                                <img src={`${process.env.PUBLIC_URL}/assets/images/song.svg`} alt="img" />
                                            </div>
                                            <div className="cont">
                                                <h3>Upload Audio File</h3>
                                                <p>MP3, WAV, M4A, AAC, OGG • Max 10 MB</p>
                                            </div>
                                            <div className="file_box">
                                                <input
                                                    type="file"
                                                    onChange={handleAudioChange}
                                                    accept="audio/*,.mp3,.wav,.m4a,.aac,.ogg"
                                                />
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="audio_preview_box">
                                            <div className="audio_top">
                                                <div className="play_btn" onClick={playTrimmedAudio}>
                                                    {isPlaying ? "⏸" : "▶"}
                                                </div>

                                                <div className="audio_info">
                                                    <h4>{audioFile.name}</h4>
                                                    {duration > 0 && (
                                                        <p>{Math.floor(start)}s - {Math.floor(end)}s • {Math.floor(end - start)}s Selected</p>
                                                    )}
                                                </div>

                                                <div className="close_btn" onClick={() => {
                                                    if (audioURL) {
                                                        URL.revokeObjectURL(audioURL);
                                                    }
                                                    setAudioFile(null);
                                                    setAudioURL("");
                                                    setIsPlaying(false);
                                                    setIsAudioLoaded(false);
                                                    setDuration(0);
                                                    if (playIntervalRef.current) {
                                                        clearInterval(playIntervalRef.current);
                                                    }
                                                }}>
                                                    ✕
                                                </div>
                                            </div>

                                            <audio
                                                ref={audioRef}
                                                src={audioURL}
                                                preload="auto"
                                            />

                                            {duration > 0 && isAudioLoaded && (
                                                <>
                                                    <div
                                                        className="waveform-container"
                                                        ref={waveformRef}
                                                        style={{
                                                            position: 'relative',
                                                            height: '80px',
                                                            marginTop: '20px',
                                                            background: '#f0f0f0',
                                                            borderRadius: '8px',
                                                            cursor: 'pointer',
                                                            overflow: 'hidden',
                                                            touchAction: 'none',
                                                        }}
                                                    >
                                                        <div className="rangg" style={{
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            gap: '10px',
                                                            height: '100%',
                                                            padding: '0 5px'
                                                        }}>
                                                            {[...Array(80)].map((_, i) => (
                                                                <div
                                                                    key={i}
                                                                    style={{
                                                                        flex: 1,
                                                                        height: `${Math.floor(Math.random() * 40) + 20}px`,
                                                                        background: '#4a90e2',
                                                                        borderRadius: '2px'
                                                                    }}
                                                                ></div>
                                                            ))}
                                                        </div>

                                                        <div
                                                            style={{
                                                                position: 'absolute',
                                                                top: 0,
                                                                height: '100%',
                                                                background: 'rgba(45, 108, 255, 0.25)',
                                                                border: '2px solid #0052FF',
                                                                borderRadius: '6px',
                                                                left: `${(start / duration) * 100}%`,
                                                                width: `${((end - start) / duration) * 100}%`,
                                                                cursor: 'grab',
                                                                boxSizing: 'border-box'
                                                            }}
                                                            onMouseDown={(e) => handleMouseDown(e, 'selection')}
                                                            onTouchStart={(e) => handleMouseDown(e, 'selection')}
                                                        >
                                                            <div
                                                                style={{
                                                                    position: 'absolute',
                                                                    width: '6px',
                                                                    height: '100%',
                                                                    background: '#0052FF',
                                                                    cursor: 'ew-resize',
                                                                    left: '-6px',
                                                                    top: 0,
                                                                    borderRadius: '4px 0 0 4px',
                                                                    zIndex: 10
                                                                }}
                                                                onMouseDown={(e) => { e.stopPropagation(); handleMouseDown(e, 'left'); }}
                                                                onTouchStart={(e) => { e.stopPropagation(); handleMouseDown(e, 'left'); }}
                                                            ></div>

                                                            <div
                                                                style={{
                                                                    position: 'absolute',
                                                                    width: '6px',
                                                                    height: '100%',
                                                                    background: '#0052FF',
                                                                    cursor: 'ew-resize',
                                                                    right: '-6px',
                                                                    top: 0,
                                                                    borderRadius: '0 4px 4px 0',
                                                                    zIndex: 10
                                                                }}
                                                                onMouseDown={(e) => { e.stopPropagation(); handleMouseDown(e, 'right'); }}
                                                                onTouchStart={(e) => { e.stopPropagation(); handleMouseDown(e, 'right'); }}
                                                            ></div>

                                                            <div
                                                                style={{
                                                                    position: 'absolute',
                                                                    left: '50%',
                                                                    top: '50%',
                                                                    transform: 'translate(-50%, -50%)',
                                                                    width: '30px',
                                                                    height: '30px',
                                                                    background: 'rgba(45, 108, 255, 0.8)',
                                                                    borderRadius: '4px',
                                                                    display: 'flex',
                                                                    alignItems: 'center',
                                                                    justifyContent: 'center',
                                                                    color: 'white',
                                                                    fontSize: '12px',
                                                                    cursor: 'grab',
                                                                    pointerEvents: 'none'
                                                                }}
                                                            >
                                                                ⠿
                                                            </div>
                                                        </div>
                                                    </div>

                                                    <div style={{
                                                        display: 'flex',
                                                        justifyContent: 'space-between',
                                                        marginTop: '10px',
                                                        fontSize: '14px',
                                                        fontWeight: '500',
                                                        color: '#666'
                                                    }}>
                                                        <span>⏪ {Math.floor(start)}s</span>
                                                        <span>✂️ {Math.floor(end - start)}s selected</span>
                                                        <span>{Math.floor(end)}s / {Math.floor(duration)}s ⏩</span>
                                                    </div>

                                                    <div style={{
                                                        textAlign: 'center',
                                                        marginTop: '10px',
                                                        fontSize: '13px',
                                                        color: '#999',
                                                        padding: '8px',
                                                        background: '#f9f9f9',
                                                        fontWeight: '500',
                                                        borderRadius: '4px'
                                                    }}>
                                                        🎵 Drag the blue box to select a part
                                                    </div>
                                                </>
                                            )}

                                            {(!duration || !isAudioLoaded) && (
                                                <div style={{
                                                    textAlign: 'center',
                                                    padding: '40px',
                                                    background: '#f5f5f5',
                                                    borderRadius: '8px',
                                                    marginTop: '10px'
                                                }}>
                                                    ⏳ Loading audio...
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            )}

                            <div className="track">
                                <div className="form-group">
                                    <label>Track Title</label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        placeholder="Enter Track Title"
                                        value={trackTitle}
                                        onChange={(e) => setTrackTitle(e.target.value)}
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Artist Name</label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        placeholder="Enter Artist Name"
                                        value={artistName}
                                        onChange={(e) => setArtistName(e.target.value)}
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Description/Lyrics</label>
                                    <textarea
                                        className="form-control"
                                        placeholder="Add description or lyrics..."
                                        value={description}
                                        onChange={(e) => setDescription(e.target.value)}
                                        required
                                    ></textarea>
                                </div>
                            </div>

                            <div className="music_url">
                                <div className="form-group">
                                    <div className="label_row">
                                        <label>Spotify Url</label>
                                        {primaryMusicPlatform === 1 ? (
                                            <span className="primary_badge">Primary</span>
                                        ) : (
                                            <button type="button" className="set_primary" onClick={() => setPrimaryMusicPlatform(1)}>
                                                Set Primary
                                            </button>
                                        )}
                                    </div>
                                    <input
                                        type="text"
                                        className="form-control"
                                        placeholder="Enter Spotify url"
                                        value={spotifyUrl}
                                        onChange={(e) => setSpotifyUrl(e.target.value)}
                                    />
                                    <img src={`${process.env.PUBLIC_URL}/assets/images/y-5.png`} alt="img" />
                                </div>

                                <div className="form-group">
                                    <div className="label_row">
                                        <label>Apple Music Url</label>
                                        {primaryMusicPlatform === 2 ? (
                                            <span className="primary_badge">Primary</span>
                                        ) : (
                                            <button type="button" className="set_primary" onClick={() => setPrimaryMusicPlatform(2)}>
                                                Set Primary
                                            </button>
                                        )}
                                    </div>
                                    <input
                                        type="text"
                                        className="form-control"
                                        placeholder="Enter Apple Music url"
                                        value={appleMusicUrl}
                                        onChange={(e) => setAppleMusicUrl(e.target.value)}
                                    />
                                    <img src={`${process.env.PUBLIC_URL}/assets/images/y-1.svg`} alt="img" />
                                </div>

                                <div className="form-group">
                                    <div className="label_row">
                                        <label>Amazon Music Url</label>
                                        {primaryMusicPlatform === 3 ? (
                                            <span className="primary_badge">Primary</span>
                                        ) : (
                                            <button type="button" className="set_primary" onClick={() => setPrimaryMusicPlatform(3)}>
                                                Set Primary
                                            </button>
                                        )}
                                    </div>
                                    <input
                                        type="text"
                                        className="form-control"
                                        placeholder="Enter Amazon Music url"
                                        value={amazonMusicUrl}
                                        onChange={(e) => setAmazonMusicUrl(e.target.value)}
                                    />
                                    <img src={`${process.env.PUBLIC_URL}/assets/images/y-2.svg`} alt="img" />
                                </div>

                                <div className="form-group">
                                    <div className="label_row">
                                        <label>Youtube Music Url</label>
                                        {primaryMusicPlatform === 4 ? (
                                            <span className="primary_badge">Primary</span>
                                        ) : (
                                            <button type="button" className="set_primary" onClick={() => setPrimaryMusicPlatform(4)}>
                                                Set Primary
                                            </button>
                                        )}
                                    </div>
                                    <input
                                        type="text"
                                        className="form-control"
                                        placeholder="Enter Youtube Music url"
                                        value={youtubeMusicUrl}
                                        onChange={(e) => setYoutubeMusicUrl(e.target.value)}
                                    />
                                    <img src={`${process.env.PUBLIC_URL}/assets/images/y-3.svg`} alt="img" />
                                </div>

                                <div className="form-group">
                                    <label>Sound Cloud Music</label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        placeholder="Enter Sound Cloud url"
                                        value={soundCloudUrl}
                                        onChange={(e) => setSoundCloudUrl(e.target.value)}
                                    />
                                    <img src={`${process.env.PUBLIC_URL}/assets/images/y-4.png`} alt="img" />
                                </div>

                                <div className="form-group">
                                    <label>Bandcamp</label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        placeholder="Enter Bandcamp url"
                                        value={bandcampUrl}
                                        onChange={(e) => setBandcampUrl(e.target.value)}
                                    />
                                    <img src={`${process.env.PUBLIC_URL}/assets/images/y-6.png`} alt="img" />
                                </div>
                            </div>

                            <button
                                className="btn"
                                onClick={handleContinue}
                                disabled={uploading}
                            >
                                {uploading ? "Processing..." : "Continue Translation"}
                            </button>
                        </div>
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

export default UploadMusic;