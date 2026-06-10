import { Link, useParams, useNavigate } from "react-router-dom";
import { useState, useEffect, useRef } from "react";
import apiClient from "../api/apiClient";
import { showError } from "../services/toastService";
import { MEDIA_DETAILS } from "../api/ApiUrl";

function SingleDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const audioRef = useRef(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [mediaData, setMediaData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [selectedTranslation, setSelectedTranslation] = useState(null);

    useEffect(() => {
        fetchMediaDetails();
    }, [id]);

    const fetchMediaDetails = async () => {
        setLoading(true);
        try {
            const response = await apiClient.get(`${MEDIA_DETAILS}?media_id=${id}`);
            if (response.data.code === 200) {
                setMediaData(response.data.data);
                setSelectedTranslation(response.data.data.original);
            } else {
                showError("Failed to load media details");
            }
        } catch (error) {
            console.error("Error fetching media details:", error);
            showError(error.message || "Failed to load media details");
        } finally {
            setLoading(false);
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return "N/A";
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    const handleLanguageSelect = (translation) => {
        setSelectedTranslation(translation);
    };

    const togglePlay = () => {
        if (!audioRef.current) return;
        if (isPlaying) {
            audioRef.current.pause();
        } else {
            audioRef.current.play();
        }
        setIsPlaying(!isPlaying);
    };

    const renderMusicPlatforms = () => {
        if (!mediaData) return null;

        const platforms = [
            {
                name: "Spotify",
                url: mediaData.spotify_url,
                icon: `${process.env.PUBLIC_URL}/assets/images/y-5.png`
            },
            {
                name: "Apple Music",
                url: mediaData.apple_music_url,
                icon: `${process.env.PUBLIC_URL}/assets/images/y-1.svg`
            },
            {
                name: "Amazon Music",
                url: mediaData.amazon_music_url,
                icon: `${process.env.PUBLIC_URL}/assets/images/y-2.svg`
            },
            {
                name: "YouTube Music",
                url: mediaData.youtube_music_url,
                icon: `${process.env.PUBLIC_URL}/assets/images/y-3.svg`
            },
            {
                name: "SoundCloud",
                url: mediaData.sound_cloud_url,
                icon: `${process.env.PUBLIC_URL}/assets/images/y-4.png`
            },
            {
                name: "Bandcamp / External",
                url: mediaData.external_url,
                icon: `${process.env.PUBLIC_URL}/assets/images/y-6.png`
            },
        ];

        const activePlatforms = platforms.filter(p => p.url);

        if (activePlatforms.length === 0) return null;

        return (
            <div className="music_platforms_row mb-4">
                <h5 className="mb-3">Listen on Platforms:</h5>
                <div className="single_det_icon">
                    {activePlatforms.map((platform) => (
                        <a
                            key={platform.name}
                            href={platform.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="music_platform_icon"
                            title={`Open on ${platform.name}`}
                        >
                            <img
                                src={platform.icon}
                                alt={platform.name}
                            />
                        </a>
                    ))}
                </div>
            </div>
        );
    };

    if (loading) {
        return <div className="common_bg"> <div className="main_common_sec"> <div className="single_detail_sec"> <div className="cstm_container"> <div className="loader">Loading...</div> </div> </div> </div> </div>;
    }

    if (!mediaData) {
        return <div className="common_bg"> <div className="main_common_sec"> <div className="single_detail_sec"> <div className="cstm_container"> <div className="error">Media not found</div> </div> </div> </div> </div>;
    }

    return (
        <>
            <div className="common_bg">
                <div className="main_common_sec">
                    <div className="single_detail_sec">
                        <div className="cstm_container">

                            <h2>
                                <Link to="#" onClick={(e) => { e.preventDefault(); navigate(-1); }}>
                                    <i className="bi bi-chevron-left"></i>
                                </Link>
                                Single Detail
                            </h2>

                            <div className="box">

                                {/* Media Display */}
                                <div className="img">
                                    {mediaData.media_type === "video" ? (
                                        <video controls poster={mediaData.thumbnail} className="media-player">
                                            <source src={mediaData.media_url} type="video/mp4" />
                                        </video>
                                    ) : mediaData.media_type === "music" ? (
                                        <>
                                            <img src={mediaData.thumbnail || mediaData.media_url} alt="media" />
                                            <audio ref={audioRef} onEnded={() => setIsPlaying(false)}>
                                                <source src={mediaData.music} type="audio/mpeg" />
                                            </audio>
                                            <div className="play_icon" onClick={togglePlay}>
                                                <i className={`bi ${isPlaying ? "bi-pause-circle" : "bi-play-circle"}`}></i>
                                            </div>
                                        </>
                                    ) : (
                                        <img src={mediaData.thumbnail || mediaData.media_url} alt="media" />
                                    )}
                                </div>

                                {/* Date & Share */}
                                <div className="date">
                                    <h4>
                                        <i className="bi bi-calendar-check"></i>
                                        {formatDate(mediaData.created_at)}
                                    </h4>
                                    {mediaData.media_type === "video" && mediaData.video_duration && (
                                        <h3>
                                            <i className="bi bi-clock"></i> Duration: {mediaData.video_duration}
                                        </h3>
                                    )}
                                    <span className="share" onClick={() => {
                                        if (navigator.share) {
                                            navigator.share({ title: 'Media Details', url: mediaData.public_url });
                                        } else {
                                            navigator.clipboard.writeText(mediaData.public_url);
                                            showError("Link copied to clipboard!");
                                        }
                                    }}>
                                        <i className="bi bi-share"></i>
                                    </span>
                                </div>

                                {/* ==================== Music Platforms Icons Row ==================== */}
                                {renderMusicPlatforms()}

                                {/* Languages Section */}
                                <h3>Languages:</h3>
                                <ul className="language-list">
                                    {mediaData.translations?.map((translation, index) => (
                                        <li
                                            key={index}
                                            className={selectedTranslation?.language?.language_code === translation.language.language_code ? 'active' : ''}
                                            onClick={() => handleLanguageSelect(translation)}
                                        >
                                            {translation.language.language_name}:
                                            <span>{translation.description}</span>
                                        </li>
                                    ))}
                                </ul>

                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}

export default SingleDetail;