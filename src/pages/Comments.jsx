import { Link, useNavigate, useParams } from "react-router-dom";
import { useState, useEffect, useRef, useCallback } from "react";
import { eld } from "eld";
import apiClient from "../api/apiClient";
import { showError, showSuccess } from "../services/toastService";
import { COMMENTS_LISTING, COMMENTS_REPLIES, COMMENT_CREATE, COMMENT_LIKE, COMMENT_REPORT, COMMENT_TRANSLATE } from "../api/ApiUrl";
import { useAuth } from "../contexts/AuthContext";
import { languageCountryMap } from "../utils/languageCountryMap";
import Seo from "../components/Seo";

const PAGE_LIMIT = 10;
const REPLIES_LIMIT = 10;
const REPORT_REASONS = [
    { key: "spam", label: "Spam" },
    { key: "abusive", label: "Abusive" },
    { key: "other", label: "Other" },
];

const getInitial = (name) =>
    name && typeof name === "string" ? name.trim().charAt(0).toUpperCase() : "?";

const browserLang = () => {
    if (typeof navigator === "undefined") return "en";
    return (navigator.language || "en").split("-")[0].toLowerCase();
};

const detectLang = (text) => {
    const str = (text || "").trim();
    if (str.length <= 3) return "en";
    try {
        const result = eld.detect(str);
        const detectedCode = result?.language;
        console.log(`ELD detected language code: ${detectedCode} >>>>>>>>>>>>>> for text: "${str}"`);
        if (detectedCode && languageCountryMap[detectedCode]) {
            return detectedCode;
        }
        console.warn(`Detected language "${detectedCode}" is not supported. Falling back to "en".`);
        return "en";
    } catch (err) {
        console.error("Language detection failed:", err);
        return "en";
    }
};

const formatTime = (dateStr) => {
    if (!dateStr) return "";
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return "";
    const diff = Math.max(0, Date.now() - date.getTime());
    const sec = Math.floor(diff / 1000);
    if (sec < 60) return "now";
    const min = Math.floor(sec / 60);
    if (min < 60) return `${min} min`;
    const hrs = Math.floor(min / 60);
    if (hrs < 24) return `${hrs} hrs`;
    const days = Math.floor(hrs / 24);
    if (days < 7) return `${days} d`;
    const weeks = Math.floor(days / 7);
    if (weeks < 5) return `${weeks} w`;
    return date.toLocaleDateString();
};

const HeartIcon = ({ liked, size = 20 }) => {
    if (liked) {
        return (
            <img
                src={`${process.env.PUBLIC_URL}/assets/images/liked-heart.svg`}
                alt="liked"
                width={size}
                height={size}
                style={{ display: "block" }}
            />
        );
    }
    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 33 30"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            <path
                d="M16.3769 24.5884L16.2148 24.7465L16.0364 24.5884C8.33439 17.7732 3.24295 13.2667 3.24295 8.69687C3.24295 5.53437 5.67517 3.1625 8.91813 3.1625C11.4152 3.1625 13.8474 4.74375 14.7068 6.89424H17.7227C18.5821 4.74375 21.0143 3.1625 23.5114 3.1625C26.7544 3.1625 29.1866 5.53437 29.1866 8.69687C29.1866 13.2667 24.0952 17.7732 16.3769 24.5884ZM23.5114 0C20.6901 0 17.9822 1.28081 16.2148 3.289C14.4474 1.28081 11.7395 0 8.91813 0C3.92398 0 0 3.81081 0 8.69687C0 14.6582 5.51302 19.5442 13.8636 26.9287L16.2148 29.0159L18.5659 26.9287C26.9165 19.5442 32.4295 14.6582 32.4295 8.69687C32.4295 3.81081 28.5056 0 23.5114 0Z"
                fill="white"
            />
        </svg>
    );
};

const Avatar = ({ src, name }) => {
    const [broken, setBroken] = useState(false);
    if (src && !broken) {
        return (
            <span style={{ overflow: "hidden", padding: 0, background: "transparent" }}>
                <img
                    src={src}
                    alt={name || "user"}
                    onError={() => setBroken(true)}
                    style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                        borderRadius: "100%",
                        display: "block",
                    }}
                />
            </span>
        );
    }
    return <span>{getInitial(name)}</span>;
};

const renderCommentText = (text) => {
    if (!text) return null;
    const parts = String(text).split(/(@[A-Za-z0-9_.\-]+)/g);
    return parts.map((p, i) =>
        p.startsWith("@") ? (
            <span key={i} style={{ color: "#1455FF" }}>{p}</span>
        ) : (
            <span key={i}>{p}</span>
        )
    );
};

const extractMention = (text) => {
    const m = String(text || "").match(/^@([A-Za-z0-9_.\-]+)/);
    return m ? m[1] : null;
};

function Comments() {
    const navigate = useNavigate();
    const { media_id: mediaIdParam } = useParams();
    const mediaId = Number(mediaIdParam);
    const { user } = useAuth();
    const currentUserId = user?.id || user?.user_id || null;
    const myBrowserLang = browserLang();

    const inputRef = useRef(null);

    const [comments, setComments] = useState([]);
    const [cursor, setCursor] = useState(null);
    const [hasMore, setHasMore] = useState(false);
    const [loadingMore, setLoadingMore] = useState(false);

    const [repliesMap, setRepliesMap] = useState({});
    const [translation, setTranslation] = useState(false);

    const [inputText, setInputText] = useState("");
    const [replyTarget, setReplyTarget] = useState(null);
    const [posting, setPosting] = useState(false);

    const [showSpecifyModal, setShowSpecifyModal] = useState(false);
    const [reportTarget, setReportTarget] = useState(null);
    const [customReason, setCustomReason] = useState("");
    const [reporting, setReporting] = useState(false);

    const [seeTransMap, setSeeTransMap] = useState({});
    const [seeTransActive, setSeeTransActive] = useState({});

    useEffect(() => {
        try {
            eld.load();
        } catch {
            /* ignore */
        }
    }, []);

    const fetchComments = useCallback(
        async ({ append } = { append: false }) => {
            if (!mediaId) return;
            try {
                if (append) setLoadingMore(true);

                const params = { media_id: mediaId, limit: PAGE_LIMIT };
                if (append && cursor) params.cursor = cursor;
                if (translation) params.language_code = myBrowserLang;

                const res = await apiClient.get(COMMENTS_LISTING, { params });
                const rows = res?.data?.data || [];
                const pag = res?.data?.pagination || {};

                setComments((prev) => {
                    if (!append) return rows;
                    const seen = new Set(prev.map((c) => c.comment_id));
                    const merged = rows.filter((r) => !seen.has(r.comment_id));
                    return merged.length === 0 ? prev : [...prev, ...merged];
                });
                setCursor(pag.next_cursor || null);
                setHasMore(Boolean(pag.has_more) && Boolean(pag.next_cursor));
            } catch (err) {
                showError(err?.message || "Failed to load comments");
            } finally {
                setLoadingMore(false);
            }
        },
        [mediaId, cursor, translation, myBrowserLang]
    );

    useEffect(() => {
        setComments([]);
        setCursor(null);
        setHasMore(false);
        setRepliesMap({});
        setSeeTransMap({});
        setSeeTransActive({});
    }, [mediaId, translation]);

    useEffect(() => {
        if (!mediaId) return;
        fetchComments({ append: false });
    }, [mediaId, translation]);

    const loadReplies = useCallback(
        async (rootId, { append } = { append: false }) => {
            const existing = repliesMap[rootId] || { rows: [], cursor: null, hasMore: true, loading: false, expanded: false };
            if (existing.loading) return;
            if (append && !existing.hasMore) return;

            setRepliesMap((prev) => ({
                ...prev,
                [rootId]: { ...existing, loading: true, expanded: true },
            }));

            try {
                const params = { comment_id: rootId, limit: REPLIES_LIMIT };
                if (append && existing.cursor) params.cursor = existing.cursor;
                if (translation) params.language_code = myBrowserLang;

                const res = await apiClient.get(COMMENTS_REPLIES, { params });
                const rows = res?.data?.data || [];
                const pag = res?.data?.pagination || {};

                setRepliesMap((prev) => {
                    const cur = prev[rootId] || { rows: [], cursor: null, hasMore: false };
                    const seen = new Set(cur.rows.map((r) => r.comment_id));
                    const merged = append
                        ? [...cur.rows, ...rows.filter((r) => !seen.has(r.comment_id))]
                        : rows;
                    return {
                        ...prev,
                        [rootId]: {
                            rows: merged,
                            cursor: pag.next_cursor || null,
                            hasMore: Boolean(pag.has_more) && Boolean(pag.next_cursor),
                            loading: false,
                            expanded: true,
                        },
                    };
                });
            } catch (err) {
                setRepliesMap((prev) => ({
                    ...prev,
                    [rootId]: { ...(prev[rootId] || {}), loading: false },
                }));
                showError(err?.message || "Failed to load replies");
            }
        },
        [repliesMap, translation, myBrowserLang]
    );

    const collapseReplies = useCallback((rootId) => {
        setRepliesMap((prev) => {
            if (!prev[rootId]) return prev;
            return { ...prev, [rootId]: { ...prev[rootId], expanded: false } };
        });
    }, []);

    const toggleLike = useCallback(
        async (rootId, commentId, currentlyLiked, currentLikes) => {
            const isRoot = rootId === commentId;
            const updateInState = (liked, likes) => {
                if (isRoot) {
                    setComments((prev) =>
                        prev.map((c) =>
                            c.comment_id === commentId
                                ? { ...c, liked_by_me: liked, total_likes: likes }
                                : c
                        )
                    );
                } else {
                    setRepliesMap((prev) => {
                        const cur = prev[rootId];
                        if (!cur) return prev;
                        return {
                            ...prev,
                            [rootId]: {
                                ...cur,
                                rows: cur.rows.map((r) =>
                                    r.comment_id === commentId
                                        ? { ...r, liked_by_me: liked, total_likes: likes }
                                        : r
                                ),
                            },
                        };
                    });
                }
            };

            const optimisticLiked = !currentlyLiked;
            const optimisticLikes = currentlyLiked
                ? Math.max(0, (currentLikes || 0) - 1)
                : (currentLikes || 0) + 1;
            updateInState(optimisticLiked, optimisticLikes);

            try {
                const res = await apiClient.post(COMMENT_LIKE, { comment_id: commentId });
                const data = res?.data?.data;
                if (data) {
                    updateInState(!!data.liked_by_me, Number(data.total_likes) || 0);
                }
            } catch (err) {
                updateInState(currentlyLiked, currentLikes);
                showError(err?.message || "Could not update like");
            }
        },
        []
    );

    const onReplyClick = useCallback((parentComment, rootId) => {
        const userName = parentComment?.user?.full_name || "user";
        const handle = userName.trim().split(/\s+/)[0] || "user";
        setReplyTarget({
            parent_id: parentComment.comment_id,
            root_id: rootId,
            mention: `@${handle}`,
            mention_full_name: userName,
            mention_user_id: parentComment?.user?.user_id || null,
            mention_profile_image: parentComment?.user?.profile_image || null,
        });
        setInputText(`@${handle} `);
        setTimeout(() => {
            if (inputRef.current) {
                inputRef.current.focus();
                const len = inputRef.current.value.length;
                inputRef.current.setSelectionRange(len, len);
            }
        }, 0);
    }, []);

    const submitComment = useCallback(async () => {
        const raw = inputText.trim();
        if (!raw) return;

        const text = replyTarget
            ? raw.replace(/^@[A-Za-z0-9_.\-]+\s*/, "").trim()
            : raw;

        if (!text) {
            showError("Please write a reply");
            return;
        }
        if (!mediaId) {
            showError("Invalid media");
            return;
        }
        if (text.length > 2000) {
            showError("Comment too long");
            return;
        }
        setPosting(true);

        const lang = detectLang(text);

        const payload = {
            media_id: mediaId,
            comment_text: text,
            language_code: lang,
        };
        if (replyTarget?.parent_id) payload.parent_id = replyTarget.parent_id;

        try {
            const res = await apiClient.post(COMMENT_CREATE, payload);
            const data = res?.data?.data;
            if (!data) throw new Error("Empty response");

            const newComment = {
                comment_id: data.comment_id,
                media_id: mediaId,
                parent_id: data.parent_id || null,
                root_comment_id: data.root_comment_id || data.comment_id,
                comment_text: data.comment_text,
                total_likes: 0,
                total_replies: 0,
                liked_by_me: false,
                created_at: data.created_at || new Date().toISOString(),
                language: data.language || null,
                user: {
                    user_id: currentUserId,
                    full_name: user?.full_name || "You",
                    email: user?.email || "",
                    profile_image: user?.profile_image || null,
                },
                mentioned_user:
                    data.mentioned_user ||
                    (replyTarget?.mention_user_id
                        ? {
                            user_id: replyTarget.mention_user_id,
                            full_name: replyTarget.mention_full_name,
                            profile_image: replyTarget.mention_profile_image || null,
                        }
                        : null),
            };

            if (replyTarget?.parent_id) {
                const rootId = data.root_comment_id || replyTarget.root_id;
                setRepliesMap((prev) => {
                    const cur = prev[rootId] || { rows: [], cursor: null, hasMore: false, loading: false, expanded: true };
                    return {
                        ...prev,
                        [rootId]: {
                            ...cur,
                            rows: [...cur.rows, newComment],
                            expanded: true,
                        },
                    };
                });
                setComments((prev) =>
                    prev.map((c) =>
                        c.comment_id === rootId
                            ? { ...c, total_replies: (c.total_replies || 0) + 1 }
                            : c
                    )
                );
            } else {
                setComments((prev) => [newComment, ...prev]);
            }

            setInputText("");
            setReplyTarget(null);
            showSuccess("Comment added");
        } catch (err) {
            showError(err?.message || "Could not post comment");
        } finally {
            setPosting(false);
        }
    }, [inputText, mediaId, replyTarget, currentUserId, user, myBrowserLang]);

    const onKeyDown = useCallback(
        (e) => {
            if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                if (!posting) submitComment();
            }
        },
        [submitComment, posting]
    );

    const openReport = useCallback((commentId, reasonKey) => {
        if (reasonKey === "other") {
            setReportTarget(commentId);
            setCustomReason("");
            setShowSpecifyModal(true);
        } else {
            postReport(commentId, reasonKey, null);
        }
    }, []);

    const postReport = useCallback(async (commentId, reason, custom) => {
        setReporting(true);
        try {
            const payload = { comment_id: commentId, reason };
            if (reason === "other") payload.custom_reason = custom;
            await apiClient.post(COMMENT_REPORT, payload);
            showSuccess("Comment reported");
            setShowSpecifyModal(false);
            setReportTarget(null);
            setCustomReason("");
        } catch (err) {
            showError(err?.message || "Could not report comment");
        } finally {
            setReporting(false);
        }
    }, []);

    const submitCustomReport = useCallback(() => {
        const txt = customReason.trim();
        if (!txt) {
            showError("Please specify a reason");
            return;
        }
        if (txt.length > 500) {
            showError("Reason too long (max 500 chars)");
            return;
        }
        if (reportTarget) postReport(reportTarget, "other", txt);
    }, [customReason, reportTarget, postReport]);

    const toggleSeeTranslation = useCallback(
        async (comment) => {
            const id = comment.comment_id;
            if (seeTransActive[id]) {
                setSeeTransActive((prev) => ({ ...prev, [id]: false }));
                return;
            }
            if (seeTransMap[id]) {
                setSeeTransActive((prev) => ({ ...prev, [id]: true }));
                return;
            }
            try {
                const res = await apiClient.post(COMMENT_TRANSLATE, {
                    language_code: myBrowserLang,
                    comment_ids: [id],
                });
                const row = (res?.data?.data || [])[0];
                if (row) {
                    setSeeTransMap((prev) => ({ ...prev, [id]: row }));
                    setSeeTransActive((prev) => ({ ...prev, [id]: true }));
                } else {
                    showError("Translation not available");
                }
            } catch (err) {
                showError(err?.message || "Could not translate");
            }
        },
        [seeTransActive, seeTransMap, myBrowserLang]
    );

    const renderActionList = (comment, rootId) => {
        const isRoot = rootId === comment.comment_id;
        const meta = seeTransMap[comment.comment_id];
        const transOn = !!seeTransActive[comment.comment_id];
        const isOwn = currentUserId && comment.user?.user_id === currentUserId;

        const hasReplies = isRoot && (comment.total_replies || 0) > 0;
        const repliesState = repliesMap[rootId];
        const repliesExpanded = !!repliesState?.expanded;

        return (
            <ul>
                <li style={{ cursor: "default" }}>{formatTime(comment.created_at)}</li>
                {!isOwn && (
                    <li onClick={() => onReplyClick(comment, rootId)}>Reply</li>
                )}
                {hasReplies && (
                    <li
                        onClick={() =>
                            repliesExpanded
                                ? collapseReplies(rootId)
                                : loadReplies(rootId, { append: false })
                        }
                    >
                        {repliesExpanded
                            ? "Hide replies"
                            : `View ${comment.total_replies} more`}
                    </li>
                )}
                {!translation && (
                    <li onClick={() => toggleSeeTranslation(comment)}>
                        {transOn && meta ? "See Original" : "See Translation"}
                    </li>
                )}
            </ul>
        );
    };

    const renderText = (comment) => {
        const meta = seeTransMap[comment.comment_id];
        const transOn = !!seeTransActive[comment.comment_id];
        const text = transOn && meta ? meta.translated_text : comment.comment_text;
        return renderCommentText(text);
    };

    const renderComment = (comment, rootId, isReply) => {
        const isOwn = currentUserId && comment.user?.user_id === currentUserId;
        const fullName = comment.user?.full_name || "User";
        const mentioned = comment.mentioned_user;
        return (
            <div className={isReply ? "cont response" : "cont"} key={comment.comment_id}>
                <div className="icon">
                    <Avatar
                        src={comment.user?.profile_image}
                        name={comment.user?.full_name}
                    />
                </div>
                <div className="para">
                    <h3>
                        <span>
                            <strong style={{ display: "block", fontWeight: 600, marginBottom: 2 }}>
                                {fullName}
                            </strong>
                            <span>
                                {mentioned && (
                                    <span style={{ color: "#1455FF", marginRight: 4 }}>
                                        @{mentioned.full_name}
                                    </span>
                                )}
                                {renderText(comment)}
                            </span>
                        </span>
                        {!isOwn && (
                            <div className="dropdown">
                                <button type="button" data-bs-toggle="dropdown" aria-expanded="false">
                                    <i className="bi bi-three-dots"></i>
                                </button>
                                <ul className="dropdown-menu">
                                    {REPORT_REASONS.map((r) => (
                                        <li key={r.key}>
                                            <Link
                                                to="#"
                                                onClick={(e) => {
                                                    e.preventDefault();
                                                    openReport(comment.comment_id, r.key);
                                                }}
                                            >
                                                {r.label}
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </h3>
                    <div className="flex_box">
                        {renderActionList(comment, rootId)}
                        <div
                            className="like"
                            onClick={() =>
                                toggleLike(
                                    rootId,
                                    comment.comment_id,
                                    comment.liked_by_me,
                                    comment.total_likes
                                )
                            }
                        >
                            <HeartIcon liked={!!comment.liked_by_me} size={isReply ? 17 : 20} />
                            {comment.total_likes || 0}
                        </div>
                    </div>
                </div>
            </div>
        );
    };

    return (
        <>
            <Seo
                title="Make Your Content Understood Before You Share"
                description="Prepare your captions in 100+ languages across 190+ countries with Appcap.ai — so your photos, videos, and music are understood instantly, everywhere."
                path="/"
            />

            <div className="common_bg">
                <div className="comments_sec">
                    <div className="cstm_container">
                        <div className="set">

                            <div className="switch_btn">

                                <h2 className="common_title_bk">
                                    <Link
                                        to="#"
                                        className="icon"
                                        onClick={(e) => {
                                            e.preventDefault();
                                            navigate(-1);
                                        }}
                                    >
                                        <i className="bi bi-chevron-left"></i>
                                    </Link>
                                    Comments
                                </h2>

                                <div className="global_switch">
                                    <span>Global Translation</span>
                                    <label className="switch">
                                        <input
                                            type="checkbox"
                                            checked={translation}
                                            onChange={(e) => setTranslation(e.target.checked)}
                                        />
                                        <span className="slider"></span>
                                    </label>
                                </div>

                            </div>

                            <div className="box">
                                {comments.map((comment) => {
                                    const rootId = comment.comment_id;
                                    const repliesState = repliesMap[rootId];
                                    const expanded = !!repliesState?.expanded;
                                    const replyRows = repliesState?.rows || [];
                                    return (
                                        <div className="item" key={rootId}>
                                            {renderComment(comment, rootId, false)}
                                            {expanded &&
                                                replyRows.map((r) => renderComment(r, rootId, true))}
                                            {expanded && repliesState?.hasMore && !repliesState?.loading && (
                                                <div
                                                    className="view_comment"
                                                    onClick={() => loadReplies(rootId, { append: true })}
                                                >
                                                    Load more replies
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}

                                {comments.length > 0 && hasMore && !loadingMore && (
                                    <div
                                        className="view_comment"
                                        onClick={() => fetchComments({ append: true })}
                                    >
                                        View more comment
                                    </div>
                                )}

                                <div className="form-group">
                                    <input
                                        ref={inputRef}
                                        className="form-control"
                                        type="text"
                                        placeholder={
                                            replyTarget
                                                ? `Reply to ${replyTarget.mention_full_name || replyTarget.mention}...`
                                                : "Type Message"
                                        }
                                        value={inputText}
                                        onChange={(e) => {
                                            const v = e.target.value;
                                            setInputText(v);
                                            if (replyTarget) {
                                                const mention = extractMention(v);
                                                if (mention !== replyTarget.mention.slice(1)) {
                                                    setReplyTarget(null);
                                                }
                                            }
                                        }}
                                        onKeyDown={onKeyDown}
                                        disabled={posting}
                                    />
                                    <button
                                        type="button"
                                        onClick={submitComment}
                                        disabled={posting || !inputText.trim()}
                                    >
                                        <img
                                            src={`${process.env.PUBLIC_URL}/assets/images/send.svg`}
                                            alt="Send"
                                        />
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {showSpecifyModal && (
                <div
                    className="modal-backdrop"
                    onClick={() => !reporting && setShowSpecifyModal(false)}
                >
                    <div className="modal-box" onClick={(e) => e.stopPropagation()}>
                        <div className="Delete_post">
                            <h3>Specify Reason</h3>

                            <div className="form-group">
                                <label>Other</label>
                                <textarea
                                    className="form-control"
                                    placeholder="Please specify the reason for your action"
                                    value={customReason}
                                    onChange={(e) => setCustomReason(e.target.value)}
                                    maxLength={500}
                                    disabled={reporting}
                                />
                            </div>

                            <div className="buttons">
                                <button
                                    className="btn submit"
                                    onClick={submitCustomReport}
                                    disabled={reporting || !customReason.trim()}
                                >
                                    {reporting ? "Submitting..." : "Submit"}
                                </button>
                                <button
                                    className="btn cancel"
                                    onClick={() => setShowSpecifyModal(false)}
                                    disabled={reporting}
                                >
                                    Cancel
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}

export default Comments;