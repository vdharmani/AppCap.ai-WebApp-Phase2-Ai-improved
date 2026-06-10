import { Link } from "react-router-dom";

function Footer() {
    return (
        <>
            <footer id="Footer">
                <div class="my_container">
                    <div class="set">
                        <div class="grid_box">

                            <div class="logo_sec">
                                <img class="logo" src={`${process.env.PUBLIC_URL}/assets/images/logo.svg`} alt="logo" />
                                {/* <p>Made for creators everywhere</p> */}
                                {/* <ul class="socail">
                                    <li>
                                        <Link to="/"><img src={`${process.env.PUBLIC_URL}/assets/images/linkedin.svg`} alt="socail" /></Link>
                                    </li>
                                    <li>
                                        <Link to="/"><img src={`${process.env.PUBLIC_URL}/assets/images/instagram.svg`} alt="socail" /></Link>
                                    </li>
                                    <li>
                                        <Link to="/"><img src={`${process.env.PUBLIC_URL}/assets/images/facebook.svg`} alt="socail" /></Link>
                                    </li>
                                    <li>
                                        <Link to="/"><img src={`${process.env.PUBLIC_URL}/assets/images/tiktok.svg`} alt="socail" /></Link>
                                    </li>
                                </ul> */}
                            </div>

                            <div class="menu">
                                <h3>Menu</h3>
                                <ul>
                                    <li> <Link to="/">Home</Link></li>
                                    <li> <a href="/#feature" style={{ textDecoration: "none" }}>Features</a></li>
                                    <li> <Link to="/terms-of-service">Terms & Conditions</Link></li>
                                    <li> <Link to="/privacy-policy">Privacy</Link></li>
                                </ul>
                            </div>

                            <div class="email">
                                <h3>Contact</h3>
                                <div class="gen">
                                    <h4>General: <a
                                        href="https://mail.google.com/mail/?view=cm&fs=1&to=Contact@appcap.ai&su=Hello&body=Hi%20there"
                                        target="_blank">contact@appcap.ai</a>
                                    </h4>
                                    <h4>Support: <a
                                        href="https://mail.google.com/mail/?view=cm&fs=1&to=support@appcap.ai&su=Hello&body=Hi%20there"
                                        target="_blank">support@appcap.ai</a>
                                    </h4>
                                </div>
                            </div>

                            <div class="download_badges">
                                <h3>Get the App</h3>
                                <div style={{ display: "flex", gap: "12px", alignItems: "center", flexWrap: "wrap", marginTop: "12px" }}>
                                    <a
                                        href="https://apps.apple.com/in/app/appcap-ai/id6757603770"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        aria-label="Download AppCap.ai on the App Store"
                                    >
                                        <img
                                            src={`${process.env.PUBLIC_URL}/assets/images/apple.svg`}
                                            alt="Download on the App Store"
                                            height="40"
                                        />
                                    </a>
                                    <a
                                        href="https://play.google.com/store/apps/details?id=com.appcap.ai&hl=en_IN"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        aria-label="Download AppCap.ai on Google Play"
                                    >
                                        <img
                                            src={`${process.env.PUBLIC_URL}/assets/images/google.svg`}
                                            alt="Get it on Google Play"
                                            height="40"
                                        />
                                    </a>
                                </div>
                            </div>

                            {/* <div class="Disclaimer">
                                <h3>Disclaimer</h3>
                                <p>CapCut, InShot, and Filmora are trademarks of their respective owners. AppCap.ai is not
                                    affiliated with or endorsed by these companies.</p>
                            </div> */}

                        </div>

                        <div class="copyright">
                            <p>©2025 Appcap.ai. All rights reserved.</p>
                        </div>

                    </div>
                </div>
            </footer>
        </>
    );
}

export default Footer;