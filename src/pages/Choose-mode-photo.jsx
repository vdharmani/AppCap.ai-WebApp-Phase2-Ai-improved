import { Link } from "react-router-dom";

function ChooseModePhoto() {
    return (
        <>
            <div className="common_bg">
                {/* Common Section Class */}
                <div className="main_common_sec">
                    <section class="choose-mode">
                        <div class="cstm_container">
                            <h2 class="common_title_bk"><Link to="/select-language"><i class="bi bi-chevron-left"></i></Link>Choose Your Mode</h2>
                            <div class="card-grid">
                                <label class="option-card">
                                    <input type="radio" name="plan" value="global" />
                                    <div class="globle-inner">
                                        <div class="globle-header">
                                            <div class="title-area">
                                                {/* <div class="custom-mode-imges">
                                                    <img src={`${process.env.PUBLIC_URL}/assets/images/custom-mode.png" alt="" />
                                                </div> */}
                                                <h3>Optimized for 100+ languages across 190+ countries</h3>
                                            </div>
                                            <div class="custom-radio"></div>
                                        </div>

                                        {/* <p class="desc">Optimized for 100+ languages across 190+ countries</p> */}

                                        <div class="features">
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

                                <label class="option-card">
                                    <input type="radio" name="plan" value="custom" />
                                    <div class="globle-inner">
                                        <div class="globle-header">
                                            <div class="title-area">
                                                <div class="custom-mode-imges">
                                                    <img src={`${process.env.PUBLIC_URL}/assets/images/custom-mode.png`} alt="" />
                                                </div>
                                                <h3>Custom Mode</h3>
                                            </div>
                                            <div class="custom-radio"></div>
                                        </div>

                                        <p class="desc">Manually choose languages and control how your
                                            captions are prepared</p>

                                        <div class="features">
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
                            <Link to="/select-language" className="next-btn">Next</Link>
                        </div>
                    </section>

                </div>
            </div>
        </>
    );
};

export default ChooseModePhoto;