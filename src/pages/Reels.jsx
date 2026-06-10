import { useState, useEffect, useLayoutEffect, useRef, useCallback, useMemo, memo } from "react";
import { Link, useNavigate } from "react-router-dom";
import apiClient from "../api/apiClient";
import { FEED_LISTING, SOCIAL_MEDIA_LIKE, SOCIAL_MEDIA_SHARE, CREATE_DESCRIPTION_UNLOCK_SESSION } from "../api/ApiUrl";
import { showError, showSuccess } from "../services/toastService";
import ConfirmModal from "../components/ConfirmModal";

const PAGE_LIMIT = 20;
const DESC_CHAR_LIMIT = 1000;
const DESC_PREVIEW_CHARS = 80;
const STORAGE_KEY = "reels_state_v4";
const MUTE_STORAGE_KEY = "reels_muted";
const PREFETCH_AHEAD = 5;
const RENDER_WINDOW = 2;
const SAVE_DEBOUNCE_MS = 250;
const FETCH_COOLDOWN_MS = 400;
const WHEEL_LOCK_MS = 420;
const TOUCH_LOCK_MS = 380;

const MUSIC_PLATFORMS = [
    { key: "spotify_url", icon: "spotify.svg", label: "Spotify" },
    { key: "youtube_music_url", icon: "youtube.svg", label: "YouTube Music" },
    { key: "amazon_music_url", icon: "amazon.svg", label: "Amazon Music" },
    { key: "apple_music_url", icon: "y-1.svg", label: "Apple Music" },
    { key: "sound_cloud_url", icon: "y-4.png", label: "SoundCloud" },
    { key: "external_url", icon: "y-6.png", label: "External" },
];

const getInitial = (name) => (name ? name.charAt(0).toUpperCase() : "?");

const formatCount = (n) => {
    const v = Number(n) || 0;
    return v >= 1000 ? `${(v / 1000).toFixed(1)}k` : v;
};

const readStoredState = () => {
    try {
        const raw = sessionStorage.getItem(STORAGE_KEY);
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        if (!parsed || !Array.isArray(parsed.feeds) || parsed.feeds.length === 0) return null;
        return parsed;
    } catch {
        return null;
    }
};

const readMuted = () => {
    try {
        return sessionStorage.getItem(MUTE_STORAGE_KEY) !== "0";
    } catch {
        return true;
    }
};

const SlideContent = memo(function SlideContent({
    item,
    index,
    isActive,
    muted,
    descStage,
    isPlaying,
    onDescClick,
    onDescCollapse,
    onTogglePlay,
    onToggleMute,
    onBack,
    onToggleLike,
    registerVideoRef,
    registerAudioRef,
    onShare,
}) {
    const links = useMemo(() => {
        const available = MUSIC_PLATFORMS.filter(
            (p) => item[p.key] && item[p.key] !== "APPS_FLYER"
        );
        const ext = item.external_links || [];
        return { available, ext };
    }, [item]);

    const descLen = item.description?.length || 0;
    const descIsLong = descLen > DESC_CHAR_LIMIT;
    const descCollapsed = descStage === 0;
    const descText =
        descStage === 1 && descIsLong
            ? item.description.slice(0, DESC_CHAR_LIMIT) + "…"
            : item.description;
    // "See More" advances (stage 0 → 1, or 1 → full/paywall when long);
    // "See Less" collapses back to the 2-line preview and shows on every expanded stage.
    const showSeeMore =
        (descStage === 0 && descLen > DESC_PREVIEW_CHARS) ||
        (descStage === 1 && descIsLong);
    const showSeeLess = descStage >= 1;

    const playPauseBtnStyle = {
        position: "absolute",
        top: "50%",
        left: "50%",
        transform: "translate(-50%, -50%)",
        background: "rgba(0,0,0,0.55)",
        border: "none",
        borderRadius: "50%",
        width: 74,
        height: 74,
        color: "#fff",
        fontSize: 34,
        zIndex: 4,
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        opacity: isPlaying ? 0 : 1,
        transition: "opacity 180ms ease",
        pointerEvents: isPlaying ? "none" : "auto",
        backdropFilter: "blur(6px)",
    };

    const mediaWrap = { position: "absolute", inset: 0, zIndex: 0 };

    const renderMedia = () => {
        if (item.media_type === "video") {
            return (
                <div style={mediaWrap}>
                    <video
                        ref={(el) => registerVideoRef(index, el)}
                        src={item.media_url}
                        loop
                        playsInline
                        muted={muted}
                        preload={isActive ? "auto" : "metadata"}
                        poster={item.thumbnail || undefined}
                        onClick={() => onTogglePlay(index, "video")}
                        style={{
                            width: "100%",
                            height: "100%",
                            objectFit: "cover",
                            backgroundColor: "#000",
                            display: "block",
                        }}
                    />
                    <button
                        type="button"
                        aria-label={isPlaying ? "Pause" : "Play"}
                        onClick={() => onTogglePlay(index, "video")}
                        style={playPauseBtnStyle}
                    >
                        <i className={`bi bi-${isPlaying ? "pause-fill" : "play-fill"}`}></i>
                    </button>
                </div>
            );
        }

        if (item.media_type === "music") {
            return (
                <div style={mediaWrap}>
                    <div
                        style={{
                            position: "absolute",
                            inset: 0,
                            backgroundImage: `url(${item.media_url})`,
                            backgroundSize: "cover",
                            backgroundPosition: "center",
                            backgroundColor: "#000",
                        }}
                    />
                    <audio
                        ref={(el) => registerAudioRef(index, el)}
                        src={item.music}
                        loop
                        muted={muted}
                        preload={isActive ? "auto" : "metadata"}
                    />
                    <button
                        type="button"
                        aria-label={isPlaying ? "Pause" : "Play"}
                        onClick={() => onTogglePlay(index, "audio")}
                        style={{ ...playPauseBtnStyle, opacity: 1, pointerEvents: "auto" }}
                    >
                        <i className={`bi bi-${isPlaying ? "pause-fill" : "play-fill"}`}></i>
                    </button>
                </div>
            );
        }

        return (
            <div
                style={{
                    ...mediaWrap,
                    backgroundImage: `url(${item.media_url})`,
                    backgroundSize: "cover",
                    backgroundPosition: "center",
                    backgroundColor: "#000",
                }}
            />
        );
    };

    return (
        <>
            {renderMedia()}

            <div
                style={{
                    position: "absolute",
                    inset: 0,
                    background:
                        "linear-gradient(to top, rgba(0,0,0,0.7) 0%, transparent 50%)",
                    zIndex: 1,
                    pointerEvents: "none",
                }}
            />

            <div
                className="flex_box"
                style={{
                    position: "relative",
                    zIndex: 2,
                    padding: "20px 16px",
                    boxSizing: "border-box",
                    height: "100%",
                }}
            >
                <div className="language">
                    <Link
                        to="#"
                        className="icon"
                        onClick={(e) => {
                            e.preventDefault();
                            onBack();
                        }}
                    >
                        <i className="bi bi-chevron-left"></i>
                    </Link>

                    <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                        {(item.media_type === "video" || item.media_type === "music") && (
                            <button
                                type="button"
                                aria-label={muted ? "Unmute" : "Mute"}
                                onClick={onToggleMute}
                                style={{
                                    height: 45,
                                    width: 45,
                                    border: "1px solid #FFFFFF14",
                                    background: "#FFFFFF08",
                                    borderRadius: 100,
                                    display: "flex",
                                    justifyContent: "center",
                                    alignItems: "center",
                                    color: "#fff",
                                    backdropFilter: "blur(24px)",
                                    cursor: "pointer",
                                    padding: 0,
                                }}
                            >
                                <i
                                    className={`bi bi-${muted ? "volume-mute-fill" : "volume-up-fill"}`}
                                    style={{ fontSize: 18 }}
                                ></i>
                            </button>
                        )}
                        <Link to={`/all-languages/${item.media_id}`} className="btn">
                            View All Languages
                        </Link>
                    </div>
                </div>

                <div className="bottom">
                    <div className="left">
                        <div className="links">
                            {(links.available.length > 0 || links.ext.length > 0) && (
                                <ul>
                                    {links.available.map((p) => (
                                        <li key={p.key}>
                                            <a
                                                href={item[p.key]}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                            >
                                                <img
                                                    src={`${process.env.PUBLIC_URL}/assets/images/${p.icon}`}
                                                    alt={p.label}
                                                />
                                                {item[p.key]}
                                            </a>
                                        </li>
                                    ))}
                                    {links.ext.map((link) => (
                                        <li key={link.id}>
                                            <a
                                                href={
                                                    link.url.startsWith("http")
                                                        ? link.url
                                                        : `https://${link.url}`
                                                }
                                                target="_blank"
                                                rel="noopener noreferrer"
                                            >
                                                {link.label}
                                            </a>
                                        </li>
                                    ))}
                                </ul>
                            )}

                            <div className="profile">
                                <h3>
                                    {item.user?.profile_image ? (
                                        <img
                                            src={item.user.profile_image}
                                            alt="profile"
                                            onError={(e) => {
                                                e.target.style.display = "none";
                                                if (e.target.nextSibling) {
                                                    e.target.nextSibling.style.display = "flex";
                                                }
                                            }}
                                        />
                                    ) : null}
                                    <span
                                        style={{
                                            display: item.user?.profile_image ? "none" : "flex",
                                            width: 36,
                                            height: 36,
                                            borderRadius: "50%",
                                            background:
                                                "linear-gradient(135deg, #667eea, #764ba2)",
                                            alignItems: "center",
                                            justifyContent: "center",
                                            color: "#fff",
                                            fontWeight: 700,
                                            fontSize: 16,
                                            flexShrink: 0,
                                            marginRight: 8,
                                        }}
                                    >
                                        {getInitial(item.user?.full_name)}
                                    </span>
                                    {item.user?.full_name}
                                </h3>

                                {item.description && (
                                    <>
                                        <p
                                            className={descCollapsed ? "desc-clamp" : undefined}
                                            style={descCollapsed ? undefined : { whiteSpace: "pre-wrap" }}
                                        >
                                            {descText}
                                        </p>
                                        {(showSeeMore || showSeeLess) && (
                                            <div style={{ display: "flex", gap: 16, marginTop: 2 }}>
                                                {showSeeMore && (
                                                    <span
                                                        onClick={() => onDescClick(item)}
                                                        style={{
                                                            cursor: "pointer",
                                                            fontWeight: 600,
                                                            color: "#0052FF",
                                                        }}
                                                    >
                                                        See More
                                                    </span>
                                                )}
                                                {showSeeLess && (
                                                    <span
                                                        onClick={() => onDescCollapse(item)}
                                                        style={{
                                                            cursor: "pointer",
                                                            fontWeight: 600,
                                                            color: "#0052FF",
                                                        }}
                                                    >
                                                        See Less
                                                    </span>
                                                )}
                                            </div>
                                        )}
                                    </>
                                )}

                                {(item.track_title || item.artist_name) && (
                                    <p style={{ fontSize: 12, opacity: 0.8, marginTop: 4 }}>
                                        {item.track_title && `🎵 ${item.track_title}`}
                                        {item.track_title && item.artist_name && " — "}
                                        {item.artist_name && item.artist_name}
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="right">
                        <ul className="list">
                            <li>
                                <button
                                    type="button"
                                    onClick={() => onToggleLike(item.media_id, item.liked_by_me, item.total_likes)}
                                    style={{
                                        background: "none",
                                        border: "none",
                                        padding: 0,
                                        cursor: "pointer",
                                        display: "flex",
                                        flexDirection: "column",
                                        alignItems: "center",
                                        gap: 4,
                                        color: "#fff",
                                        minWidth: 40,
                                        minHeight: 56,
                                        justifyContent: "center",
                                    }}
                                >
                                    <span
                                        style={{
                                            display: "inline-flex",
                                            alignItems: "center",
                                            justifyContent: "center",
                                            width: 32,
                                            height: 32,
                                            transform: item.liked_by_me ? "scale(1.25)" : "scale(1)",
                                            transition: "transform 200ms cubic-bezier(0.34, 1.56, 0.64, 1)",
                                        }}
                                    >
                                        <img
                                            src={`${process.env.PUBLIC_URL}/assets/images/${item.liked_by_me ? "liked-heart.svg" : "R-1.svg"
                                                }`}
                                            alt="likes"
                                            style={{
                                                width: 28,
                                                height: 28,
                                                display: "block",
                                                transition: "opacity 150ms ease",
                                            }}
                                        />
                                    </span>
                                    <span
                                        style={{
                                            fontSize: 12,
                                            lineHeight: 1,
                                            minWidth: 24,
                                            textAlign: "center",
                                            display: "inline-block",
                                        }}
                                    >
                                        {formatCount(item.total_likes)}
                                    </span>
                                </button>
                            </li>

                            <li>
                                <Link to={`/comments/${item.media_id}`} className="btn">
                                    <img
                                        src={`${process.env.PUBLIC_URL}/assets/images/R-2.svg`}
                                        alt="comments"
                                    />
                                    {item.total_comments || 0}
                                </Link>
                            </li>

                            <li>
                                <button
                                    type="button"
                                    onClick={() => onShare(item)}
                                    style={{
                                        background: "none",
                                        border: "none",
                                        padding: 0,
                                        cursor: "pointer",
                                        display: "flex",
                                        flexDirection: "column",
                                        alignItems: "center",
                                        gap: 4,
                                        color: "#fff",
                                        minWidth: 40,
                                        minHeight: 56,
                                        justifyContent: "center",
                                    }}
                                >
                                    <span
                                        style={{
                                            display: "inline-flex",
                                            alignItems: "center",
                                            justifyContent: "center",
                                            width: 32,
                                            height: 32,
                                        }}
                                    >
                                        <img
                                            src={`${process.env.PUBLIC_URL}/assets/images/R-4.svg`}
                                            alt="shares"
                                            style={{ width: 28, height: 28, display: "block" }}
                                        />
                                    </span>
                                    <span
                                        style={{
                                            fontSize: 12,
                                            lineHeight: 1,
                                            minWidth: 24,
                                            textAlign: "center",
                                            display: "inline-block",
                                        }}
                                    >
                                        {formatCount(item.total_shares)}
                                    </span>
                                </button>
                            </li>
                        </ul>
                    </div>
                </div>
            </div>
        </>
    );
});

function Reels() {
    const navigate = useNavigate();
    const containerRef = useRef(null);
    const videoRefs = useRef({});
    const audioRefs = useRef({});

    const indexRef = useRef(0);
    const wheelLockRef = useRef(false);
    const scrollRafRef = useRef(null);
    const saveTimerRef = useRef(null);
    const isFetchingRef = useRef(false);
    const lastFetchAtRef = useRef(0);
    const cursorRef = useRef(null);
    const hasMoreRef = useRef(true);
    const restoredRef = useRef(false);
    const programmaticScrollRef = useRef(false);
    const descStagesRef = useRef({});

    const initialState = useMemo(readStoredState, []);

    const [feeds, setFeeds] = useState(() => (initialState ? initialState.feeds : []));
    const [cursor, setCursor] = useState(() => (initialState ? initialState.cursor : null));
    const [hasMore, setHasMore] = useState(() =>
        initialState ? initialState.hasMore : true
    );
    const [loading, setLoading] = useState(() => !initialState);
    const [loadingMore, setLoadingMore] = useState(false);
    const [activeIndex, setActiveIndex] = useState(() =>
        initialState ? initialState.activeIndex || 0 : 0
    );
    const [playingStates, setPlayingStates] = useState({});
    const [descStages, setDescStages] = useState({});
    const [paywallItem, setPaywallItem] = useState(null);
    const [unlocking, setUnlocking] = useState(false);
    const [isRestoring, setIsRestoring] = useState(() => !!initialState);
    const [muted, setMuted] = useState(readMuted);
    const [slideHeight, setSlideHeight] = useState(() =>
        typeof window !== "undefined" ? Math.max(0, window.innerHeight - 104) : 0
    );

    useEffect(() => {
        cursorRef.current = cursor;
    }, [cursor]);

    useEffect(() => {
        hasMoreRef.current = hasMore;
    }, [hasMore]);

    useEffect(() => {
        indexRef.current = activeIndex;
    }, [activeIndex]);

    useEffect(() => {
        descStagesRef.current = descStages;
    }, [descStages]);

    useLayoutEffect(() => {
        const measure = () => {
            const c = containerRef.current;
            if (!c) return;
            const h = c.clientHeight;
            if (h > 0) {
                setSlideHeight((prev) => (prev === h ? prev : h));
            }
        };
        measure();
        let raf = 0;
        const onResize = () => {
            cancelAnimationFrame(raf);
            raf = requestAnimationFrame(measure);
        };
        window.addEventListener("resize", onResize);
        window.addEventListener("orientationchange", onResize);
        return () => {
            cancelAnimationFrame(raf);
            window.removeEventListener("resize", onResize);
            window.removeEventListener("orientationchange", onResize);
        };
    }, []);

    useLayoutEffect(() => {
        const c = containerRef.current;
        if (!c || slideHeight <= 0 || feeds.length === 0) return;
        const expected = indexRef.current * slideHeight;
        if (Math.abs(c.scrollTop - expected) > 2) {
            programmaticScrollRef.current = true;
            const prev = c.style.scrollBehavior;
            c.style.scrollBehavior = "auto";
            c.scrollTop = expected;
            requestAnimationFrame(() => {
                c.style.scrollBehavior = prev || "";
                programmaticScrollRef.current = false;
            });
        }
    }, [slideHeight, feeds.length]);

    const fetchFeed = useCallback(async ({ append }) => {
        if (isFetchingRef.current) return;
        const now = Date.now();
        if (now - lastFetchAtRef.current < FETCH_COOLDOWN_MS) return;
        if (append && (!hasMoreRef.current || !cursorRef.current)) return;

        isFetchingRef.current = true;
        lastFetchAtRef.current = now;

        try {
            if (append) setLoadingMore(true);
            else setLoading(true);

            const params = { limit: PAGE_LIMIT };
            if (append && cursorRef.current) params.cursor = cursorRef.current;

            const res = await apiClient.get(FEED_LISTING, { params });
            const payload = res?.data || {};
            const data = Array.isArray(payload.data) ? payload.data : [];
            const pagination = payload.pagination || {};
            const safeBatch = data.slice(0, PAGE_LIMIT);

            setFeeds((prev) => {
                if (!append) return safeBatch;
                if (prev.length === 0) return safeBatch;
                const existing = new Set(prev.map((f) => f.media_id));
                const merged = safeBatch.filter((d) => !existing.has(d.media_id));
                return merged.length === 0 ? prev : [...prev, ...merged];
            });
            setCursor(pagination.next_cursor || null);
            setHasMore(Boolean(pagination.has_more) && Boolean(pagination.next_cursor));
        } catch (err) {
            showError(err.message);
        } finally {
            isFetchingRef.current = false;
            setLoading(false);
            setLoadingMore(false);
        }
    }, []);

    useEffect(() => {
        if (initialState) return;
        fetchFeed({ append: false });
    }, [fetchFeed, initialState]);

    useLayoutEffect(() => {
        if (!initialState || restoredRef.current) return;
        if (feeds.length === 0 || slideHeight <= 0) return;

        const c = containerRef.current;
        if (!c) return;

        const target = Math.min(initialState.activeIndex || 0, feeds.length - 1);
        programmaticScrollRef.current = true;
        const prev = c.style.scrollBehavior;
        c.style.scrollBehavior = "auto";
        c.scrollTop = target * slideHeight;

        requestAnimationFrame(() => {
            c.style.scrollBehavior = prev || "";
            indexRef.current = target;
            setActiveIndex(target);
            restoredRef.current = true;
            setIsRestoring(false);
            programmaticScrollRef.current = false;

            if (
                target >= feeds.length - PREFETCH_AHEAD &&
                hasMoreRef.current &&
                !isFetchingRef.current
            ) {
                fetchFeed({ append: true });
            }
        });
    }, [feeds.length, slideHeight, initialState, fetchFeed]);

    useEffect(() => {
        if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
        saveTimerRef.current = setTimeout(() => {
            if (feeds.length === 0) return;
            const writeState = (payload) => {
                try {
                    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
                    return true;
                } catch {
                    return false;
                }
            };
            const ok = writeState({ feeds, cursor, hasMore, activeIndex, savedAt: Date.now() });
            if (!ok) {
                const start = Math.max(0, activeIndex - 40);
                const trimmed = feeds.slice(start, activeIndex + 40);
                writeState({
                    feeds: trimmed,
                    cursor,
                    hasMore,
                    activeIndex: Math.min(activeIndex - start, trimmed.length - 1),
                    savedAt: Date.now(),
                });
            }
        }, SAVE_DEBOUNCE_MS);
        return () => {
            if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
        };
    }, [feeds, cursor, hasMore, activeIndex]);

    useEffect(() => {
        try {
            sessionStorage.setItem(MUTE_STORAGE_KEY, muted ? "1" : "0");
        } catch {
            /* ignore */
        }
    }, [muted]);

    useEffect(() => {
        const c = containerRef.current;
        if (!c || slideHeight <= 0) return;

        const onScroll = () => {
            if (scrollRafRef.current) return;
            scrollRafRef.current = requestAnimationFrame(() => {
                scrollRafRef.current = null;
                if (!c) return;
                const idx = Math.round(c.scrollTop / slideHeight);
                const clamped = Math.max(0, Math.min(feeds.length - 1, idx));
                if (clamped !== indexRef.current) {
                    indexRef.current = clamped;
                    setActiveIndex(clamped);
                }
                if (
                    clamped >= feeds.length - PREFETCH_AHEAD &&
                    hasMoreRef.current &&
                    !isFetchingRef.current
                ) {
                    fetchFeed({ append: true });
                }
            });
        };
        c.addEventListener("scroll", onScroll, { passive: true });
        return () => {
            c.removeEventListener("scroll", onScroll);
            if (scrollRafRef.current) cancelAnimationFrame(scrollRafRef.current);
            scrollRafRef.current = null;
        };
    }, [slideHeight, feeds.length, fetchFeed]);

    const snapTo = useCallback(
        (target) => {
            const c = containerRef.current;
            if (!c || slideHeight <= 0) return;
            const clamped = Math.max(0, Math.min(feeds.length - 1, target));
            c.scrollTo({ top: clamped * slideHeight, behavior: "smooth" });
        },
        [feeds.length, slideHeight]
    );

    useEffect(() => {
        const c = containerRef.current;
        if (!c || feeds.length === 0) return;

        const onWheel = (e) => {
            e.preventDefault();
            if (wheelLockRef.current) return;
            if (Math.abs(e.deltaY) < 5) return;
            wheelLockRef.current = true;

            const dir = e.deltaY > 0 ? 1 : -1;
            snapTo(indexRef.current + dir);
            setTimeout(() => {
                wheelLockRef.current = false;
            }, WHEEL_LOCK_MS);
        };
        c.addEventListener("wheel", onWheel, { passive: false });
        return () => c.removeEventListener("wheel", onWheel);
    }, [feeds.length, snapTo]);

    useEffect(() => {
        const c = containerRef.current;
        if (!c || feeds.length === 0) return;

        let startY = null;
        let startTime = 0;
        let lockedUntil = 0;

        const onTouchStart = (e) => {
            startY = e.touches[0].clientY;
            startTime = Date.now();
        };
        const onTouchEnd = (e) => {
            if (startY === null) return;
            const endY = e.changedTouches[0].clientY;
            const dy = startY - endY;
            const dt = Date.now() - startTime;
            startY = null;
            if (Date.now() < lockedUntil) return;
            if (Math.abs(dy) < 30 || dt > 600) return;
            lockedUntil = Date.now() + TOUCH_LOCK_MS;

            const dir = dy > 0 ? 1 : -1;
            snapTo(indexRef.current + dir);
        };
        c.addEventListener("touchstart", onTouchStart, { passive: true });
        c.addEventListener("touchend", onTouchEnd, { passive: true });
        return () => {
            c.removeEventListener("touchstart", onTouchStart);
            c.removeEventListener("touchend", onTouchEnd);
        };
    }, [feeds.length, snapTo]);

    useEffect(() => {
        Object.entries(videoRefs.current).forEach(([key, el]) => {
            if (!el) return;
            const idx = Number(key);
            if (idx === activeIndex) {
                el.muted = muted;
                const p = el.play();
                if (p && typeof p.catch === "function") p.catch(() => { });
                setPlayingStates((prev) =>
                    prev[idx] === true ? prev : { ...prev, [idx]: true }
                );
            } else {
                if (!el.paused) el.pause();
                if (Math.abs(idx - activeIndex) > 1) {
                    try {
                        el.currentTime = 0;
                    } catch { /* ignore */ }
                }
                setPlayingStates((prev) =>
                    prev[idx] === false ? prev : { ...prev, [idx]: false }
                );
            }
        });
        Object.entries(audioRefs.current).forEach(([key, el]) => {
            if (!el) return;
            const idx = Number(key);
            if (idx === activeIndex) {
                el.muted = muted;
                const p = el.play();
                if (p && typeof p.catch === "function") p.catch(() => { });
                setPlayingStates((prev) =>
                    prev[idx] === true ? prev : { ...prev, [idx]: true }
                );
            } else {
                if (!el.paused) el.pause();
                setPlayingStates((prev) =>
                    prev[idx] === false ? prev : { ...prev, [idx]: false }
                );
            }
        });
    }, [activeIndex, muted, feeds.length]);

    useEffect(() => {
        const onVisibility = () => {
            const idx = indexRef.current;
            const v = videoRefs.current[idx];
            const a = audioRefs.current[idx];
            if (document.hidden) {
                if (v && !v.paused) v.pause();
                if (a && !a.paused) a.pause();
            } else {
                if (v) {
                    v.muted = muted;
                    const p = v.play();
                    if (p && typeof p.catch === "function") p.catch(() => { });
                }
                if (a) {
                    a.muted = muted;
                    const p = a.play();
                    if (p && typeof p.catch === "function") p.catch(() => { });
                }
            }
        };
        document.addEventListener("visibilitychange", onVisibility);
        return () => document.removeEventListener("visibilitychange", onVisibility);
    }, [muted]);

    const togglePlay = useCallback((index, type) => {
        const ref =
            type === "video" ? videoRefs.current[index] : audioRefs.current[index];
        if (!ref) return;
        if (ref.paused) {
            const p = ref.play();
            if (p && typeof p.catch === "function") p.catch(() => { });
            setPlayingStates((prev) => ({ ...prev, [index]: true }));
        } else {
            ref.pause();
            setPlayingStates((prev) => ({ ...prev, [index]: false }));
        }
    }, []);

    const toggleMute = useCallback(() => setMuted((m) => !m), []);

    const setStage = useCallback(
        (id, stage) => setDescStages((prev) => ({ ...prev, [id]: stage })),
        []
    );

    const handleDescClick = useCallback((item) => {
        const id = item.media_id;
        const isLong = (item.description?.length || 0) > DESC_CHAR_LIMIT;
        const stage = descStagesRef.current[id] || 0;
        if (stage === 0) return setStage(id, 1);                  // 2 lines → 1000 chars
        if (stage === 1 && isLong) {
            if (item.description_unlocked) return setStage(id, 2); // unlocked → reveal full
            return setPaywallItem(item);                          // locked & long → paywall
        }
    }, [setStage]);

    const handleDescCollapse = useCallback(
        (item) => setStage(item.media_id, 0),
        [setStage]
    );

    const handleUnlockContinue = useCallback(async () => {
        if (!paywallItem) return;
        setUnlocking(true);
        try {
            const res = await apiClient.post(CREATE_DESCRIPTION_UNLOCK_SESSION, {
                media_id: paywallItem.media_id,
                currency: "usd",
            });
            if (res?.data?.url) window.location.href = res.data.url;
            else showError("Could not start checkout. Please try again.");
        } catch (err) {
            showError(err.message);
        } finally {
            setUnlocking(false);
        }
    }, [paywallItem]);

    const onBack = useCallback(() => navigate(-1), [navigate]);

    const toggleLike = useCallback(async (mediaId, currentlyLiked, currentLikes) => {
        setFeeds((prev) =>
            prev.map((f) =>
                f.media_id === mediaId
                    ? {
                        ...f,
                        liked_by_me: !currentlyLiked,
                        total_likes: currentlyLiked
                            ? Math.max(0, currentLikes - 1)
                            : currentLikes + 1,
                    }
                    : f
            )
        );
        try {
            const res = await apiClient.post(SOCIAL_MEDIA_LIKE, { media_id: mediaId });
            const data = res?.data?.data;
            if (data) {
                setFeeds((prev) =>
                    prev.map((f) =>
                        f.media_id === mediaId
                            ? { ...f, liked_by_me: data.liked_by_me, total_likes: data.total_likes }
                            : f
                    )
                );
            }
        } catch (err) {
            showError(err.message);
            setFeeds((prev) =>
                prev.map((f) =>
                    f.media_id === mediaId
                        ? { ...f, liked_by_me: currentlyLiked, total_likes: currentLikes }
                        : f
                )
            );
        }
    }, []);

    const handleShare = useCallback(async (item) => {
        const url = item.public_url;
        const title = item.track_title || 'Check this out';
        const isNative = Boolean(navigator.share);
        try {
            if (isNative) {
                await navigator.share({ title, url });
            } else {
                await navigator.clipboard.writeText(url);
                showSuccess("Link copied to clipboard!");
            }
            setFeeds((prev) =>
                prev.map((f) =>
                    f.media_id === item.media_id
                        ? { ...f, total_shares: (Number(f.total_shares) || 0) + 1 }
                        : f
                )
            );
            try {
                const res = await apiClient.post(SOCIAL_MEDIA_SHARE, {
                    media_id: item.media_id,
                    share_type: isNative ? "other" : "copy",
                });
                const data = res?.data?.data;
                if (data?.total_shares !== undefined) {
                    setFeeds((prev) =>
                        prev.map((f) =>
                            f.media_id === item.media_id
                                ? { ...f, total_shares: data.total_shares }
                                : f
                        )
                    );
                }
            } catch {
                setFeeds((prev) =>
                    prev.map((f) =>
                        f.media_id === item.media_id
                            ? { ...f, total_shares: Math.max(0, (Number(f.total_shares) || 0) - 1) }
                            : f
                    )
                );
            }
        } catch (err) {
            if (err?.name !== "AbortError") {
                showError("Could not share");
            }
        }
    }, []);

    const registerVideoRef = useCallback((index, el) => {
        if (el) videoRefs.current[index] = el;
        else delete videoRefs.current[index];
    }, []);

    const registerAudioRef = useCallback((index, el) => {
        if (el) audioRefs.current[index] = el;
        else delete audioRefs.current[index];
    }, []);

    const windowItems = useMemo(() => {
        if (feeds.length === 0) return [];
        const start = Math.max(0, activeIndex - RENDER_WINDOW);
        const end = Math.min(feeds.length, activeIndex + RENDER_WINDOW + 1);
        const out = [];
        for (let i = start; i < end; i++) out.push({ item: feeds[i], index: i });
        return out;
    }, [feeds, activeIndex]);

    if (loading && feeds.length === 0) {
        return (
            <div className="common_bg">
                <div className="main_common_sec">
                    <div
                        style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            height: "100vh",
                            color: "#fff",
                        }}
                    >
                        <div className="spinner-border text-light" role="status">
                            <span className="visually-hidden">Loading...</span>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    const totalHeightPx =
        slideHeight > 0
            ? (feeds.length + (loadingMore ? 1 : 0)) * slideHeight
            : 0;

    return (
        <>
            <div className="common_bg">
                <div className="main_common_sec">
                    <div className="reels_sec">
                        <div
                            className="scroll_reel"
                            ref={containerRef}
                            style={{
                                visibility: isRestoring ? "hidden" : "visible",
                                scrollBehavior: "smooth",
                                overscrollBehavior: "contain",
                                WebkitOverflowScrolling: "touch",
                                contain: "strict",
                                position: "relative",
                            }}
                        >
                            <div
                                style={{
                                    position: "relative",
                                    width: "100%",
                                    height: `${totalHeightPx}px`,
                                    willChange: "transform",
                                }}
                            >
                                {windowItems.map(({ item, index }) => {
                                    const isActive = index === activeIndex;
                                    return (
                                        <div
                                            key={item.media_id}
                                            className="set"
                                            data-index={index}
                                            style={{
                                                position: "absolute",
                                                top: `${index * slideHeight}px`,
                                                left: "50%",
                                                transform: "translate3d(-50%,0,0)",
                                                width: "100%",
                                                maxWidth: "530px",
                                                height: `${slideHeight}px`,
                                                margin: 0,
                                                padding: 0,
                                                overflow: "hidden",
                                                backgroundColor: "#000",
                                                scrollSnapAlign: "start",
                                                scrollSnapStop: "always",
                                                contain: "content",
                                                boxSizing: "border-box",
                                            }}
                                        >
                                            <SlideContent
                                                item={item}
                                                index={index}
                                                isActive={isActive}
                                                muted={muted}
                                                descStage={descStages[item.media_id] || 0}
                                                isPlaying={!!playingStates[index]}
                                                onDescClick={handleDescClick}
                                                onDescCollapse={handleDescCollapse}
                                                onTogglePlay={togglePlay}
                                                onToggleMute={toggleMute}
                                                onBack={onBack}
                                                onToggleLike={toggleLike}
                                                registerVideoRef={registerVideoRef}
                                                registerAudioRef={registerAudioRef}
                                                onShare={handleShare}
                                            />
                                        </div>
                                    );
                                })}

                                {loadingMore && (
                                    <div
                                        style={{
                                            position: "absolute",
                                            top: `${feeds.length * slideHeight}px`,
                                            left: 0,
                                            right: 0,
                                            height: `${slideHeight}px`,
                                            display: "flex",
                                            alignItems: "center",
                                            justifyContent: "center",
                                            background: "#111",
                                        }}
                                    >
                                        <div className="spinner-border text-light" role="status">
                                            <span className="visually-hidden">Loading more...</span>
                                        </div>
                                    </div>
                                )}

                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <ConfirmModal
                show={!!paywallItem}
                onClose={() => setPaywallItem(null)}
                onConfirm={handleUnlockContinue}
                title="Extended Description Access"
                description="This post contains extended creator notes and exclusive content. Unlock the full description and deeper story - $5.99"
                image={`${process.env.PUBLIC_URL}/assets/images/alert-icon.svg`}
                confirmText="Continue"
                loading={unlocking}
            />
        </>
    );
}

export default Reels;