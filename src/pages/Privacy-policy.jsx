import { Link } from "react-router-dom";

function HowItWorks() {
    return (
        <>
            <div className="common_bg">
                {/* Common Section Class */}
                <div className="main_common_sec">

                    {/* Privacy Policy */}
                    <div class="Terms_conditions">
                        <div class="my_container">
                            <div class="set">
                                <h1>Privacy Policy</h1>

                                <h3>Last updated: January 2026</h3>
                                <p>Your privacy matters to us.</p>
                                <p>AppCap.ai uses information only to operate and improve core features such as caption optimization,
                                    translation, and accuracy.</p>

                                <p>Your original content is never altered.</p>
                                <p>We do not sell personal data.</p>
                                <p>Content is processed securely and temporarily to deliver results.</p>
                                <p>Anonymous, non-personal data may be used for analytics and feature improvements.</p>
                                <p>You remain in control of your content at all times.</p>

                                <h3>1. Introduction</h3>
                                <p>AppCap.ai (“AppCap.ai,” “we,” “us,” or “our”) is committed to protecting your privacy. This Privacy
                                    Policy explains how information is collected, used, and safeguarded when you use the AppCap.ai
                                    mobile applications, website, and related services.</p>

                                <h3>2. Information We Collect</h3>
                                <p>We collect content you provide for processing captions, titles, and descriptions, as well as limited
                                    anonymous usage data for performance and diagnostics.</p>

                                <h3>3. AI Processing</h3>
                                <p>Content is processed temporarily using AI technologies to generate optimized outputs. AI results are
                                    not guaranteed to be error-free.</p>

                                <h3>4. Data Sharing</h3>
                                <p>We do not sell personal data. Limited data may be shared with trusted infrastructure providers or
                                    when legally required.</p>

                                <h3>5. Data Retention</h3>
                                <p>Content is retained only as long as necessary to deliver services.</p>

                                <h3>Security</h3>
                                <p>We implement reasonable safeguards but cannot guarantee absolute security.</p>

                                <h3>Changes</h3>
                                <p>We may update this policy from time to time.</p>

                                <h3>Contact</h3>
                                <p>For questions, contact <Link to="https://appcap.ai/" target="_blank">AppCap.ai</Link> through official support channels.
                                </p>
                            </div>
                        </div>
                    </div>

                </div>
            </div>



        </>
    );
}

export default HowItWorks;