import { Link } from "react-router-dom";
import { useState } from "react";

function Header() {
    const [menuOpen, setMenuOpen] = useState(false);

    const handleMenuClick = () => {
        setMenuOpen(false); // 👈 menu close
    };

    return (
        <header className={menuOpen ? "main" : ""}>
            <div className="set">
                <div className="flex_box">

                    <div className="logo">
                        <Link to="/" onClick={handleMenuClick}>
                            <img src={`${process.env.PUBLIC_URL}/assets/images/logo.png`} alt="logo" />
                        </Link>
                    </div>

                    <div className="menu">
                        <ul>
                            <li>
                                <Link to="/#Works" onClick={handleMenuClick}>
                                    How It Works
                                </Link>
                            </li>

                            <li>
                                <Link to="#feature" onClick={handleMenuClick}>
                                    Features
                                </Link>
                            </li>

                            <li>
                                <Link to="/about-us" onClick={handleMenuClick}>
                                    About Us
                                </Link>
                            </li>

                            <li>
                                <Link to="/#Pricing" onClick={handleMenuClick}>
                                    Pricing
                                </Link>
                            </li>

                            <li>
                                <Link to="/faq" onClick={handleMenuClick}>
                                    FAQ
                                </Link>
                            </li>

                            <li>
                                <Link to="/contact" onClick={handleMenuClick}>
                                    Contact
                                </Link>
                            </li>
                        </ul>
                    </div>

                    <div className="button">
                        <div className="login_btn">
                            <Link to="" className="btn" type="button" data-bs-toggle="dropdown" aria-expanded="false">
                                <span>Login <i class="bi bi-person-circle"></i></span>
                            </Link>
                            <ul class="dropdown-menu">
                                <li>
                                    <a href="https://appcap.ai/partner/login">
                                        Login as Partner
                                    </a>
                                </li>
                                <li><Link to="/login">Login as User</Link></li>
                            </ul>
                        </div>

                        <div className="responsive">
                            <span
                                className="toggle_btn"
                                onClick={() => setMenuOpen(!menuOpen)}
                            >
                                {menuOpen ? (
                                    <i className="bi bi-x-lg cross"></i>
                                ) : (
                                    <i className="bi bi-list menu"></i>
                                )}
                            </span>
                        </div>
                    </div>

                </div>
            </div>
        </header>
    );
}

export default Header;