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
    const [showWelcomeModal, setShowWelcomeModal] = useState(false);
    const [contentType, setContentType] = useState("");
    const [homeData, setHomeData] = useState({
        credits: 0,
        long_video_credits: 0,
        plan_id: 0,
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
                if (response?.data?.code === 200) {
                    const data = response.data.data;
                    setHomeData(data);
                    if (data?.is_first_login) {
                        setShowWelcomeModal(true);
                    }
                }
            } catch (error) {
                // Home data fetch failure is non-fatal; dashboard still renders
            }
        };
        getHomeData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
            showError(error.message || "Access check failed");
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

            const checkoutUrl = intentRes.data?.url;
            if (checkoutUrl && checkoutUrl.startsWith("https://checkout.stripe.com/")) {
                window.location.href = checkoutUrl;
            } else if (checkoutUrl) {
                showError("Invalid checkout URL. Please try again.");
            }

        } catch (error) {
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

                            {homeData.long_video_credits > 0 && (
                                <div className="package_box">
                                    <img src={`${process.env.PUBLIC_URL}/assets/images/alert-icon.svg`} alt="Icon" />
                                    Your 30-minute upload is available
                                </div>
                            )}

                            {homeData.plan_id !== 0 && (
                                <div className="package_box">
                                    <img src={`${process.env.PUBLIC_URL}/assets/images/crown-icon.svg`} alt="Icon" />
                                    {homeData.plan_id === 1 && "Day Package Plan Active"}
                                    {homeData.plan_id === 2 && "Weekly Package Plan Active"}
                                    {homeData.plan_id === 3 && "Monthly Package Plan Active"}
                                </div>
                            )}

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
                                    <Link to="/all-projects">See All</Link>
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

            {/* Welcome Modal */}
            {showWelcomeModal && (
                <div
                    className="modal-backdrop"
                    onClick={() => setShowWelcomeModal(false)}
                    style={{
                        position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.75)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        zIndex: 1000, padding: '20px', fontFamily: "'Poppins', sans-serif"
                    }}
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        style={{
                            backgroundColor: '#111114', borderRadius: '16px',
                            border: '1px solid #1C1C1F', maxWidth: '580px', width: '100%',
                            overflowY: 'auto', position: 'relative'
                        }}
                    >
                        {/* Close Button */}
                        <button
                            onClick={() => setShowWelcomeModal(false)}
                            style={{
                                position: 'absolute', top: '16px', right: '16px',
                                background: 'none', border: 'none', color: '#A4A4A4',
                                fontSize: '18px', cursor: 'pointer', lineHeight: 1, padding: '4px'
                            }}
                        >
                            <i className="bi bi-x-lg"></i>
                        </button>

                        <div style={{ padding: '40px 30px', textAlign: 'center' }}>

                            {/* Logo */}
                            <h1 style={{ color: '#ffffff', margin: 0, fontSize: '34px', fontWeight: 700 }}>
                                App<span style={{ color: '#0033CC' }}>Cap</span>.ai
                            </h1>
                            <p style={{
                                color: '#A4A4A4', fontSize: '12px', fontWeight: 300,
                                margin: '10px 0 25px 0', textTransform: 'uppercase', letterSpacing: '1px'
                            }}>
                                Design to help Content Travel Globally
                            </p>

                            {/* Icon */}
                            <div style={{ marginBottom: '20px' }}>
                                <svg width="74" height="74" viewBox="0 0 74 74" style={{ borderRadius: '12px', display: 'inline-block' }} fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <rect width="74" height="74" rx="16" fill="#0033CC" fillOpacity="0.2" />
                                    <path d="M34.2404 26.4349C33.977 26.1722 33.6518 25.9801 33.2946 25.8763C32.9375 25.7725 32.5599 25.7603 32.1968 25.8409C31.8337 25.9215 31.4968 26.0922 31.217 26.3374C30.9373 26.5825 30.7238 26.8942 30.5963 27.2436L23.2395 47.4793C23.1187 47.813 23.0796 48.1708 23.1257 48.5227C23.1718 48.8747 23.3016 49.2104 23.5042 49.5017C23.7069 49.7931 23.9765 50.0316 24.2904 50.1972C24.6043 50.3628 24.9533 50.4507 25.3082 50.4534C25.5695 50.4517 25.8285 50.4042 26.0735 50.3133L46.3078 42.9551C46.6573 42.8277 46.9691 42.6144 47.2144 42.3347C47.4597 42.0551 47.6306 41.7181 47.7114 41.355C47.7921 40.9919 47.78 40.6143 47.6763 40.257C47.5726 39.8998 47.3806 39.5745 47.1179 39.311L34.2404 26.4349ZM33.0729 45.3854L28.1674 40.4799L30.0119 35.4049L38.1479 43.5409L33.0729 45.3854ZM25.3643 48.1885L27.3265 42.8051L30.7533 46.2319L25.3643 48.1885ZM40.4787 42.6944L30.8584 33.0741L32.6805 28.0467L45.4949 40.8611L40.4787 42.6944ZM41.0394 29.1497C41.0604 28.3917 41.244 27.647 41.5776 26.9661C42.3204 25.4818 43.722 24.6647 45.5244 24.6647C46.4634 24.6647 47.0661 24.3437 47.4375 23.6542C47.6331 23.2684 47.7453 22.8458 47.7669 22.4138C47.768 22.1164 47.8872 21.8317 48.0983 21.6222C48.3093 21.4127 48.595 21.2956 48.8923 21.2967C49.1897 21.2978 49.4745 21.417 49.6839 21.6281C49.8934 21.8392 50.0105 22.1248 50.0094 22.4222C50.0094 24.2246 48.8152 26.9072 45.5244 26.9072C44.5853 26.9072 43.9827 27.2281 43.6112 27.9177C43.4157 28.3035 43.3034 28.7261 43.2819 29.1581C43.2813 29.3053 43.2518 29.451 43.1949 29.5869C43.1381 29.7227 43.055 29.846 42.9505 29.9497C42.846 30.0534 42.7221 30.1356 42.5858 30.1914C42.4496 30.2472 42.3037 30.2757 42.1564 30.2751C42.0092 30.2746 41.8635 30.245 41.7277 30.1882C41.5918 30.1313 41.4685 30.0483 41.3648 29.9438C41.2611 29.8393 41.179 29.7153 41.1231 29.5791C41.0673 29.4428 41.0388 29.2969 41.0394 29.1497ZM37.6756 24.6647V21.3009C37.6756 21.0036 37.7938 20.7184 38.004 20.5081C38.2143 20.2978 38.4995 20.1797 38.7969 20.1797C39.0942 20.1797 39.3794 20.2978 39.5897 20.5081C39.8 20.7184 39.9181 21.0036 39.9181 21.3009V24.6647C39.9181 24.9621 39.8 25.2473 39.5897 25.4575C39.3794 25.6678 39.0942 25.7859 38.7969 25.7859C38.4995 25.7859 38.2143 25.6678 38.004 25.4575C37.7938 25.2473 37.6756 24.9621 37.6756 24.6647ZM51.9239 36.2052C52.028 36.3093 52.1105 36.433 52.1668 36.5691C52.2231 36.7051 52.252 36.851 52.252 36.9982C52.2519 37.1455 52.2229 37.2913 52.1665 37.4273C52.11 37.5634 52.0274 37.6869 51.9232 37.791C51.819 37.8951 51.6954 37.9776 51.5593 38.0339C51.4232 38.0902 51.2774 38.1192 51.1301 38.1191C50.9829 38.119 50.8371 38.09 50.701 38.0336C50.565 37.9772 50.4414 37.8945 50.3373 37.7903L48.0948 35.5478C47.8844 35.3374 47.7662 35.0521 47.7662 34.7545C47.7662 34.457 47.8844 34.1716 48.0948 33.9613C48.3052 33.7509 48.5906 33.6327 48.8881 33.6327C49.1857 33.6327 49.471 33.7509 49.6814 33.9613L51.9239 36.2052ZM52.6065 30.2135L49.2427 31.3347C48.9606 31.4288 48.6526 31.4069 48.3866 31.2739C48.1207 31.1409 47.9184 30.9077 47.8243 30.6255C47.7303 30.3434 47.7522 30.0355 47.8852 29.7695C48.0182 29.5035 48.2514 29.3012 48.5335 29.2072L51.8973 28.0859C52.1794 27.9919 52.4873 28.0137 52.7533 28.1467C53.0193 28.2797 53.2216 28.513 53.3157 28.7951C53.4097 29.0772 53.3878 29.3852 53.2548 29.6512C53.1218 29.9172 52.8886 30.1194 52.6065 30.2135Z" fill="#0033CC" />
                                </svg>
                            </div>

                            {/* Heading */}
                            <h2 style={{
                                color: '#ffffff', fontSize: '34px', fontWeight: 600,
                                lineHeight: '44px', textTransform: 'capitalize', margin: '0 0 20px 0'
                            }}>
                                Welcome to the future of content, Alex!
                            </h2>

                            {/* Subtext */}
                            <p style={{ color: '#aaaaaa', fontSize: '16px', lineHeight: '29px', margin: '0 10px 22px 22px' }}>
                                We're thrilled to have you here. You've just joined a community of 50,000+ creators
                                using AI to break language barriers and go viral globally.
                            </p>

                            {/* Feature Cards */}
                            <div style={{ display: 'flex', gap: '12px' }}>

                                {/* AI Translation */}
                                <div style={{
                                    flex: 1, backgroundColor: '#1c1c1e', borderRadius: '12px',
                                    padding: '16px 12px', textAlign: 'center', border: '1px solid #2c2c2e'
                                }}>
                                    <svg width="40" height="40" style={{ marginBottom: '7px' }} viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
                                        <rect width="40" height="40" rx="9" fill="#0033CC" fillOpacity="0.2" />
                                        <path d="M31.1703 27.9144L25.9203 17.4144C25.858 17.2898 25.7623 17.1851 25.6438 17.1119C25.5253 17.0386 25.3888 16.9999 25.2495 16.9999C25.1103 16.9999 24.9737 17.0386 24.8553 17.1119C24.7368 17.1851 24.641 17.2898 24.5787 17.4144L22.5434 21.4859C20.9481 21.3962 19.4131 20.8452 18.125 19.8997C19.6363 18.2857 20.552 16.2046 20.7209 14H23C23.1989 14 23.3897 13.921 23.5303 13.7803C23.671 13.6397 23.75 13.4489 23.75 13.25C23.75 13.0511 23.671 12.8603 23.5303 12.7197C23.3897 12.579 23.1989 12.5 23 12.5H17.75V11C17.75 10.8011 17.671 10.6103 17.5303 10.4697C17.3897 10.329 17.1989 10.25 17 10.25C16.8011 10.25 16.6103 10.329 16.4697 10.4697C16.329 10.6103 16.25 10.8011 16.25 11V12.5H11C10.8011 12.5 10.6103 12.579 10.4697 12.7197C10.329 12.8603 10.25 13.0511 10.25 13.25C10.25 13.4489 10.329 13.6397 10.4697 13.7803C10.6103 13.921 10.8011 14 11 14H19.2153C19.0483 15.8381 18.268 17.5667 17 18.9078C16.2098 18.0741 15.6031 17.0841 15.2188 16.0016C15.1871 15.9071 15.1371 15.8199 15.0714 15.745C15.0057 15.6702 14.9258 15.6091 14.8363 15.5654C14.7468 15.5218 14.6495 15.4964 14.55 15.4907C14.4506 15.4851 14.351 15.4993 14.2572 15.5326C14.1633 15.5658 14.077 15.6174 14.0032 15.6844C13.9295 15.7513 13.8699 15.8323 13.8278 15.9226C13.7857 16.0128 13.762 16.1106 13.7581 16.2101C13.7542 16.3096 13.7701 16.4089 13.805 16.5022C14.2524 17.7677 14.9573 18.9267 15.875 19.9062C14.462 20.9446 12.7535 21.5031 11 21.5C10.8011 21.5 10.6103 21.579 10.4697 21.7197C10.329 21.8603 10.25 22.0511 10.25 22.25C10.25 22.4489 10.329 22.6397 10.4697 22.7803C10.6103 22.921 10.8011 23 11 23C13.1756 23.0024 15.2887 22.2734 17 20.93C18.3965 22.0211 20.0635 22.7117 21.8225 22.9278L19.3287 27.9144C19.2847 28.0025 19.2584 28.0984 19.2514 28.1966C19.2444 28.2949 19.2568 28.3935 19.2879 28.487C19.3507 28.6757 19.486 28.8318 19.6639 28.9208C19.8418 29.0098 20.0478 29.0245 20.2365 28.9616C20.4253 28.8988 20.5813 28.7635 20.6703 28.5856L21.9631 26H28.5359L29.8288 28.5856C29.8911 28.7102 29.9869 28.815 30.1055 28.8882C30.2241 28.9614 30.3607 29.0001 30.5 29C30.6278 28.9999 30.7535 28.9672 30.8651 28.9049C30.9768 28.8426 31.0706 28.7528 31.1378 28.644C31.2049 28.5353 31.2432 28.4111 31.2489 28.2834C31.2546 28.1557 31.2275 28.0287 31.1703 27.9144ZM22.7131 24.5L25.25 19.4272L27.7859 24.5H22.7131Z" fill="#0033CC" />
                                    </svg>
                                    <div style={{ color: '#ffffff', fontSize: '12px', fontWeight: 500, marginBottom: '5px', letterSpacing: '1px' }}>AI TRANSLATION</div>
                                    <div style={{ color: '#A4A4A4', fontSize: '10px' }}>Translate your videos into 40+ languages</div>
                                </div>

                                {/* Automation */}
                                <div style={{
                                    flex: 1, backgroundColor: '#1c1c1e', borderRadius: '12px',
                                    padding: '16px 12px', textAlign: 'center', border: '1px solid #2c2c2e'
                                }}>
                                    <svg width="40" height="40" style={{ marginBottom: '7px' }} viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
                                        <rect width="40" height="40" rx="9" fill="#0033CC" fillOpacity="0.2" />
                                        <path d="M28.2303 19.0786C28.2019 18.9584 28.1443 18.847 28.0625 18.7545C27.9807 18.6619 27.8774 18.591 27.7616 18.548L22.3607 16.522L23.735 9.64734C23.7662 9.48761 23.7445 9.32209 23.6733 9.17576C23.6021 9.02943 23.4852 8.91022 23.3403 8.83614C23.1954 8.76205 23.0304 8.7371 22.8701 8.76505C22.7097 8.793 22.5629 8.87234 22.4516 8.99109L11.9516 20.2411C11.8663 20.3309 11.8046 20.4405 11.772 20.5601C11.7394 20.6796 11.737 20.8053 11.7648 20.926C11.7927 21.0467 11.85 21.1587 11.9317 21.2518C12.0133 21.345 12.1168 21.4164 12.2328 21.4598L17.6357 23.4858L16.265 30.353C16.2339 30.5127 16.2556 30.6782 16.3268 30.8245C16.398 30.9709 16.5149 31.0901 16.6597 31.1642C16.8046 31.2382 16.9697 31.2632 17.13 31.2352C17.2903 31.2073 17.4372 31.128 17.5485 31.0092L28.0485 19.7592C28.1322 19.6693 28.1926 19.5603 28.2243 19.4416C28.256 19.3229 28.2581 19.1983 28.2303 19.0786ZM18.2535 28.0626L19.235 23.152C19.2702 22.9779 19.2423 22.7969 19.1565 22.6413C19.0706 22.4858 18.9324 22.3658 18.7663 22.3026L13.8125 20.4417L21.7457 11.9423L20.765 16.853C20.7299 17.0271 20.7577 17.2081 20.8436 17.3636C20.9294 17.5192 21.0677 17.6392 21.2338 17.7023L26.1838 19.5586L18.2535 28.0626Z" fill="#0033CC" />
                                    </svg>
                                    <div style={{ color: '#ffffff', fontSize: '12px', fontWeight: 500, marginBottom: '5px', letterSpacing: '1px' }}>AUTOMATION</div>
                                    <div style={{ color: '#A4A4A4', fontSize: '10px' }}>Auto-generate captions, tags, and clips</div>
                                </div>

                                {/* Growth Tools */}
                                <div style={{
                                    flex: 1, backgroundColor: '#1c1c1e', borderRadius: '12px',
                                    padding: '16px 12px', textAlign: 'center', border: '1px solid #2c2c2e'
                                }}>
                                    <svg width="40" height="40" style={{ marginBottom: '7px' }} viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
                                        <rect width="40" height="40" rx="9" fill="#0033CC" fillOpacity="0.2" />
                                        <path d="M30.4999 13.25V19.25C30.4999 19.4489 30.4209 19.6397 30.2803 19.7803C30.1396 19.921 29.9488 20 29.7499 20C29.551 20 29.3603 19.921 29.2196 19.7803C29.0789 19.6397 28.9999 19.4489 28.9999 19.25V15.0603L21.2806 22.7806C21.2109 22.8504 21.1282 22.9057 21.0371 22.9434C20.9461 22.9812 20.8485 23.0006 20.7499 23.0006C20.6514 23.0006 20.5538 22.9812 20.4627 22.9434C20.3717 22.9057 20.289 22.8504 20.2193 22.7806L16.9999 19.5603L10.7806 25.7806C10.6398 25.9214 10.449 26.0004 10.2499 26.0004C10.0509 26.0004 9.86003 25.9214 9.7193 25.7806C9.57857 25.6399 9.49951 25.449 9.49951 25.25C9.49951 25.051 9.57857 24.8601 9.7193 24.7194L16.4693 17.9694C16.539 17.8996 16.6217 17.8443 16.7127 17.8066C16.8038 17.7688 16.9014 17.7494 16.9999 17.7494C17.0985 17.7494 17.1961 17.7688 17.2871 17.8066C17.3782 17.8443 17.4609 17.8996 17.5306 17.9694L20.7499 21.1897L27.9396 14H23.7499C23.551 14 23.3603 13.921 23.2196 13.7803C23.0789 13.6397 22.9999 13.4489 22.9999 13.25C22.9999 13.0511 23.0789 12.8603 23.2196 12.7197C23.3603 12.579 23.551 12.5 23.7499 12.5H29.7499C29.9488 12.5 30.1396 12.579 30.2803 12.7197C30.4209 12.8603 30.4999 13.0511 30.4999 13.25Z" fill="#0033CC" />
                                    </svg>
                                    <div style={{ color: '#ffffff', fontSize: '12px', fontWeight: 500, marginBottom: '5px', letterSpacing: '1px' }}>GROWTH TOOLS</div>
                                    <div style={{ color: '#A4A4A4', fontSize: '10px' }}>Analyze trends and optimize timing</div>
                                </div>

                            </div>

                            {/* Get Started Button */}
                            <button
                                onClick={() => setShowWelcomeModal(false)}
                                style={{
                                    marginTop: '28px', padding: '14px 40px', backgroundColor: '#0033CC',
                                    color: '#ffffff', border: 'none', borderRadius: '10px',
                                    fontSize: '16px', fontWeight: 600, cursor: 'pointer',
                                    fontFamily: "'Poppins', sans-serif", width: '100%'
                                }}
                            >
                                Get Started
                            </button>

                        </div>
                    </div>
                </div>
            )}

        </>
    );
}

export default Dashboard;