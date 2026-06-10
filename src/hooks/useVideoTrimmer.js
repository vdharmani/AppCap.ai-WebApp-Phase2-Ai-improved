import { useState, useRef, useEffect } from "react";

export function useVideoTrimmer() {

    const MAX_TRIM_SECONDS = 1800; // 30 minutes
    const MIN_TRIM_PERCENT = 2;   // Prevent handles from overlapping completely

    const [trimStart, setTrimStart] = useState(0);
    const [trimEnd, setTrimEnd] = useState(100);
    const [videoDuration, setVideoDuration] = useState(0);
    const [thumbnails, setThumbnails] = useState([]);
    const [isDragging, setIsDragging] = useState(false);
    const [activeHandle, setActiveHandle] = useState(null);
    const [currentTime, setCurrentTime] = useState(0);
    const [isLooping, setIsLooping] = useState(true);
    const [isVideoReady, setIsVideoReady] = useState(false);
    const [isPlaying, setIsPlaying] = useState(false);

    const videoRef = useRef(null);
    const previewVideoRef = useRef(null);
    const timelineRef = useRef(null);
    const trimStartRef = useRef(0);
    const trimEndRef = useRef(100);
    const videoDurationRef = useRef(0);
    const isLoopingRef = useRef(true);
    const isPlayingRef = useRef(false);
    const wasDraggingRef = useRef(false);
    const isDraggingRef = useRef(false);
    const activeHandleRef = useRef(null);
    const isVideoReadyRef = useRef(false);

    const isSeekingRef = useRef(false);
    const lastSeekTimeRef = useRef(0);

    const DEBUG = true;
    const log = (...args) => {
        if (DEBUG) console.log("[VideoTrimmer]", new Date().toISOString().slice(11, 23), ...args);
    };

    useEffect(() => { trimStartRef.current = trimStart; }, [trimStart]);
    useEffect(() => { trimEndRef.current = trimEnd; }, [trimEnd]);
    useEffect(() => { videoDurationRef.current = videoDuration; }, [videoDuration]);
    useEffect(() => { isLoopingRef.current = isLooping; }, [isLooping]);
    useEffect(() => { isPlayingRef.current = isPlaying; }, [isPlaying]);
    useEffect(() => { isDraggingRef.current = isDragging; }, [isDragging]);
    useEffect(() => { activeHandleRef.current = activeHandle; }, [activeHandle]);
    useEffect(() => { isVideoReadyRef.current = isVideoReady; }, [isVideoReady]);

    const generateThumbnails = async (videoElement, duration) => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        const thumbnailsArray = [];
        for (let i = 0; i < 20; i++) {
            videoElement.currentTime = (i / 20) * duration;
            await new Promise((resolve) => {
                videoElement.onseeked = () => {
                    canvas.width = 80;
                    canvas.height = 45;
                    ctx.drawImage(videoElement, 0, 0, canvas.width, canvas.height);
                    thumbnailsArray.push(canvas.toDataURL());
                    resolve();
                };
            });
        }
        setThumbnails(thumbnailsArray);
    };

    const safePlay = (videoElement) => {
        if (!videoElement) return;
        if (videoElement.readyState < 2) {
            const onCanPlay = () => {
                videoElement.removeEventListener('canplay', onCanPlay);
                safePlay(videoElement);
            };
            videoElement.addEventListener('canplay', onCanPlay);
            return;
        }

        const p = videoElement.play();
        if (p !== undefined) {
            p.then(() => {
                setIsPlaying(true);
                isPlayingRef.current = true;
            }).catch(() => {
                setIsPlaying(false);
                isPlayingRef.current = false;
            });
        }
    };

    const safePause = (videoElement) => {
        if (!videoElement) return;
        if (!videoElement.paused) videoElement.pause();
        setIsPlaying(false);
        isPlayingRef.current = false;
    };

    // UPDATED: Automatically set end handle to 30:00 if video is longer
    const handleLoadedMetadata = async () => {
        if (videoRef.current) {
            const duration = videoRef.current.duration;
            setVideoDuration(duration);

            // Calculate 30:00 limit as a percentage
            const maxLimitPercent = (MAX_TRIM_SECONDS / duration) * 100;
            const initialEndPercent = Math.min(100, maxLimitPercent);

            setTrimStart(0);
            setTrimEnd(initialEndPercent);
            trimStartRef.current = 0;
            trimEndRef.current = initialEndPercent;

            await generateThumbnails(videoRef.current, duration);
            if (previewVideoRef.current) {
                previewVideoRef.current.currentTime = 0;
                setCurrentTime(0);
                setIsVideoReady(true);
            }
        }
    };

    const handleTimeUpdate = () => {
        if (!previewVideoRef.current || !videoDurationRef.current || !isVideoReadyRef.current) return;
        if (isSeekingRef.current) return;

        const time = previewVideoRef.current.currentTime;
        const startTime = (trimStartRef.current / 100) * videoDurationRef.current;
        const endTime = (trimEndRef.current / 100) * videoDurationRef.current;

        if (time >= endTime - 0.05) {
            previewVideoRef.current.pause();
            previewVideoRef.current.currentTime = startTime;
            setCurrentTime(startTime);
            if (isLoopingRef.current && isPlayingRef.current) {
                setTimeout(() => safePlay(previewVideoRef.current), 50);
            }
            return;
        }
        setCurrentTime(time);
    };

    const handleSeeking = () => {
        if (!previewVideoRef.current || !videoDurationRef.current || !isVideoReadyRef.current) return;
        if (isSeekingRef.current) return;

        const now = Date.now();
        if (now - lastSeekTimeRef.current < 16) return;

        const startTime = (trimStartRef.current / 100) * videoDurationRef.current;
        const endTime = (trimEndRef.current / 100) * videoDurationRef.current;
        const time = previewVideoRef.current.currentTime;

        if (time < startTime || time > endTime) {
            isSeekingRef.current = true;
            lastSeekTimeRef.current = now;
            previewVideoRef.current.currentTime = startTime;
            setCurrentTime(startTime);
            setTimeout(() => { isSeekingRef.current = false; }, 50);
        } else {
            setCurrentTime(time);
        }
    };

    const handlePlay = () => {
        if (!previewVideoRef.current || !isVideoReadyRef.current) return;
        const video = previewVideoRef.current;
        const startTime = (trimStartRef.current / 100) * videoDurationRef.current;
        const endTime = (trimEndRef.current / 100) * videoDurationRef.current;

        if (video.currentTime < startTime || video.currentTime >= endTime) {
            video.currentTime = startTime;
            setCurrentTime(startTime);
            const onSeeked = () => {
                video.removeEventListener('seeked', onSeeked);
                safePlay(video);
            };
            video.addEventListener('seeked', onSeeked);
        } else {
            safePlay(video);
        }
    };

    const handlePause = () => {
        if (previewVideoRef.current) safePause(previewVideoRef.current);
    };

    // Add this helper near the top of the hook
    const getClientX = (e) => {
        if (e.touches && e.touches.length > 0) return e.touches[0].clientX;
        if (e.changedTouches && e.changedTouches.length > 0) return e.changedTouches[0].clientX;
        return e.clientX;
    };

    // UPDATED: Added constraint logic to prevent dragging beyond 30:00 gap
    const handleTrimDrag = (e, handle) => {
        if (!timelineRef.current || !videoDurationRef.current) return;
        const rect = timelineRef.current.getBoundingClientRect();
        const newPercent = Math.max(0, Math.min(100, ((getClientX(e) - rect.left) / rect.width) * 100));

        const maxDiffPercent = (MAX_TRIM_SECONDS / videoDurationRef.current) * 100;

        if (handle === 'start') {
            // Cannot be further than 30:00 away from End
            const minAllowedStart = Math.max(0, trimEndRef.current - maxDiffPercent);
            const clampedStart = Math.max(minAllowedStart, Math.min(newPercent, trimEndRef.current - MIN_TRIM_PERCENT));

            trimStartRef.current = clampedStart;
            setTrimStart(clampedStart);
            if (previewVideoRef.current) {
                const newTime = (clampedStart / 100) * videoDurationRef.current;
                previewVideoRef.current.currentTime = newTime;
                setCurrentTime(newTime);
            }
        } else if (handle === 'end') {
            // Cannot be further than 30:00 away from Start
            const maxAllowedEnd = Math.min(100, trimStartRef.current + maxDiffPercent);
            const clampedEnd = Math.min(maxAllowedEnd, Math.max(newPercent, trimStartRef.current + MIN_TRIM_PERCENT));

            trimEndRef.current = clampedEnd;
            setTrimEnd(clampedEnd);
        }
    };

    const handleSelectedAreaDrag = (e) => {
        if (!timelineRef.current || !videoDurationRef.current) return;
        const rect = timelineRef.current.getBoundingClientRect();
        const mousePercent = ((getClientX(e) - rect.left) / rect.width) * 100;
        const selectedDuration = trimEndRef.current - trimStartRef.current;
        let newStart = Math.max(0, mousePercent - selectedDuration / 2);
        let newEnd = newStart + selectedDuration;

        if (newEnd > 100) {
            newEnd = 100;
            newStart = 100 - selectedDuration;
        }

        trimStartRef.current = newStart;
        trimEndRef.current = newEnd;
        setTrimStart(newStart);
        setTrimEnd(newEnd);
        if (previewVideoRef.current) {
            const newTime = (newStart / 100) * videoDurationRef.current;
            previewVideoRef.current.currentTime = newTime;
            setCurrentTime(newTime);
        }
    };

    const handleMouseMove = (e) => {
        if (!isDraggingRef.current) return;
        wasDraggingRef.current = true;
        if (activeHandleRef.current === 'selected-area') handleSelectedAreaDrag(e);
        else if (activeHandleRef.current === 'start' || activeHandleRef.current === 'end') handleTrimDrag(e, activeHandleRef.current);
    };

    const handleMouseUp = () => {
        setIsDragging(false);
        setActiveHandle(null);
        isDraggingRef.current = false;
    };

    const startDrag = (handle, e) => {
        e.stopPropagation();
        e.preventDefault();
        setIsDragging(true);
        setActiveHandle(handle);
        isDraggingRef.current = true;
        activeHandleRef.current = handle;
        wasDraggingRef.current = false;
    };

    const handleTimelineClick = (e) => {
        if (wasDraggingRef.current) { wasDraggingRef.current = false; return; }
        if (!timelineRef.current || !videoDurationRef.current || !isVideoReadyRef.current) return;

        const rect = timelineRef.current.getBoundingClientRect();
        const percent = ((getClientX(e) - rect.left) / rect.width) * 100;

        if (percent >= trimStartRef.current && percent <= trimEndRef.current && previewVideoRef.current) {
            const newTime = (percent / 100) * videoDurationRef.current;
            previewVideoRef.current.currentTime = newTime;
            setCurrentTime(newTime);
            safePlay(previewVideoRef.current);
        }
    };

    const resetVideo = () => {
        setTrimStart(0);
        setTrimEnd(100);
        trimStartRef.current = 0;
        trimEndRef.current = 100;
        setThumbnails([]);
        setIsVideoReady(false);
        setCurrentTime(0);
        setIsPlaying(false);
        if (previewVideoRef.current) safePause(previewVideoRef.current);
    };

    const setTrimRange = (startSeconds, endSeconds) => {
        if (!videoDurationRef.current) return;
        // Ensure manual range doesn't exceed limit
        const actualEnd = Math.min(endSeconds, startSeconds + MAX_TRIM_SECONDS);

        const startPercent = (startSeconds / videoDurationRef.current) * 100;
        const endPercent = (actualEnd / videoDurationRef.current) * 100;

        setTrimStart(startPercent);
        setTrimEnd(endPercent);
        trimStartRef.current = startPercent;
        trimEndRef.current = endPercent;

        if (previewVideoRef.current) {
            previewVideoRef.current.currentTime = startSeconds;
            setCurrentTime(startSeconds);
        }
    };

    const formatTime = (seconds) => {
        if (!seconds || isNaN(seconds)) return "0:00";
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    const formatTimeFromPercent = (percent) => {
        if (!videoDurationRef.current) return "0:00";
        return formatTime((percent / 100) * videoDurationRef.current);
    };

    useEffect(() => {
        const onMove = (e) => { e.preventDefault(); handleMouseMove(e); };
        const onUp = () => handleMouseUp();

        if (isDragging) {
            window.addEventListener('mousemove', onMove);
            window.addEventListener('mouseup', onUp);
            window.addEventListener('touchmove', onMove, { passive: false }); // passive:false allows preventDefault
            window.addEventListener('touchend', onUp);
        }
        return () => {
            window.removeEventListener('mousemove', onMove);
            window.removeEventListener('mouseup', onUp);
            window.removeEventListener('touchmove', onMove);
            window.removeEventListener('touchend', onUp);
        };
    }, [isDragging]);

    const getTrimInfo = () => ({
        trimStart,
        trimEnd,
        duration: ((trimEnd - trimStart) / 100) * videoDurationRef.current,
        startSeconds: (trimStartRef.current / 100) * videoDurationRef.current,
        endSeconds: (trimEndRef.current / 100) * videoDurationRef.current,
    });

    return {
        videoRef, previewVideoRef, timelineRef,
        trimStart, trimEnd, videoDuration, thumbnails,
        currentTime, isLooping, setIsLooping,
        isVideoReady, isPlaying,
        handleLoadedMetadata, handleTimeUpdate,
        handlePlay, handlePause, handleSeeking,
        handleTimelineClick, startDrag,
        formatTime, formatTimeFromPercent, getTrimInfo, resetVideo, setTrimRange
    };
}