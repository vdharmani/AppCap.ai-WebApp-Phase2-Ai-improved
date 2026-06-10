import { Link } from "react-router-dom";
import Seo from "../components/Seo";

function AboutUs() {
    return (
        <>
            <Seo
                title="About Us"
                description="AppCap.ai is the content preparation layer for global understanding — preparing your captions in 100+ languages across 190+ countries so your content is understood instantly, everywhere."
                path="/about-us"
            />
            <div className="common_bg">

                <div className="main_common_sec">

                    <div className="Terms_conditions no-clickable">

                        <div className="my_container">

                            <div className="set">

                                <h1>About Us</h1>

                                <h3>Who We Are</h3>
                                <p>
                                    AppCap.ai is the content preparation layer for global understanding.
                                </p>

                                <p>
                                    In today’s fast-scrolling world, most content is never fully understood.
                                    Viewers rarely tap “See Translation,” and language barriers quietly limit
                                    reach, engagement, and growth.
                                </p>

                                <p>
                                    AppCap.ai solves this — before your content is ever shared.
                                </p>

                                <h3>What We Do</h3>
                                <p>
                                    AppCap.ai prepares your content for instant global comprehension across
                                    100+ languages and 190+ countries — without changing your original video,
                                    audio, or creative intent.
                                </p>

                                <p>
                                    Using built-in language detection and intelligent caption preparation,
                                    your content is understood at first sight, not after interaction.
                                </p>

                            </div>

                        </div>
                        
                    </div>

                </div>
            </div>
        </>
    );
}

export default AboutUs;