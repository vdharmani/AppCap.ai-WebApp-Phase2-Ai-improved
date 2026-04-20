import { Link } from "react-router-dom";

function HowItWorks() {
    return (
        <>
            <div className="common_bg">
                {/* Common Section Class */}
                <div className="main_common_sec">

                    {/* <!-- How It Works --> */}
                    <div class="work_sec">
                        <div class="cstm_container">
                            <h2>How it Works</h2>
                            <div class="publish common_lines">Publish once. Be understood everywhere.</div>
                            <div class="grid">
                                <div class="box">
                                    <div class="img">
                                        <img src={`${process.env.PUBLIC_URL}/assets/images/works-1.svg`} alt="" />
                                    </div>
                                    <h3>Add your caption. </h3>
                                </div>

                                <div class="box">
                                    <div class="img">
                                        <img src={`${process.env.PUBLIC_URL}/assets/images/works-2.svg`} alt="" />
                                    </div>
                                    <h3>Refine with AI. </h3>
                                </div>

                                <div class="box">
                                    <div class="img">
                                        <img src={`${process.env.PUBLIC_URL}/assets/images/works-3.svg`} alt="" />
                                    </div>
                                    <h3>Select your primary language. </h3>
                                </div>

                                <div class="box">
                                    <div class="img">
                                        <img src={`${process.env.PUBLIC_URL}/assets/images/works-4.svg`} alt="" />
                                    </div>
                                    <h3>Tap Next to choose how you’d like to share. </h3>
                                </div>
                            </div>

                            <div class="own common_lines">
                                <b>You own your content. </b>AppCap.ai never alters or claims ownership of your original caption.
                            </div>

                            <div class="continue ">
                                <h3>Continue using your normal editing tools. </h3>
                                <p>When you're finished, upload to App</p>
                            </div>

                            <div class="auto">
                                <h3>Automatic language detection is available — or manually choose languages. You stay in control. </h3>
                                <div class="grid">
                                    <div>
                                        <ul class="common_lines">
                                            <li>Copy your Smart Link anywhere </li>
                                            <li>Send via DM </li>
                                            <li>Add to your bio or pinned comment </li>
                                        </ul>
                                        <h4>No subscriptions. No auto-renewals. </h4>
                                        <p>Credits are transparent before publishing. </p>
                                    </div>
                                    <div class="glob">
                                        <h5>Global Boost Mode </h5>
                                        <p>Helps expand global accessibility in one tap. </p>
                                        <p class="btn">Enable Global Boost</p>
                                    </div>
                                </div>
                            </div>

                            {/* <div className="support">
                                <Link to="/contact-us" className="btn">
                                    Contact Support
                                </Link>
                            </div> */}

                            {/* <div class="hw-footer">
                                <p> Instagram, TikTok, YouTube, Facebook, WhatsApp, and iMessage are trademarks of their respective
                                    owners.</p>
                                <p>AppCap.ai is not affiliated with or endorsed by these companies. </p>
                            </div> */}

                        </div>
                    </div>
                </div>
            </div>

        </>
    );
}

export default HowItWorks;