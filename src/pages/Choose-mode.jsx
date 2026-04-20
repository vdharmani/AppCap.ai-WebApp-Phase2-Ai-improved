import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

function ChooseMode() {
    const navigate = useNavigate();

    const [selectedMode, setSelectedMode] = useState(() => {
        const saved = localStorage.getItem("mode");
        return saved === "custom" || saved === "global" ? saved : "global";
    });

    const handleContinue = () => {
        localStorage.setItem("mode", selectedMode);

        navigate("/select-language", {
            state: {
                from: "choose-mode",
                type: "multiple",
                mode: selectedMode
            }
        });
    };

    return (
        <>
            <div className="common_bg">
                <div className="main_common_sec">
                    <section className="choose-mode">
                        <div className="cstm_container">
                            
                            <h2 className="common_title_bk">
                                <Link to="#" onClick={(e) => { e.preventDefault(); navigate(-1); }}>
                                    <i className="bi bi-chevron-left"></i>
                                </Link>
                                Choose Your Mode
                            </h2>

                            <div className="card-grid">
                                {/* Global Boost */}
                                <label className="option-card">
                                    <input
                                        type="radio"
                                        name="mode"
                                        value="global"
                                        checked={selectedMode === "global"}
                                        onChange={() => setSelectedMode("global")}
                                    />
                                    <div className="globle-inner">
                                        <div className="globle-header">
                                            <div className="title-area">
                                                <div className="custom-mode-imges">
                                                    <img src={`${process.env.PUBLIC_URL}/assets/images/custom-mode.png`} alt="" />
                                                </div>
                                                <h3>Global Boost (Recommended)</h3>
                                            </div>
                                            <div className="custom-radio"></div>
                                        </div>
                                        <p className="desc">Optimized for 100+ languages across 190+ countries</p>
                                        <div className="features">
                                            <p>BEST FOR:</p>
                                            <ul>
                                                <li>New music releases</li>
                                                <li>Global announcements</li>
                                                <li>Book & product launches</li>
                                                <li>Special campaigns & events</li>
                                                <li>Growing followers worldwide</li>
                                            </ul>
                                        </div>
                                    </div>
                                </label>

                                {/* Custom Mode */}
                                <label className="option-card">
                                    <input
                                        type="radio"
                                        name="mode"
                                        value="custom"
                                        checked={selectedMode === "custom"}
                                        onChange={() => setSelectedMode("custom")}
                                    />
                                    <div className="globle-inner">
                                        <div className="globle-header">
                                            <div className="title-area">
                                                <div className="custom-mode-imges">
                                                    <img src={`${process.env.PUBLIC_URL}/assets/images/custom-mode.png`} alt="" />
                                                </div>
                                                <h3>Custom Mode</h3>
                                            </div>
                                            <div className="custom-radio"></div>
                                        </div>
                                        <p className="desc">Manually choose languages and control captions</p>
                                        <div className="features">
                                            <p>BEST FOR:</p>
                                            <ul>
                                                <li>Targeted regions</li>
                                                <li>Specific languages</li>
                                                <li>Custom messaging needs</li>
                                            </ul>
                                        </div>
                                    </div>
                                </label>
                            </div>

                            <button className="next-btn" onClick={handleContinue}>
                                Next
                            </button>
                        </div>
                    </section>
                </div>
            </div>
        </>
    );
}

export default ChooseMode;