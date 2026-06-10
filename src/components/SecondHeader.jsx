import { useEffect, useState } from "react";
import { useLocation, Link, NavLink } from "react-router-dom";
import { showSuccess, showError } from "../services/toastService";
import apiClient from "../api/apiClient";
import { LOG_OUT, DELETE_ACCOUNT, UPDATE_THEME } from "../api/ApiUrl";
import { useAuth } from "../contexts/AuthContext";

function SecondLayout() {
  const { logout, user, refreshUser } = useAuth();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isActive, setIsActive] = useState(false);
  const [isNavOpen, setIsNavOpen] = useState(false);
  const [showWarningModal, setShowWarningModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isUpdatingTheme, setIsUpdatingTheme] = useState(false);
  const location = useLocation();
  const isSocialLogin = !!(user?.google_token || user?.apple_token);

  useEffect(() => {
    setIsActive(false);
    setIsNavOpen(false);
  }, [location]);

  useEffect(() => {
    if (user?.theme_id === 1) {
      document.body.classList.add('light-mode');
    } else {
      document.body.classList.remove('light-mode');
    }
  }, [user?.theme_id]);

  const handleThemeToggle = async () => {
    if (isUpdatingTheme) return;
    const newThemeId = user?.theme_id === 1 ? 0 : 1;
    setIsUpdatingTheme(true);
    try {
      await apiClient.post(UPDATE_THEME, { theme_id: newThemeId });
      if (refreshUser) {
        refreshUser({ ...user, theme_id: newThemeId });
      } else {
        console.warn("updateUser not available in AuthContext");
      }
    } catch (error) {
      showError(error.message || "Failed to update theme preference");
    } finally {
      setIsUpdatingTheme(false);
    }
  };

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleLogoutClick = (e) => {
    e.preventDefault();
    setShowWarningModal(true);
  };

  const confirmLogout = async () => {
    setShowWarningModal(false);
    setIsLoggingOut(true);
    try {
      await apiClient.post(LOG_OUT).catch(() => {
        console.warn("Logout API failed, continuing with local logout");
      });
      logout();
      showSuccess("Logged out successfully!");
    } catch (error) {
      logout();
      showSuccess("Logged out successfully!");
    } finally {
      setIsLoggingOut(false);
    }
  };

  const handleDeleteAccountClick = (e) => {
    e.preventDefault();
    setShowDeleteModal(true);
  };

  const confirmDeleteAccount = async () => {
    // setShowDeleteModal(false);
    setIsDeleting(true);
    try {
      await apiClient.get(DELETE_ACCOUNT);
      showSuccess("Account deleted successfully.");
      localStorage.removeItem("rememberedEmail");
      localStorage.removeItem("rememberedPassword");
      setShowDeleteModal(false);
      logout();
    } catch (error) {
      console.error("Delete account failed:", error);
      showError("Failed to delete account. Please try again.");
    } finally {
      setIsDeleting(false);
    }
  };

  const getInitial = (name) => {
    return name?.charAt(0)?.toUpperCase() || "U";
  };

  return (
    <>
    
      <div className={`header_two ${isScrolled ? "main" : ""} ${isActive ? "active" : ""}`}>

        <div className="cstm_container">

          <div className="flex_box">

            <div className="brand">

              <button className="nav-toggle" onClick={() => setIsNavOpen(true)} aria-label="Open menu">
                <i className="bi bi-list"></i>
              </button>

              <div className="logo">
                <Link to="/dashboard">
                  <img className="dark" src={`${process.env.PUBLIC_URL}/assets/images/logo.svg`} alt="logo" />
                  <img className="light" src={`${process.env.PUBLIC_URL}/assets/images/light-logo.svg`} alt="logo" />
                </Link>
              </div>

            </div>

            <div className="menu">
              <div className="toggle" onClick={() => setIsActive(!isActive)}>
                {user?.profile_image ? (
                  <img
                    className="user_img"
                    src={user.profile_image}
                    alt="User"
                  />
                ) : (
                  <span className="name">
                    {getInitial(user?.full_name)}
                  </span>
                )}
              </div>
            </div>

            <div className="setting-menu">
              <div className="privacy_setting">

                <div className="privacy-corss" onClick={() => setIsActive(false)}>
                  <img src={`${process.env.PUBLIC_URL}/assets/images/privacy-side-cross.png`} alt="" />
                </div>

                <div className="privacy_security">

                  <div className="header-icon">
                    <img src={`${process.env.PUBLIC_URL}/assets/images/settinf-icon.png`} alt="" />
                    <h2>Setting</h2>
                  </div>

                  <ul className="settings-list">

                    <li className="settings-item">
                      <div className="usr-section">
                        <div className="icon">
                          <div className="usr-img">
                            {user?.profile_image ? (
                              <img src={user.profile_image} alt="User" />
                            ) : (
                              <span className="name">
                                {getInitial(user?.full_name)}
                              </span>
                            )}
                          </div>
                          <div className="user-dtl">
                            <h4>{user?.full_name || "User"}</h4>
                            <p>{user?.email || ""}</p>
                          </div>
                        </div>
                        <span className="edit_icon">
                          <Link to="/edit-profile"><i className="bi bi-pencil-square"></i></Link>
                        </span>
                      </div>
                    </li>

                    <li className="settings-item">
                      <a>
                        <h4>Dark Mode</h4>
                        <div className="form-check form-switch">
                          <input className="form-check-input input-mode" type="checkbox" role="switch" id="switchCheckChecked" checked={user.theme_id !== 1}
                            onChange={handleThemeToggle} />
                        </div>
                      </a>
                    </li>

                    <li className="settings-item">
                      <Link to="/manage-plan">
                        <h4>Manage Plan</h4>
                        <img src={`${process.env.PUBLIC_URL}/assets/images/arrow.png`} alt="" className="right-arrow" />
                      </Link>
                    </li>

                    <li className="settings-item">
                      <Link to="/contact-us">
                        <h4>Contact Us</h4>
                        <img src={`${process.env.PUBLIC_URL}/assets/images/arrow.png`} alt="" className="right-arrow" />
                      </Link>
                    </li>

                    <li className="settings-item">
                      <Link to="/web/how-it-works">
                        <h4>How Its Works</h4>
                        <img src={`${process.env.PUBLIC_URL}/assets/images/arrow.png`} alt="" className="right-arrow" />
                      </Link>
                    </li>

                    <li className="settings-item">
                      <Link to="/web/privacy-policy">
                        <h4>Privacy Policy</h4>
                        <img src={`${process.env.PUBLIC_URL}/assets/images/arrow.png`} alt="" className="right-arrow" />
                      </Link>
                    </li>

                    <li className="settings-item">
                      <Link to="/web/terms-conditions">
                        <h4>Terms of Conditions</h4>
                        <img src={`${process.env.PUBLIC_URL}/assets/images/arrow.png`} alt="" className="right-arrow" />
                      </Link>
                    </li>

                    <li className="settings-item">
                      <Link to="/web/faq">
                        <h4>FAQ's</h4>
                        <img src={`${process.env.PUBLIC_URL}/assets/images/arrow.png`} alt="" className="right-arrow" />
                      </Link>
                    </li>

                    {!isSocialLogin && (

                      <li className="settings-item">
                        <Link to="/change-password">
                          <h4>Change Password</h4>
                          <img src={`${process.env.PUBLIC_URL}/assets/images/arrow.png`} alt="" className="right-arrow" />
                        </Link>
                      </li>
                    )}

                    <li className="settings-item">
                      <Link to="#" onClick={handleDeleteAccountClick}>
                        <h4>Delete Account</h4>
                        <img src={`${process.env.PUBLIC_URL}/assets/images/arrow.png`} alt="" className="right-arrow" />
                      </Link>
                    </li>

                    <li className="settings-item">
                      <Link to="#" onClick={handleLogoutClick}>
                        <h4>Logout</h4>
                        <img src={`${process.env.PUBLIC_URL}/assets/images/arrow.png`} alt="" className="right-arrow" />
                      </Link>
                    </li>

                  </ul>
                </div>
              </div>
            </div>
          </div>

        </div>

        <div className={`nav-sidebar ${isNavOpen ? "open" : ""}`}>

          <div className="nav-panel">

            <div className="nav-head">

              <Link to="/dashboard" className="nav-logo">
                <img className="dark" src={`${process.env.PUBLIC_URL}/assets/images/logo.svg`} alt="AppCap.ai" />
                <img className="light" src={`${process.env.PUBLIC_URL}/assets/images/light-logo.svg`} alt="AppCap.ai" />
              </Link>

              <button className="nav-close" onClick={() => setIsNavOpen(false)} aria-label="Close menu">
                <i className="bi bi-x"></i>
              </button>

            </div>

            <span className="nav-label">Menu</span>

            <ul className="nav-list">
              <li>
                <NavLink to="/dashboard" className="nav-item">
                  <i className="bi bi-house"></i>
                  <span>Home</span>
                </NavLink>
              </li>
              <li>
                <NavLink to="/reels" className="nav-item">
                  <i className="bi bi-compass"></i>
                  <span>Explore</span>
                </NavLink>
              </li>
              <li>
                <NavLink to="/edit-profile" className="nav-item">
                  <i className="bi bi-person"></i>
                  <span>Profile</span>
                </NavLink>
              </li>
            </ul>

          </div>
          <div className="nav-overlay" onClick={() => setIsNavOpen(false)}></div>
        </div>

      </div>

      {/* Logout Confirmation Modal */}
      {showWarningModal && (
        <div className="modal-backdrop" onClick={() => setShowWarningModal(false)}>
          <div className="modal-box warning_modal" onClick={(e) => e.stopPropagation()}>
            <div className="warning_box">
              <img className="logout_img" src={`${process.env.PUBLIC_URL}/assets/images/logout.png`} alt="Logout" />
              <p>Are you sure you want to logout?</p>
              <div className="flex_box">
                <button
                  className="btn outline"
                  onClick={() => setShowWarningModal(false)}
                  disabled={isLoggingOut}
                >
                  Cancel
                </button>
                <button
                  className="btn"
                  onClick={confirmLogout}
                  disabled={isLoggingOut}
                >
                  {isLoggingOut ? "Logging out..." : "Confirm"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Account Confirmation Modal */}
      {showDeleteModal && (
        <div className="modal-backdrop" onClick={() => setShowDeleteModal(false)}>
          <div className="modal-box warning_modal" onClick={(e) => e.stopPropagation()}>
            <div className="warning_box">
              <img className="logout_img" src={`${process.env.PUBLIC_URL}/assets/images/delete-account.png`} alt="Delete Account" />
              <p>
                Are you sure you want to delete your account?<br />
              </p>
              <div className="flex_box">
                <button
                  className="btn outline"
                  onClick={() => setShowDeleteModal(false)}
                  disabled={isDeleting}
                >
                  Cancel
                </button>
                <button
                  className="btn"
                  onClick={confirmDeleteAccount}
                  disabled={isDeleting}
                >
                  {isDeleting ? "Deleting..." : "Delete Account"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </>
  );
}

export default SecondLayout;