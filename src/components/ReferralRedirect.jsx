import { useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";

const ReferralRedirect = () => {
    const { refCode } = useParams();
    const navigate = useNavigate();

    useEffect(() => {
        if (refCode) {
            localStorage.setItem("ref_code", refCode);
            navigate(`/sign-up?ref=${refCode}`, { replace: true });
        } else {
            navigate("/sign-up", { replace: true });
        }
    }, [refCode, navigate]);

    return (
        <div style={{ textAlign: "center", marginTop: "50px" }}>
            <p>Redirecting...</p>
        </div>
    );
};

export default ReferralRedirect;