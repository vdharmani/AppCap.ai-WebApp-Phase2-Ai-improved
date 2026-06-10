import { useState, useEffect, useContext, useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { showError } from "../services/toastService";
import { LANGUAGES } from "../api/ApiUrl";
import apiClient from "../api/apiClient";
import { TranslationContext } from "../contexts/TranslationContext";

function SelectLanguage() {
    const location = useLocation();
    const navigate = useNavigate();
    const { updateTranslationData } = useContext(TranslationContext);
    const locationState = location.state || {};
    const from = locationState.from;
    const type = locationState.type;
    const mode = locationState.mode || localStorage.getItem("mode");
    const isPrimary = type === "primary";
    const [selectedLanguages, setSelectedLanguages] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [languages, setLanguages] = useState([]);
    const hasFetched = useRef(false);
    const isFirstSearch = useRef(true);
    const hasInitializedSelection = useRef(false);
    const title = isPrimary ? "Select Primary Language" : "Select Languages";

    const fetchLanguages = async (search = "") => {
        try {
            const res = await apiClient.get(
                `${LANGUAGES}?search=${encodeURIComponent(search)}`
            );
            if (res?.data?.code === 200) {
                setLanguages(res.data.data || []);
            } else {
                showError(res?.data?.message || "Something went wrong");
            }
        } catch (err) {
            console.error(err);
            showError(err.message || "Failed to fetch languages");
        }
    };

    useEffect(() => {
        if (!mode && !isPrimary) {
            navigate("/choose-mode", { replace: true });
            return;
        }
        if (hasFetched.current) return;
        hasFetched.current = true;
        fetchLanguages("");
    }, [mode, isPrimary, navigate]);

    useEffect(() => {
        if (isFirstSearch.current) {
            isFirstSearch.current = false;
            return;
        }
        const timeout = setTimeout(() => {
            fetchLanguages(searchTerm.trim());
        }, 300);
        return () => clearTimeout(timeout);
    }, [searchTerm]);

    useEffect(() => {
        if (languages.length === 0 || isPrimary) return;
        if (hasInitializedSelection.current) return;
        hasInitializedSelection.current = true;
        if (mode === "global") {
            setSelectedLanguages(prev => prev.length ? prev : languages);
        }
        if (mode === "custom") {
            const english = languages.find(
                (l) => l.language_code === "en"
            );
            if (english) {
                setSelectedLanguages([english]);
            }
        }
    }, [languages, mode, isPrimary]);

    const toggleLanguage = (lang) => {
        if (isPrimary) {
            setSelectedLanguages([lang]);
            return;
        }
        if (mode === "global") return;
        if (mode === "custom" && lang.language_code === "en") return;
        setSelectedLanguages((prev) => {
            const exists = prev.some((l) => l.language_code === lang.language_code);
            if (exists) {
                return prev.filter((l) => l.language_code !== lang.language_code);
            }
            return [...prev, lang];
        });
    };

    const handleContinue = () => {
        if (selectedLanguages.length === 0) return;
        if (isPrimary) {
            const selected = selectedLanguages[0];
            updateTranslationData({
                to_lang_primary: selected.language_code
            });
            navigate("/choose-mode", {
                state: { primaryLanguage: selected.language_name },
            });
        } else {
            const codes = selectedLanguages.map((l) => l.language_code);
            updateTranslationData({
                to_lang_others: codes
            });
            navigate("/translation", {
                state: {
                    languages: selectedLanguages.map((l) => l.language_name),
                },
            });
        }
    };

    return (
        <div className="common_bg">
            <div className="main_common_sec">
                <div className="select_language">
                    <div className="cstm_container">

                        <h2 className="common_title_bk">
                            <Link
                                to="#"
                                onClick={(e) => {
                                    e.preventDefault();
                                    navigate(-1);
                                }}
                            >
                                <i className="bi bi-chevron-left"></i>
                            </Link>
                            {title}
                        </h2>

                        <div className="box">

                            {/* 🔍 Search */}
                            <div className="form-group">
                                <input
                                    className="form-control"
                                    type="text"
                                    placeholder="Search languages..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                                <button type="button">
                                    <i className="bi bi-search"></i>
                                </button>
                            </div>

                            {/* 📋 Language List */}
                            <div className="set" style={{ minHeight: "250px" }}>
                                {languages.length === 0 ? (
                                    <div style={{
                                        display: "flex",
                                        justifyContent: "center",
                                        alignItems: "center",
                                        height: "200px"
                                    }}>
                                        <p style={{ color: "#999" }}>
                                            No results
                                        </p>
                                    </div>
                                ) : (
                                    languages.map((lang) => {
                                        const isChecked = selectedLanguages.some(
                                            (l) => l.language_code === lang.language_code
                                        );

                                        const isDisabled =
                                            (!isPrimary && mode === "global") ||
                                            (!isPrimary &&
                                                mode === "custom" &&
                                                lang.language_code === "en");

                                        return (
                                            <label
                                                className="form-check-label"
                                                key={lang.language_code}
                                            >
                                                <h3>
                                                    <img
                                                        src={lang.flag_url}
                                                        alt={lang.language_name}
                                                        style={{
                                                            width: "32px",
                                                            height: "32px",
                                                            borderRadius: "50%",
                                                            objectFit: "cover",
                                                            marginRight: "10px",
                                                        }}
                                                    />
                                                    {lang.language_name}
                                                </h3>

                                                <input
                                                    className="form-check-input"
                                                    type={isPrimary ? "radio" : "checkbox"}
                                                    checked={isChecked}
                                                    disabled={isDisabled} // ✅ LOCK
                                                    onChange={() => toggleLanguage(lang)}
                                                />
                                            </label>
                                        );
                                    })
                                )}
                            </div>

                            {/* 🚀 Continue */}
                            {selectedLanguages.length > 0 && (
                                <button className="btn" onClick={handleContinue}>
                                    {isPrimary ? "Continue" : "Start Translation"}
                                </button>
                            )}

                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default SelectLanguage;