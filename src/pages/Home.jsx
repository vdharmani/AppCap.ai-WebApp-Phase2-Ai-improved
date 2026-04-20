import { Link } from "react-router-dom";
import { useState, useEffect } from "react";
import apiClient from "../api/apiClient";
import { showSuccess, showError } from "../services/toastService";
import { PARTNER_SIGNUP, CREATE_STRIPE_ACCOUNT } from "../api/ApiUrl";
import { useLoader } from "../contexts/LoaderContext";

function Home() {

  const { showLoader, hideLoader } = useLoader();

  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    password: "",
    confirm_password: "",
    organisation: "",
    website_or_social_profile: "",
    country: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [partnerData, setPartnerData] = useState(null);
  const [nameError, setNameError] = useState("");
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [confirmPasswordError, setConfirmPasswordError] = useState("");
  const [websiteError, setWebsiteError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [showDownloadModal, setShowDownloadModal] = useState(false);

  const isFormValid =
    formData.full_name.length >= 3 &&
    formData.full_name.length <= 25 &&
    !nameError &&
    !emailError &&
    !passwordError &&
    !confirmPasswordError &&
    !websiteError &&
    formData.email &&
    formData.password &&
    formData.confirm_password &&
    formData.website_or_social_profile &&
    formData.country;

  // const handleChange = (e) => {
  //     setFormData({
  //         ...formData,
  //         [e.target.name]: e.target.value
  //     });
  // };

  useEffect(() => {
    const saved = localStorage.getItem("partnerForm");
    if (saved) {
      setFormData(JSON.parse(saved));
    }
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    let updated = { ...formData, [name]: value };

    if (name === "full_name") {
      const regex = /^[A-Za-z\s]*$/;
      if (!regex.test(value)) return;
      if (value.length < 3) {
        setNameError("Name must be at least 3 characters");
      } else if (value.length > 25) {
        setNameError("Name must be maximum 25 characters");
      } else {
        setNameError("");
      }
    }

    if (name === "email") {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!value) {
        setEmailError("Enter an email.");
      } else if (!emailRegex.test(value)) {
        setEmailError("Enter a valid email.");
      } else {
        setEmailError("");
      }
    }

    if (name === "password") {
      const noSpaceRegex = /^\S*$/;
      const passwordRegex =
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
      if (!value) {
        setPasswordError("Enter password");
      } else if (!noSpaceRegex.test(value)) {
        setPasswordError("Password should not contain spaces");
      } else if (!passwordRegex.test(value)) {
        setPasswordError(
          "Password must be 8+ chars, include uppercase, lowercase, number & special character",
        );
      } else {
        setPasswordError("");
      }
    }

    if (name === "confirm_password") {
      const noSpaceRegex = /^\S*$/;
      if (!noSpaceRegex.test(value)) {
        setConfirmPasswordError("Password should not contain spaces");
      } else if (value !== formData.password) {
        setConfirmPasswordError("Passwords do not match");
      } else {
        setConfirmPasswordError("");
      }
    }

    if (name === "website_or_social_profile") {
      const noSpaceRegex = /^\S*$/;
      const urlRegex = /^(https?:\/\/)?([\w\d-]+\.)+[\w-]+(\/[\w-./?%&=]*)?$/;
      if (!value) {
        setWebsiteError("Enter website or profile link");
      } else if (!noSpaceRegex.test(value)) {
        setWebsiteError("Link should not contain spaces");
      } else if (!urlRegex.test(value)) {
        setWebsiteError("Enter a valid link");
      } else {
        setWebsiteError("");
      }
    }

    setFormData({
      ...formData,
      [name]: value,
    });

    localStorage.setItem("partnerForm", JSON.stringify(updated));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    showLoader();
    setError("");
    setSuccess("");

    const requiredFields = [
      "full_name",
      "email",
      "password",
      "confirm_password",
      "website_or_social_profile",
      "country",
    ];

    for (let field of requiredFields) {
      if (!formData[field] || formData[field].trim() === "") {
        showError("Please fill all required fields");
        setLoading(false);
        hideLoader();
        return;
      }
    }

    if (formData.password !== formData.confirm_password) {
      showError("Passwords do not match");
      setLoading(false);
      hideLoader();
      return;
    }

    try {
      const response = await apiClient.post(PARTNER_SIGNUP, formData, {
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (response.data?.code === 200 || response.status === 200) {
        showSuccess(response.data?.message || "Profile updated successfully!");
        setPartnerData(response.data?.user_id);
        localStorage.removeItem("partnerForm");
      } else {
        showError(
          response.data?.message || "Something went wrong. Please try again.",
        );
      }
    } catch (err) {
      showError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
      hideLoader();
    }
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const toggleConfirmPasswordVisibility = () => {
    setShowConfirmPassword(!showConfirmPassword);
  };

  const handleStripeConnect = async () => {
    try {
      setLoading(true);
      showLoader();

      const response = await apiClient.post(
        CREATE_STRIPE_ACCOUNT,
        {
          user_id: partnerData,
          email: formData.email,
          full_name: formData.full_name,
        },
        {
          headers: {
            "Content-Type": "application/json",
          },
        },
      );
      console.log("Response:", response.data);
      console.log("Account link URL:", response.data.account_link_url);
      window.location.href = response.data.account_link_url;
    } catch (err) {
      showError("Stripe connection failed");
    } finally {
      setLoading(false);
      hideLoader();
    }
  };

  return (
    <>
      {/* Prepare Your Content */}
      <div
        className="prepare_banner"
        style={{ backgroundImage: "url(/assets/images/par_bg.png)" }}
      >
        <div className="cstm_container">
          <div className="grid_box">
            <div className="box">
              <h1 className="animation_text">Make Your Content Understood </h1>
              <span className="break animation_text">Before You Share</span>
              {/* <h3>Make your message understandable at first sight across
                                <span>100+ languages used in over 190 countries.</span>
                            </h3> */}
              <h3>
                Prepare captions in 100+ languages so anyone can understand your
                content instantly at first sight.
              </h3>

              <div className="button">

                <Link to="/" className="btn" onClick={() => setShowDownloadModal(true)}>
                  Download App
                </Link>

                <a
                  href="https://get.appcap.ai/EFZI/9mwi44fv"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn glass"
                >
                  Prepare Before You Share
                </a>

              </div>

            </div>

            <div className="img">
              <img
                src={`${process.env.PUBLIC_URL}/assets/images/par_img.png`}
                alt="img"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Global Content, Ready in Seconds */}
      <div className="global_ready">
        <div className="cstm_container">
          <div
            className="set"
            style={{ backgroundImage: "url(/assets/images/Global-bg.png)" }}
          >
            <h2>Understanding at First Sight — Not After the Fact</h2>
            <p>
              Most platforms translate content after it’s seen. AppCap.ai
              prepares your captions before you share — so global audiences
              understand instantly.
            </p>
            <div className="img">
              {/* <img src={`${process.env.PUBLIC_URL}/assets/images/gloab-video.png`} alt="" /> */}
              <video autoPlay muted loop playsInline>
                <source
                  src={`${process.env.PUBLIC_URL}/assets/images/hero_video.mp4`}
                  type="video/mp4"
                />
              </video>
            </div>
          </div>
        </div>
      </div>

      {/* How it Works */}
      <div id="Works" className="how_work">
        <div className="cstm_container">
          <h2>Prepare Once. Share Everywhere. </h2>
          <div className="grid_box">
            <div className="box">
              <div className="img">
                <img
                  src={`${process.env.PUBLIC_URL}/assets/images/how-1.svg`}
                  alt="how"
                />
              </div>
              <div className="cont">
                <h3>Upload</h3>
                <p>Add your short video</p>
                <h4>10 sec – 3 min</h4>
                <span className="count">1</span>
              </div>
            </div>

            <div className="box">
              <div className="img">
                <img
                  src={`${process.env.PUBLIC_URL}/assets/images/how-2.svg`}
                  alt="how"
                />
              </div>
              <div className="cont">
                <h3>Add</h3>
                <p>your caption</p>
                <h4>
                  Up to 1,000 <b>characters</b>
                </h4>
                <span className="count">2</span>
              </div>
            </div>

            <div className="box">
              <div className="img">
                <img
                  src={`${process.env.PUBLIC_URL}/assets/images/prepare.svg`}
                  alt="how"
                />
              </div>
              <div className="cont">
                <h3>Prepare</h3>
                <p>Prepare Languages</p>
                <h4>
                  Optimized for <b>global clarity</b>
                </h4>
                <span className="count">3</span>
              </div>
            </div>

            <div className="box">
              <div className="img">
                <img
                  src={`${process.env.PUBLIC_URL}/assets/images/how-3.svg`}
                  alt="how"
                />
              </div>
              <div className="cont">
                <h3>Generate</h3>
                <p>Generate Smart Link</p>
                <h4>Share anywhere </h4>
                <span className="count">4</span>
              </div>
            </div>
          </div>

          <h2>Built for</h2>
          <div className="build_sec">
            <div className="set">
              <img
                src={`${process.env.PUBLIC_URL}/assets/images/b-1.svg`}
                alt="Built"
              />
              <h3>Music Releases</h3>
            </div>

            <div className="set">
              <img
                src={`${process.env.PUBLIC_URL}/assets/images/b-2.svg`}
                alt="Built"
              />
              <h3>Stream Highlights</h3>
            </div>

            <div className="set">
              <img
                src={`${process.env.PUBLIC_URL}/assets/images/b-3.svg`}
                alt="Built"
              />
              <h3>Record Labels</h3>
            </div>

            <div className="set">
              <img
                src={`${process.env.PUBLIC_URL}/assets/images/b-4.svg`}
                alt="Built"
              />
              <h3>Book Authors</h3>
            </div>

            <div className="set">
              <img
                src={`${process.env.PUBLIC_URL}/assets/images/b-5.svg`}
                alt="Built"
              />
              <h3>Sports Highlights</h3>
            </div>

            <div className="set">
              <img
                src={`${process.env.PUBLIC_URL}/assets/images/b-6.svg`}
                alt="Built"
              />
              <h3>Lifestyle Creators</h3>
            </div>
          </div>
        </div>
      </div>

      {/* problem solving */}
      <div className="problem_solving">
        <div className="cstm_container">
          <h2>The Problem with “After-the-Fact” Translation </h2>
          <div className="grid_box">
            <div className="box">
              <h3 class="title">Body </h3>
              <p>
                Global audiences scroll fast — “See Translation” is rarely tapped, leading to missed engagement.
              </p>
            </div>
            <div className="box">
              <h3 class="title">Solution </h3>
              <p>AppCap.ai fixes that before your content is even shared — going beyond platform language and region limitations with built-in detection, unlocking global reach, new fans, and more followers. </p>
            </div>
          </div>
        </div>
      </div>

      {/* feature solving */}
      <div className="feature" id="feature" >
        <div className="cstm_container">
          <h2>Built for Instant Global Understanding </h2>
          <div className="grid_box">
            <div className="box">
              <div className="items">
                <img
                  src={`${process.env.PUBLIC_URL}/assets/images/100-Languages.svg`}
                  alt="icon"
                />
              </div>

              <p>100+ Languages </p>
            </div>
            <div className="box">
              <div className="items">
                <img
                  src={`${process.env.PUBLIC_URL}/assets/images/before-share.svg`}
                  alt="icon"
                />
              </div>
              <p>Before You Share  </p>
            </div>
            <div className="box">
              <div className="items">
                <img
                  src={`${process.env.PUBLIC_URL}/assets/images/ai-line.svg`}
                  alt="icon"
                />
              </div>
              <p>AI-Optimized Clarity  </p>
            </div>
            <div className="box">
              <div className="items">
                <img
                  src={`${process.env.PUBLIC_URL}/assets/images/smart-share.svg`}
                  alt="icon"
                />
              </div>
              <p>Smart Link Sharing  </p>
            </div>
            <div className="box">
              <div className="items">
                <img
                  src={`${process.env.PUBLIC_URL}/assets/images/Secure-View.svg`}
                  alt="icon"
                />
              </div>
              <p>Secure & View-Only  </p>
            </div>
          </div>
        </div>
      </div>

      {/* Where AppCap Fits */}
      <div class="production_sec">
        <div className="cstm_container">
          <h2>Where AppCap Fits</h2>
          <div className="set">
            <div className="box">
              <img
                src={`${process.env.PUBLIC_URL}/assets/images/pro-1.svg`}
                alt="icon"
              />
              <h3>Production</h3>
            </div>
            <div className="box">
              <img
                src={`${process.env.PUBLIC_URL}/assets/images/pro-2.svg`}
                alt="icon"
              />
              <h3>Preparation</h3>
              <span>AppCap.ai</span>
            </div>
            <div className="box">
              <img
                src={`${process.env.PUBLIC_URL}/assets/images/pro-3.svg`}
                alt="icon"
              />
              <h3>Distribution</h3>
            </div>
            <div className="box">
              <img
                src={`${process.env.PUBLIC_URL}/assets/images/pro-4.svg`}
                alt="icon"
              />
              <h3>Promotion</h3>
            </div>
            <div className="box">
              <img
                src={`${process.env.PUBLIC_URL}/assets/images/pro-5.svg`}
                alt="icon"
              />
              <h3>Influencer Amplification</h3>
            </div>
            <div className="box">
              <img
                src={`${process.env.PUBLIC_URL}/assets/images/pro-6.svg`}
                alt="icon"
              />
              <h3>Analytics</h3>
            </div>
          </div>

          {/* Pricing section */}
          <div id="Pricing" className="price_sec">
            <h2>Pricing</h2>
            <div className="grid_box">
              <div className="price_box">
                <h3>1-Day Pass</h3>
                <h4>$12.99</h4>
                <ul>
                  <li>
                    <img
                      src={`${process.env.PUBLIC_URL}/assets/images/check.svg`}
                      alt="check"
                    />
                    Smart link allocation
                  </li>
                  <li>
                    <img
                      src={`${process.env.PUBLIC_URL}/assets/images/check.svg`}
                      alt="check"
                    />
                    Up to 1,000 characters per caption{" "}
                  </li>
                  <li>
                    <img
                      src={`${process.env.PUBLIC_URL}/assets/images/check.svg`}
                      alt="check"
                    />
                    Up to 3 posts per day
                  </li>
                  <li>
                    <img
                      src={`${process.env.PUBLIC_URL}/assets/images/check.svg`}
                      alt="check"
                    />
                    Flat-rate access
                  </li>
                </ul>
                {/* <a href="" className="btn">
                  Get Started
                </a> */}
              </div>

              <div className="price_box active">
                <div className="label">
                  <img
                    src={`${process.env.PUBLIC_URL}/assets/images/most.svg`}
                    alt="Most"
                  />
                  Most Popular
                </div>
                <h3>7-Day Pass</h3>
                <h4>$29.99</h4>
                <ul>
                  <li>
                    <img
                      src={`${process.env.PUBLIC_URL}/assets/images/check.svg`}
                      alt="check"
                    />
                    Smart link allocation
                  </li>
                  <li>
                    <img
                      src={`${process.env.PUBLIC_URL}/assets/images/check.svg`}
                      alt="check"
                    />
                    Up to 1,000 characters per caption{" "}
                  </li>
                  <li>
                    <img
                      src={`${process.env.PUBLIC_URL}/assets/images/check.svg`}
                      alt="check"
                    />
                    Up to 3 posts per day
                  </li>
                  <li>
                    <img
                      src={`${process.env.PUBLIC_URL}/assets/images/check.svg`}
                      alt="check"
                    />
                    Flat-rate access
                  </li>
                </ul>
                {/* <a href="" className="btn">
                  Get Started
                </a> */}
              </div>

              <div className="price_box">
                <h3>30-Day Pass</h3>
                <h4>$149.99</h4>
                <ul>
                  <li>
                    <img
                      src={`${process.env.PUBLIC_URL}/assets/images/check.svg`}
                      alt="check"
                    />
                    Smart link allocation
                  </li>
                  <li>
                    <img
                      src={`${process.env.PUBLIC_URL}/assets/images/check.svg`}
                      alt="check"
                    />
                    Up to 1,000 characters per caption{" "}
                  </li>
                  <li>
                    <img
                      src={`${process.env.PUBLIC_URL}/assets/images/check.svg`}
                      alt="check"
                    />
                    Up to 4 posts per day
                  </li>
                  <li>
                    <img
                      src={`${process.env.PUBLIC_URL}/assets/images/check.svg`}
                      alt="check"
                    />
                    Flat-rate access
                  </li>
                </ul>
                {/* <a href="" className="btn">
                  Get Started
                </a> */}
              </div>
            </div>

            <div className="Add-on">
              <h3>Add-on</h3>
              <h4>
                Additional smart links <b>$4.99 each</b>
              </h4>
              <p>*Platform credit issued for verified service interruptions.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Trust & Security */}
      <div className="Trust_sec">
        <div className="cstm_container">
          <h2>Trust & Security</h2>
          <div className="grid_box">
            <div className="box">
              <img
                src={`${process.env.PUBLIC_URL}/assets/images/tr-1.png`}
                alt="Trust"
              />
              <h3>Secure View-Only Smart Links</h3>
              <p>Your content is protected with secure, view-only access</p>
            </div>
            <div className="box">
              <img
                src={`${process.env.PUBLIC_URL}/assets/images/tr-2.png`}
                alt="Trust"
              />
              <h3>No Integration Required</h3>
              <p>Get started immediately without complex setup</p>
            </div>
            <div className="box">
              <img
                src={`${process.env.PUBLIC_URL}/assets/images/tr-3.png`}
                alt="Trust"
              />
              <h3>Partner-level attribution tracking</h3>
              <p>
                Every feature we make puts creators at the center, giving you
                control, clarity, and fair value.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* AppCap Referral Program */}
      <div className="Referral_program">
        <div className="cstm_container">
          <div className="grid_box">
            <div className="box">
              <h2>AppCap Referral Program</h2>
              <p>
                Partners, creators, and platforms can join the referral program
                and earn revenue by inviting creators to AppCap.
              </p>
              <div className="set">
                <h3 className="title"><img
                  src={`${process.env.PUBLIC_URL}/assets/images/earn-plat.svg`}
                  alt=""
                />

                  Earn as You Grow the Platform</h3>
                <h4>
                  Join the AppCap.ai partner program and earn <b>10%</b>{" "}
                  commission on every referred purchase.
                </h4>
              </div>
              <div className="set">
                <h3 className="title">
                  <img
                    src={`${process.env.PUBLIC_URL}/assets/images/Revenue-icon.svg`}
                    alt=""
                  />
                  Revenue Info
                </h3>
                <h4>
                  Partners earn <b>10%</b> of net revenue from referred
                  customers.
                </h4>
              </div>

              <div className="set">
                <h3 className="title">
                  <img
                    src={`${process.env.PUBLIC_URL}/assets/images/Terms-icon.svg`}
                    alt=""
                  />
                  Terms
                </h3>
                <ul>
                  <li>
                    <i class="bi bi-check-circle"></i>10% revenue share
                  </li>
                  <li>
                    <i class="bi bi-check-circle"></i>90-day pilot program
                  </li>
                  <li>
                    <i class="bi bi-check-circle"></i>30-day cancellation notice
                  </li>
                </ul>
              </div>
            </div>

            <div className="form_box">
              <h3 className="title">
                <img
                  src={`${process.env.PUBLIC_URL}/assets/images/Partner-icon.svg`}
                  alt=""
                />
                Become a Partner
              </h3>
              <form onSubmit={handleSubmit} noValidate>

                <div className="form-group">
                  <label>Name *</label>
                  <input
                    type="text"
                    className="form-control"
                    name="full_name"
                    placeholder="Your full name"
                    value={formData.full_name}
                    onChange={handleChange}
                    disabled={partnerData}
                    required
                  />
                  {nameError && (
                    <p
                      style={{
                        color: "red",
                        fontSize: "17px",
                        marginTop: "5px",
                      }}
                    >
                      {nameError}
                    </p>
                  )}
                </div>

                <div className="form-group">
                  <label>Email *</label>
                  <input
                    type="email"
                    className="form-control"
                    name="email"
                    placeholder="your@email.com"
                    value={formData.email}
                    onChange={handleChange}
                    disabled={partnerData}
                    required
                  />
                  {emailError && (
                    <p
                      style={{
                        color: "red",
                        fontSize: "17px",
                        marginTop: "5px",
                      }}
                    >
                      {emailError}
                    </p>
                  )}
                </div>

                {/* <div className="form-group">
                                    <label>Password *</label>
                                    <input
                                        type="password"
                                        name="password"
                                        className="form-control"
                                        placeholder="Enter password"
                                        value={formData.password}
                                        onChange={handleChange}
                                        disabled={partnerData}
                                        required
                                    />
                                    {passwordError && (
                                        <p style={{ color: "red", fontSize: "17px", marginTop: "5px" }}>
                                            {passwordError}
                                        </p>
                                    )}
                                </div> */}

                {/* <div className="form-group">
                                    <label>Confirm Password *</label>
                                    <input
                                        type="password"
                                        name="confirm_password"
                                        className="form-control"
                                        placeholder="Confirm password"
                                        value={formData.confirm_password}
                                        onChange={handleChange}
                                        disabled={partnerData}
                                        required
                                    />
                                    {confirmPasswordError && (
                                        <p style={{ color: "red", fontSize: "17px", marginTop: "5px" }}>
                                            {confirmPasswordError}
                                        </p>
                                    )}
                                </div> */}

                <div className="form-group">
                  <label>Password *</label>
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    className="form-control"
                    placeholder="Enter password"
                    value={formData.password}
                    onChange={handleChange}
                    onKeyDown={(e) => {
                      if (e.key === " ") e.preventDefault();
                    }}
                    disabled={partnerData}
                    required
                  />
                  <span
                    className="eye"
                    onClick={
                      !partnerData ? togglePasswordVisibility : undefined
                    }
                    style={{ cursor: partnerData ? "not-allowed" : "pointer" }}
                  >
                    {showPassword ? (
                      <svg
                        width="20"
                        height="20"
                        viewBox="0 0 20 20"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          d="M10 4.16667C13.3333 4.16667 16.25 6.25 17.9167 10C16.25 13.75 13.3333 15.8333 10 15.8333C6.66667 15.8333 3.75 13.75 2.08333 10C3.75 6.25 6.66667 4.16667 10 4.16667Z"
                          stroke="#9CA3AF"
                          strokeWidth="1.66667"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <circle
                          cx="10"
                          cy="10"
                          r="2.5"
                          stroke="#9CA3AF"
                          strokeWidth="1.66667"
                        />
                      </svg>
                    ) : (
                      <svg
                        width="20"
                        height="20"
                        viewBox="0 0 20 20"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          d="M8.94416 4.22991C10.8853 3.99858 12.8488 4.40893 14.5349 5.39829C16.2209 6.38764 17.5368 7.90164 18.2817 9.70908C18.3511 9.89617 18.3511 10.102 18.2817 10.2891C17.9749 11.0313 17.5702 11.7292 17.0783 12.3641M11.7367 11.7982C11.2652 12.2536 10.6336 12.5056 9.97815 12.4999C9.32266 12.4942 8.69563 12.2313 8.23211 11.7678C7.76859 11.3043 7.50567 10.6772 7.49997 10.0217C7.49428 9.36626 7.74626 8.73475 8.20166 8.26325"
                          stroke="#9CA3AF"
                          strokeWidth="1.66667"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <path
                          d="M14.5658 14.5828C13.4604 15.2376 12.2271 15.647 10.9495 15.7832C9.67188 15.9193 8.37996 15.779 7.16136 15.3719C5.94276 14.9647 4.82599 14.3002 3.88684 13.4234C2.94769 12.5467 2.20813 11.4781 1.71833 10.2903C1.64888 10.1032 1.64888 9.89742 1.71833 9.71033C2.45719 7.91854 3.75723 6.4147 5.42333 5.42449M1.66667 1.66699L18.3333 18.3337"
                          stroke="#9CA3AF"
                          strokeWidth="1.66667"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    )}
                  </span>
                  {passwordError && (
                    <p
                      style={{
                        color: "red",
                        fontSize: "17px",
                        marginTop: "5px",
                      }}
                    >
                      {passwordError}
                    </p>
                  )}
                </div>

                <div className="form-group">
                  <label>Confirm Password *</label>
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    name="confirm_password"
                    className="form-control"
                    placeholder="Confirm password"
                    value={formData.confirm_password}
                    onChange={handleChange}
                    onKeyDown={(e) => {
                      if (e.key === " ") e.preventDefault();
                    }}
                    disabled={partnerData}
                    required
                  />
                  <span
                    className="eye"
                    onClick={
                      !partnerData ? toggleConfirmPasswordVisibility : undefined
                    }
                    style={{ cursor: partnerData ? "not-allowed" : "pointer" }}
                  >
                    {showConfirmPassword ? (
                      <svg
                        width="20"
                        height="20"
                        viewBox="0 0 20 20"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          d="M10 4.16667C13.3333 4.16667 16.25 6.25 17.9167 10C16.25 13.75 13.3333 15.8333 10 15.8333C6.66667 15.8333 3.75 13.75 2.08333 10C3.75 6.25 6.66667 4.16667 10 4.16667Z"
                          stroke="#9CA3AF"
                          strokeWidth="1.66667"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <circle
                          cx="10"
                          cy="10"
                          r="2.5"
                          stroke="#9CA3AF"
                          strokeWidth="1.66667"
                        />
                      </svg>
                    ) : (
                      <svg
                        width="20"
                        height="20"
                        viewBox="0 0 20 20"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          d="M8.94416 4.22991C10.8853 3.99858 12.8488 4.40893 14.5349 5.39829C16.2209 6.38764 17.5368 7.90164 18.2817 9.70908C18.3511 9.89617 18.3511 10.102 18.2817 10.2891C17.9749 11.0313 17.5702 11.7292 17.0783 12.3641M11.7367 11.7982C11.2652 12.2536 10.6336 12.5056 9.97815 12.4999C9.32266 12.4942 8.69563 12.2313 8.23211 11.7678C7.76859 11.3043 7.50567 10.6772 7.49997 10.0217C7.49428 9.36626 7.74626 8.73475 8.20166 8.26325"
                          stroke="#9CA3AF"
                          strokeWidth="1.66667"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <path
                          d="M14.5658 14.5828C13.4604 15.2376 12.2271 15.647 10.9495 15.7832C9.67188 15.9193 8.37996 15.779 7.16136 15.3719C5.94276 14.9647 4.82599 14.3002 3.88684 13.4234C2.94769 12.5467 2.20813 11.4781 1.71833 10.2903C1.64888 10.1032 1.64888 9.89742 1.71833 9.71033C2.45719 7.91854 3.75723 6.4147 5.42333 5.42449M1.66667 1.66699L18.3333 18.3337"
                          stroke="#9CA3AF"
                          strokeWidth="1.66667"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    )}
                  </span>
                  {confirmPasswordError && (
                    <p
                      style={{
                        color: "red",
                        fontSize: "17px",
                        marginTop: "5px",
                      }}
                    >
                      {confirmPasswordError}
                    </p>
                  )}
                </div>

                <div className="form-group">
                  <label>
                    Organization <span>(optional)</span>
                  </label>
                  <input
                    type="text"
                    name="organisation"
                    className="form-control"
                    placeholder="Your organization name"
                    value={formData.organisation}
                    onChange={handleChange}
                    disabled={partnerData}
                  />
                </div>

                <div className="form-group">
                  <label>Website / Social Profile *</label>
                  <input
                    type="text"
                    name="website_or_social_profile"
                    className="form-control"
                    placeholder="https://yourwebsite.com"
                    value={formData.website_or_social_profile}
                    onChange={handleChange}
                    disabled={partnerData}
                    required
                  />
                  {websiteError && (
                    <p
                      style={{
                        color: "red",
                        fontSize: "17px",
                        marginTop: "5px",
                      }}
                    >
                      {websiteError}
                    </p>
                  )}
                </div>

                <div className="form-group">
                  <label>Country *</label>
                  <input
                    type="text"
                    name="country"
                    className="form-control"
                    value={formData.country}
                    onChange={handleChange}
                    disabled={partnerData}
                    required
                  />
                </div>

                {!partnerData && (
                  <button
                    type="submit"
                    disabled={loading || !isFormValid}
                    style={{
                      opacity: loading || !isFormValid ? 0.5 : 1,
                      cursor: loading || !isFormValid ? "not-allowed" : "pointer",
                    }}
                  >
                    {loading ? "Processing..." : "Apply to Become a Partner"}
                  </button>
                )}

                {partnerData && (
                  <button
                    type="button"
                    onClick={handleStripeConnect}
                    disabled={loading}
                    style={{ marginTop: "10px", backgroundColor: "#635bff" }}
                    className="stripe-connect-btn"
                  >
                    {loading ? "Connecting..." : "Connect Stripe Account →"}
                  </button>
                )}

                <div className="strip">
                  <img
                    className="img"
                    src={`${process.env.PUBLIC_URL}/assets/images/strip.svg`}
                    alt=""
                  />
                  <img
                    src={`${process.env.PUBLIC_URL}/assets/images/visa.svg`}
                    alt=""
                  />
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>

      {/* Prepare Your Content for Global Discovery */}
      <div className="Prepare_content">
        <div className="cstm_container">
          <div
            className="set"
            style={{ backgroundImage: "url(/assets/images/Discovery-bg.png)" }}
          >
            <h2>Prepare Your Content for Global Discovery</h2>
            <h3>
              Join content creators worldwide who are making their message
              understandable across 100+ languages.
            </h3>
            <a href="" className="btn">
              Prepare Your Content
            </a>
            <div className="img">
              <img
                src={`${process.env.PUBLIC_URL}/assets/images/Discovery-img.png`}
                alt="Global"
              />
            </div>
          </div>
        </div>
      </div>

      {showDownloadModal && (
        <div
          className="modal-backdrop"
          onClick={() => setShowDownloadModal(false)}
        >
          <div
            className="modal-box warning_modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="warning_box">
              <h3>Available on our mobile app</h3>
              <div className="flex_box google_icon">
                <a
                  href="https://play.google.com/store/apps/details?id=com.appcap.ai&hl=en_IN"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <img
                    className="play_img"
                    src={`${process.env.PUBLIC_URL}/assets/images/google.svg`}
                    alt="Google Play"
                  />
                </a>

                <a
                  href="https://apps.apple.com/in/app/appcap-ai/id6757603770"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <img
                    className="play_img"
                    src={`${process.env.PUBLIC_URL}/assets/images/apple.svg`}
                    alt="App Store"
                  />
                </a>
              </div>
              <button
                className="btn outline mt-3"
                onClick={() => setShowDownloadModal(false)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

    </>
  );
}

export default Home;