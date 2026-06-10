import { useState, useEffect, useContext, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { showError, showSuccess } from "../services/toastService";
import { START_TRANSLATION } from "../api/ApiUrl";
import apiClient from "../api/apiClient";
import { TranslationContext } from "../contexts/TranslationContext";

function Translation() {
    const navigate = useNavigate();
    const audioRef = useRef(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const { translationData, resetTranslationData } = useContext(TranslationContext);
    const hasCalledApi = useRef(false);
    const storedResult = (() => {
        try {
            const data = localStorage.getItem("translationResult");
            return data ? JSON.parse(data) : null;
        } catch {
            localStorage.removeItem("translationResult");
            return null;
        }
    })();
    const [result, setResult] = useState(() => storedResult);
    const [stage, setStage] = useState(() => storedResult ? "completed" : "translating");
    const [progress, setProgress] = useState(() => storedResult ? 100 : 0);
    const totalLanguages =
        translationData?.to_lang_others?.length ||
        (result ? 1 : 0);

    useEffect(() => {
        if (result) return;
        if (hasCalledApi.current) return;
        if (!translationData?.media_name && !result) {
            showError("Missing translation data");
            return;
        }
        hasCalledApi.current = true;
        const startTranslation = async () => {
            try {
                const res = await apiClient.post(START_TRANSLATION, translationData);
                if (res?.data?.code === 200) {
                    const resData = res.data.data;
                    setResult(resData);
                    localStorage.setItem("translationResult", JSON.stringify(resData));
                    resetTranslationData();
                    showSuccess(res.data.message);
                    setProgress(100);
                    setStage("completed");
                } else {
                    showError(res?.data?.message || "Something went wrong");
                    setStage("failed");
                }
            } catch (err) {
                console.error(err);
                showError(err.message || "Translation failed");
                setStage("failed");
            }
        };
        startTranslation();
    }, [result, translationData]);

    useEffect(() => {
        if (stage !== "translating") return;
        const interval = setInterval(() => {
            setProgress((prev) => {
                if (prev >= 95) return prev;
                return prev + Math.random() * 10;
            });
        }, 300);
        return () => clearInterval(interval);
    }, [stage]);

    const togglePlay = () => {
        if (!audioRef.current) return;

        if (isPlaying) {
            audioRef.current.pause();
        } else {
            audioRef.current.play();
        }

        setIsPlaying(!isPlaying);
    };

    return (
        <div className="common_bg">
            <div className="main_common_sec">
                <div className="translating_sec">
                    <div className="cstm_container">

                        {/* <h2 className="common_title_bk">
                            <Link
                                to="/dashboard"
                                onClick={(e) => {
                                    e.preventDefault();
                                    localStorage.removeItem("translationResult");
                                    resetTranslationData();
                                    navigate("/dashboard");
                                }}
                            >
                                <i className="bi bi-chevron-left"></i>
                            </Link>
                            {stage === "completed" ? "Translation Complete" : "Translating"}
                        </h2> */}

                        <h2 className="common_title_bk">
                            {stage !== "translating" && (
                                <Link
                                    to="/dashboard"
                                    onClick={(e) => {
                                        e.preventDefault();
                                        localStorage.removeItem("translationResult");
                                        resetTranslationData();
                                        navigate("/dashboard");
                                    }}
                                >
                                    <i className="bi bi-chevron-left"></i>
                                </Link>
                            )}

                            {stage === "completed"
                                ? "Translation Complete"
                                : stage === "failed"
                                    ? "Translation Failed"
                                    : "Translating"}
                        </h2>

                        <div className="drop_box">

                            {/* 🔹 TRANSLATING */}
                            {stage === "translating" && (
                                <>
                                    <div className="icon">
                                        <i className="bi bi-cloud-arrow-up"></i>
                                    </div>

                                    <h3>Translating in Progress...</h3>

                                    <p>
                                        Translating to <b>{totalLanguages}</b> languages
                                    </p>

                                    <div className="progress-container">
                                        <div
                                            className="rang"
                                            style={{ width: `${progress}%` }}
                                        />
                                    </div>

                                    <p className="progress-text">
                                        {Math.floor(progress)}% Complete
                                    </p>
                                </>
                            )}

                            {/* 🔹 COMPLETED */}
                            {stage === "completed" && result && (
                                <div className="translate_com">
                                    <div className="box">

                                        <h3>
                                            Your media has been successfully translated 🎉
                                        </h3>

                                        {/* ✅ MEDIA PREVIEW */}
                                        {result.media_url && (
                                            <div className="">

                                                {/* ✅ IMAGE */}
                                                {result.media_type === "image" && (
                                                    <img src={result.media_url} alt="preview" />
                                                )}

                                                {/* ✅ VIDEO */}
                                                {result.media_type === "video" && (

                                                    <div className="img">

                                                        {/* 🎬 VIDEO */}
                                                        <video
                                                            src={result.media_url}
                                                            controls
                                                            poster={result.thumbnail}
                                                            className="video_player"
                                                        />

                                                        {/* ⏱ DURATION OVERLAY */}
                                                        {result.video_duration && (
                                                            <span className="video_duration_badge">
                                                                {result.video_duration}
                                                            </span>
                                                        )}

                                                    </div>

                                                )}

                                                {/* ✅ 🎵 MUSIC */}
                                                {result.media_type === "music" && (
                                                    <div className="music_wrapper">

                                                        {result.media_url && (
                                                            <div className="img">
                                                                <img
                                                                    src={result.media_url}
                                                                    alt="music cover"
                                                                    className="music_cover_full"
                                                                />

                                                                {result.video_duration && (
                                                                    <span className="music_duration_badge">
                                                                        {result.video_duration}
                                                                    </span>
                                                                )}
                                                            </div>
                                                        )}

                                                        {/* ▶ AUDIO PLAYER */}
                                                        {result.music && (
                                                            <>
                                                                {/*<audio controls className="audio_player_full">
                                                                <source src={result.music} type="audio/mpeg" />
                                                            </audio>*/}

                                                                <audio
                                                                    ref={audioRef}
                                                                    onEnded={() => setIsPlaying(false)}
                                                                >
                                                                    <source src={result.music} type="audio/mpeg" />
                                                                    Your browser does not support the audio tag.
                                                                </audio>

                                                                <div className="play_icon" onClick={togglePlay}>
                                                                    <i className={`bi ${isPlaying ? "bi-pause-circle" : "bi-play-circle"}`}></i>
                                                                </div>
                                                            </>


                                                        )}

                                                    </div>
                                                )}

                                            </div>
                                        )}

                                        {/* ✅ LANGUAGE + DESCRIPTION */}
                                        <div className="language">
                                            <h4>
                                                {result.translation?.language?.language_name}
                                            </h4>

                                            {result.translation?.description && (
                                                <p>{result.translation.description}</p>
                                            )}

                                            {result.translation?.track_title && (
                                                <h4>Track: {result.translation.track_title}</h4>
                                            )}

                                            {result.translation?.artist_name && (
                                                <h4>Artist: {result.translation.artist_name}</h4>
                                            )}

                                            {/* ✅ MUSIC LINKS */}
                                            <div className="sporty">

                                                {result.spotify_url && (
                                                    <a href={result.spotify_url} target="_blank" rel="noopener noreferrer">
                                                        <img src={`${process.env.PUBLIC_URL}/assets/images/y-5.png`} alt="Spotify" />
                                                        Spotify
                                                    </a>
                                                )}

                                                {result.apple_music_url && (
                                                    <a href={result.apple_music_url} target="_blank" rel="noopener noreferrer">
                                                        <img src={`${process.env.PUBLIC_URL}/assets/images/y-1.svg`} alt="Apple Music" />
                                                        Apple Music
                                                    </a>
                                                )}

                                                {result.youtube_music_url && (
                                                    <a href={result.youtube_music_url} target="_blank" rel="noopener noreferrer">
                                                        <img src={`${process.env.PUBLIC_URL}/assets/images/y-3.svg`} alt="YouTube Music" />
                                                        YouTube Music
                                                    </a>
                                                )}

                                                {result.amazon_music_url && (
                                                    <a href={result.amazon_music_url} target="_blank" rel="noopener noreferrer">
                                                        <img src={`${process.env.PUBLIC_URL}/assets/images/y-2.svg`} alt="Amazon Music" />
                                                        Amazon Music
                                                    </a>
                                                )}

                                                {result.sound_cloud_url && (
                                                    <a href={result.sound_cloud_url} target="_blank" rel="noopener noreferrer">
                                                        <img src={`${process.env.PUBLIC_URL}/assets/images/y-4.png`} alt="SoundCloud" />
                                                        SoundCloud
                                                    </a>
                                                )}

                                                {result.external_url && (
                                                    <a href={result.external_url} target="_blank" rel="noopener noreferrer">
                                                        <img src={`${process.env.PUBLIC_URL}/assets/images/y-6.png`} alt="External" />
                                                        Visit
                                                    </a>
                                                )}

                                            </div>

                                        </div>

                                        {/* ✅ SHARE BUTTON */}
                                        {result.public_url && (
                                            <button
                                                className="btn"
                                                onClick={async () => {
                                                    try {
                                                        if (navigator.share) {
                                                            await navigator.share({
                                                                title: 'Media Details',
                                                                url: result.public_url
                                                            });
                                                        } else {
                                                            await navigator.clipboard.writeText(result.public_url);
                                                            showError("Link copied to clipboard!");
                                                        }
                                                    } catch (err) {
                                                        console.error("Share failed:", err);
                                                    }
                                                }}
                                            >
                                                Share
                                            </button>
                                        )}

                                    </div>
                                </div>
                            )}

                            {/* 🔴 FAILED */}
                            {stage === "failed" && (
                                <p>Something went wrong. Please try again.</p>
                            )}

                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Translation;