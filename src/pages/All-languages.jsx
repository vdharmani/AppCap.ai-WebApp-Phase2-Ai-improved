import { useState, useEffect } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { useLoader } from "../contexts/LoaderContext";
import apiClient from "../api/apiClient";
import { FEED_LANGUAGES } from "../api/ApiUrl";

function AllLanguages() {
    const navigate = useNavigate();
    const { media_id } = useParams();
    const { showLoader, hideLoader } = useLoader();
    const [translations, setTranslations] = useState([]);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (!media_id) return;

        const fetchLanguages = async () => {
            try {
                showLoader();
                const response = await apiClient.get(`${FEED_LANGUAGES}?media_id=${media_id}`);
                setTranslations(response.data?.data?.translations || []);
            } catch (err) {
                setError("Failed to load languages.");
            } finally {
                hideLoader();
            }
        };

        fetchLanguages();
    }, [media_id]);

    return (
        <>
            <div className="common_bg">
                <div className="main_common_sec">
                    <div className="all_languages">
                        <div className="cstm_container">
                            <div className="set">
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
                                    All Languages
                                </h2>
                                <div className="box">
                                    {error && <p className="error_msg">{error}</p>}
                                    {!error && translations.length === 0 && (
                                        <p className="no_data">No translations available.</p>
                                    )}
                                    {translations.map((item, index) => (
                                        <div className="cont" key={index}>
                                            <h3>{item.language?.language_name}</h3>
                                            <p>{item.description}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}

export default AllLanguages;