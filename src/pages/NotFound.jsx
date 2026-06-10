import { Link } from "react-router-dom";
import { useEffect } from "react";
import Seo from "../components/Seo";

function NotFound() {

    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    return (
        <>
            <Seo
                title="404 — Page Not Found"
                description="The page you're looking for doesn't exist. Head back to AppCap.ai to keep going."
                path="/404"
                noindex
            />

            <div
                className="prepare_banner"
                style={{
                    backgroundImage: "url(/assets/images/par_bg.png)",
                    minHeight: "100vh",
                    display: "flex",
                    alignItems: "center",
                    padding: "120px 0 80px"
                }}
            >
                <div className="cstm_container">

                    <div className="grid_box" style={{ alignItems: "center", gap: "60px" }}>

                        <div className="box" style={{ textAlign: "center", maxWidth: "700px", margin: "0 auto" }}>
                            
                            <h1
                                className="animation_text"
                                style={{
                                    fontSize: "clamp(120px, 15vw, 180px)",
                                    lineHeight: "1",
                                    fontWeight: "900",
                                    marginBottom: "20px",
                                    color: "#ffffff"
                                }}
                            >
                                404
                            </h1>

                            <h2
                                className="animation_text"
                                style={{
                                    fontSize: "clamp(2.5rem, 5vw, 3.5rem)",
                                    marginBottom: "16px"
                                }}
                            >
                                Oops! Page Not Found
                            </h2>

                            <p style={{ fontSize: "1.25rem", color: "#e5e7eb", marginBottom: "40px", maxWidth: "500px", marginLeft: "auto", marginRight: "auto" }}>
                                The page you're looking for seems to have wandered off.
                                Don't worry — even the best content sometimes gets lost in translation!
                            </p>

                        </div>

                    </div>
                    
                </div>
            </div>

        </>
    );
}

export default NotFound;