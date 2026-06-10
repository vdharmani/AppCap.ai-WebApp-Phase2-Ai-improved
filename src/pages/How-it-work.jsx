import { Link } from "react-router-dom";
import Seo from "../components/Seo";

function HowItWorks({ noHeader = false }) {
    return (
        <>
            <Seo
                title="How It Works"
                description="See how AppCap.ai prepares captions for global understanding — add your caption, refine with AI, pick your primary language, and share. Publish once, be understood everywhere."
                path="/how-it-works"
            />
            <div className="common_bg">

                <div className={`main_common_sec${noHeader ? " no_header_gap" : ""}`}>

                    <div className="work_sec no-clickable">

                        <div className="cstm_container">
                            <h2>How it Works</h2>

                            <div className="publish common_lines">Publish once. Be understood everywhere.</div>

                            <div className="grid">

                                <div className="box">
                                    <div className="img">
                                        <img src={`${process.env.PUBLIC_URL}/assets/images/works-1.svg`} alt="" />
                                    </div>
                                    <h3>Add your caption. </h3>
                                </div>

                                <div className="box">
                                    <div className="img">
                                        <img src={`${process.env.PUBLIC_URL}/assets/images/works-2.svg`} alt="" />
                                    </div>
                                    <h3>Refine with AI. </h3>
                                </div>

                                <div className="box">
                                    <div className="img">
                                        <img src={`${process.env.PUBLIC_URL}/assets/images/works-3.svg`} alt="" />
                                    </div>
                                    <h3>Select your primary language. </h3>
                                </div>

                                <div className="box">
                                    <div className="img">
                                        <img src={`${process.env.PUBLIC_URL}/assets/images/works-4.svg`} alt="" />
                                    </div>
                                    <h3>Tap Next to choose how you’d like to share. </h3>
                                </div>

                            </div>

                            <div className="own common_lines">
                                <b>You own your content. </b>AppCap.ai never alters or claims ownership of your original caption.
                            </div>

                            <div className="continue ">
                                <h3>Continue using your normal editing tools. </h3>
                                <p>When you're finished, upload to App</p>
                            </div>

                            <div className="auto">

                                <h3>Automatic language detection is available — or manually choose languages. You stay in control. </h3>

                                <div className="grid">

                                    <div>
                                        <ul className="common_lines">
                                            <li>Copy your Smart Link anywhere </li>
                                            <li>Send via DM </li>
                                            <li>Add to your bio or pinned comment </li>
                                        </ul>
                                        <h4>No subscriptions. No auto-renewals. </h4>
                                        <p>Credits are transparent before publishing. </p>
                                    </div>

                                    <div className="glob" style={{ pointerEvents: "none", cursor: "default" }}>
                                        <h5>Global Boost Mode </h5>
                                        <p>Helps expand global accessibility in one tap. </p>
                                        <p className="btn" style={{ cursor: "default" }}>Enable Global Boost</p>
                                    </div>

                                </div>

                            </div>

                        </div>
                    </div>
                </div>
            </div>

        </>
    );
}

export default HowItWorks;