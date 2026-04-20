import { Link } from "react-router-dom";
import { useState, useEffect, useContext } from "react";
import apiClient from "../api/apiClient";
import { HOME, CREATE_CREDIT_SESSION, CHECK_POSTING_ACCESS } from "../api/ApiUrl";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation } from "swiper/modules";
import { useNavigate } from "react-router-dom";
import { showError, showSuccess } from "../services/toastService";
import { TranslationContext } from "../contexts/TranslationContext";

function Dashboard() {
    const { resetTranslationData } = useContext(TranslationContext);
    const [isBeginning, setIsBeginning] = useState(true);
    const [isEnd, setIsEnd] = useState(false);
    const [showModal, setShowModal] = useState(false);
    const [showCreditModal, setShowCreditModal] = useState(false);
    const [loading, setLoading] = useState(false);
    const [creditAmount, setCreditAmount] = useState(1);
    const [contentType, setContentType] = useState("");
    const [homeData, setHomeData] = useState({
        credits: 0,
        recent_medias: []
    });
    const navigate = useNavigate();

    const PRICE_PER_CREDIT = 4.99;

    useEffect(() => {
        const getHomeData = async () => {
            try {
                await resetTranslationData();
                localStorage.removeItem("translationResult");
                const response = await apiClient.get(HOME);
                if (response.data.code === 200) {
                    setHomeData(response.data.data);
                }
            } catch (error) {
                console.error("Failed to fetch home data", error);
            }
        };
        getHomeData();
    }, []);

    const handleContinue = () => {
        if (contentType === "video") {
            navigate("/upload-video");
        } else if (contentType === "music") {
            navigate("/upload-music");
        } else {
            alert("Please select a content type");
        }
    };

    const checkPostingAccess = async () => {
        try {
            const res = await apiClient.get(CHECK_POSTING_ACCESS);
            if (res.data.code === 200) {
                if (res.data.allowed) {
                    return true;
                } else {
                    showError(res.data.message || "Access denied");
                    return false;
                }
            } else {
                showError("Something went wrong");
                return false;
            }
        } catch (error) {
            console.error("Access check failed:", error);
            showError("Server error");
            return false;
        }
    };

    const handleCheckout = async () => {
        const credits = Number(creditAmount);
        if (!credits || credits < 1) {
             showError("Please enter a valid amount");
              return false;
        }

        if (credits > 20) {
             showError("You can purchase maximum 20 credits at a time");
             return false;
        }


        setLoading(true);
        try {
            const intentRes = await apiClient.post(CREATE_CREDIT_SESSION, {
                credits,
                currency: 'usd'
            });

            if (intentRes.data?.url) {
                window.location.href = intentRes.data.url;
            }

        } catch (error) {
            console.error("Checkout error:", error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <div className="common_bg">
                {/* Common Section Class */}
                <div className="main_common_sec">

                    {/* Dashboard */}
                    <div className="dashboard_sec">
                        <div className="cstm_container">
                            <div className="box">
                                <div className="flex_box">
                                    <h3><span>Available Credit</span>{homeData.credits}</h3>
                                    <button onClick={() => setShowCreditModal(true)}>
                                        <i className="bi bi-plus-lg"></i> Buy Credit
                                    </button>
                                </div>
                            </div>
                            <h2>Write or Copy Paste your Caption</h2>
                            <div className="grid_box">
                                { /* <div className="set" onClick={() => setShowModal(true)}> */}
                                <div
                                    className="set"
                                    onClick={async () => {
                                        const allowed = await checkPostingAccess();
                                        if (allowed) {
                                            setShowModal(true);
                                        }
                                    }}
                                >
                                    <div className="icon">
                                        <img src={`${process.env.PUBLIC_URL}/assets/images/video-icon.svg`} alt="Icon" />
                                    </div>
                                    <div className="cont">
                                        <h3>Upload Video or Music</h3>
                                        <p>Use your video as reference — captions only are translated.</p>
                                    </div>
                                </div>

                                <div
                                    className="set"
                                    onClick={async () => {
                                        const allowed = await checkPostingAccess();
                                        if (allowed) {
                                            navigate("/upload-photo");
                                        }
                                    }}
                                >
                                    <div className="icon">
                                        <img src={`${process.env.PUBLIC_URL}/assets/images/camera-icon.svg`} alt="Icon" />
                                    </div>
                                    <div className="cont">
                                        <h3>Translate Photo</h3>
                                        <p>OCR text only. Original image unchanged.</p>
                                    </div>
                                </div>

                            </div>
                        </div>
                    </div>

                    {/* Recent Projects */}
                    <div className="recent_projects">
                        <div className="cstm_container">
                            <h3>Recent Projects
                                {homeData?.recent_medias?.length > 5 && (
                                    <Link to="/all-category">See All</Link>
                                )}
                            </h3>

                            <div style={{ position: 'relative' }}>
                                <Swiper
                                    modules={[Navigation]}
                                    navigation={true}
                                    loop={false}
                                    spaceBetween={20}
                                    slidesPerView={5}
                                    onSwiper={(swiper) => {
                                        setIsBeginning(swiper.isBeginning);
                                        setIsEnd(swiper.isEnd);
                                    }}
                                    onSlideChange={(swiper) => {
                                        setIsBeginning(swiper.isBeginning);
                                        setIsEnd(swiper.isEnd);
                                    }}
                                    breakpoints={{
                                        320: {
                                            slidesPerView: 1,
                                        },
                                        481: {
                                            slidesPerView: 2,
                                        },
                                        768: {
                                            slidesPerView: 3,
                                        },
                                        992: {
                                            slidesPerView: 5,
                                        },
                                    }}
                                >
                                    {homeData.recent_medias.map((item) => (
                                        <SwiperSlide key={item.id}>
                                            <Link to={`/single-detail/${item.id}`} className="box">
                                                <div className="img">
                                                    {item.media_type === 'image' && (
                                                        <img
                                                            src={item.media_url || item.thumbnail || `${process.env.PUBLIC_URL}/images/default-thumbnail.jpg`}
                                                            alt="image"
                                                        />
                                                    )}

                                                    {item.media_type === 'video' && (
                                                        <>
                                                            <img
                                                                src={item.thumbnail || `${process.env.PUBLIC_URL}/images/default-thumbnail.jpg`}
                                                                alt="video thumbnail"
                                                            />
                                                            {item.video_duration && item.video_duration !== "00" && (
                                                                <span className="duration">{item.video_duration}s</span>
                                                            )}
                                                        </>
                                                    )}

                                                    {item.media_type === 'music' && (
                                                        <>
                                                            <img
                                                                src={item.thumbnail || item.media_url || `${process.env.PUBLIC_URL}/images/music-placeholder.jpg`}
                                                                alt="music thumbnail"
                                                            />
                                                            {item.video_duration && item.video_duration !== "00" && (
                                                                <span className="duration">{item.video_duration}s</span>
                                                            )}
                                                        </>
                                                    )}
                                                </div>
                                                <h4>{item.original?.description || item.description || "No Description"}</h4>

                                                {item.media_type === 'music' && item.original?.artist_name && (
                                                    <p className="artist-name">{item.original.artist_name}</p>
                                                )}
                                            </Link>
                                        </SwiperSlide>
                                    ))}
                                </Swiper>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Upload Video Modal */}
            {showModal && (
                <div className="modal-backdrop" onClick={() => setShowModal(false)}>

                    <div className="modal-box" onClick={(e) => e.stopPropagation()} >
                        <div className="content_popup">
                            <h3>Content Type <span onClick={() => setShowModal(false)}><i class="bi bi-x-lg"></i></span></h3>
                            <div class="box">
                                <label for="exampleRadios1">
                                    <div className="flex_box">
                                        <div className="icon">
                                            <img src={`${process.env.PUBLIC_URL}/assets/images/v-1.svg`} alt="icon" />
                                        </div>
                                        <div className="cont">
                                            <h4>Standard Video</h4>
                                            <p>Turn your videos into global content—captions instantly
                                                ready in 100+ languages.</p>
                                        </div>
                                    </div>
                                    <div>
                                        <input class="form-check-input" type="radio" name="exampleRadios" id="exampleRadios1" value="video"
                                            onChange={(e) => setContentType(e.target.value)} />
                                    </div>
                                </label>
                            </div>

                            <div class="box">
                                <label for="exampleRadios2">
                                    <div className="flex_box">
                                        <div className="icon">
                                            <img src={`${process.env.PUBLIC_URL}/assets/images/m-1.svg`} alt="icon" />
                                        </div>
                                        <div className="cont">
                                            <h4>Music Release</h4>
                                            <p>Drop your music worldwide—captions prepared for fans
                                                across 100+ languages.</p>
                                        </div>
                                    </div>
                                    <div>
                                        <input class="form-check-input" type="radio" name="exampleRadios" id="exampleRadios2"
                                            value="music" onChange={(e) => setContentType(e.target.value)} />
                                    </div>
                                </label>
                            </div>

                            {/*<Link to="/upload-video" className="btn" >Continue</Link>*/}
                            <button className="btn" onClick={handleContinue}>
                                Continue
                            </button>
                            {/* <button className="close-btn" onClick={() => setShowModal(false)} >Continue </button> */}
                        </div>
                    </div>

                </div>
            )}

            {/* Buy Credits Modal */}
            {showCreditModal && (
                <div
                    className="modal-backdrop"
                    onClick={() => setShowCreditModal(false)}
                >
                    <div
                        className="modal-box"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="content_popup">

                            <h3>
                                Buy Credits
                                <span onClick={() => setShowCreditModal(false)}>
                                    <i className="bi bi-x-lg"></i>
                                </span>
                            </h3>

                            <div className="credit_box">

                                <div className="form-group">
                                    <label>Select Credit</label>
                                    <input type="tel"
                                        className="form-control"
                                        placeholder="Enter Credit Amount"
                                        value={creditAmount}
                                        maxLength={10}
                                        inputMode="numeric"
                                        onChange={(e) => {
                                            const value = e.target.value;

                                            if (/^\d{0,10}$/.test(value)) {
                                                // allow only up to 20
                                                if (Number(value) <= 20 || value === "") {
                                                    setCreditAmount(value);
                                                } else {
                                                    setCreditAmount("20");
                                                }
                                            }
                                        }}
                                        min="1" />
                                </div>

                                <div className="order_summery">
                                    <h4>Order Summary</h4>
                                    <h5>Total Credits <span>{creditAmount} Credits</span></h5>
                                    <h5>Price<span>${(creditAmount * PRICE_PER_CREDIT).toFixed(2)}</span></h5>
                                    <h6>Total Amount <span>${(creditAmount * PRICE_PER_CREDIT).toFixed(2)}</span></h6>
                                    {/*<button className="btn">Pay Now</button>*/}
                                    <button
                                        className="btn"
                                        onClick={handleCheckout}
                                        disabled={loading}
                                    >
                                        {loading ? "Processing..." : "Pay Now"}
                                    </button>
                                </div>
                                
                            </div>

                        </div>
                    </div>
                </div>
            )}
        </>

    );
}

export default Dashboard;