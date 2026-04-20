import { Link } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { PLANS } from "../constants/plans";
import { useCheckout } from "../hooks/useCheckout";

const ManagePlan = () => {
  const { user } = useAuth();
  const { checkout, loadingId, error } = useCheckout();
  const currentPlanId = user?.plan_id;

  // Find the active plan (1 = Day, 2 = Week, 3 = Month)
  const activePlan = PLANS.find(plan =>
    Number(plan.planId) === Number(currentPlanId)
  );

  // Fallback if no active plan
  if (!activePlan) {
    return (
      <div className="common_bg">
        <div className="choose_plan_sec">
          <div className="cstm_container">
            <h2>No Active Plan Found</h2>
            <p className="text-center mt-6">Please subscribe to a plan to continue.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="common_bg">
      <div className="choose_plan_sec">
        <div className="cstm_container">
          <h2>Be Understood Worldwide — Before You Share</h2>

          {error && <p className="error_msg">{error}</p>}

          <div className="para">
            Your content, instantly understood in 100+ languages across 190+ countries.
          </div>

          {/* Only Active Plan Card */}
          <div className="grid_box" style={{ display: "flex", justifyContent: "center", marginBottom: "40px" }}>
            <div className="box">
              {activePlan.label && <div className="label">{activePlan.label}</div>}

              <div className="current-badge">Current Plan</div>

              <div className="flex_box">
                <div className="img">
                  <img src={activePlan.icon} alt={`${activePlan.name} plan`} />
                </div>
                <div className="content">
                  <h3>{activePlan.name}</h3>
                  <h4>
                    {activePlan.price} <span>{activePlan.period}</span>
                  </h4>
                </div>
              </div>

              <ul>
                {activePlan.features.map((f, i) => (
                  <li key={i}>
                    <i className="bi bi-check-circle"></i> {f}
                  </li>
                ))}
              </ul>

              <div className="share">
                Activate now and start sharing globally in seconds
              </div>

              <button className="btn active-btn" disabled>
                Current Plan
              </button>

              {activePlan.note && <h5>{activePlan.note}</h5>}
            </div>
          </div>

          {/* Summary Box */}
          <div className="summary_box">
            <h3>
              <img
                src={`${process.env.PUBLIC_URL}/assets/images/summery-icon.svg`}
                alt=""
              />
              Terms Summary
            </h3>
            <ul>
              <li><span></span>Credits refresh daily for active weekly or monthly users.</li>
              <li><span></span>Users can buy extra credits at $4.99 each if they exceed the limit.</li>
              <li><span></span>Deselecting languages doesn't reduce credit cost.</li>
            </ul>
          </div>

          {/* Sales & Links */}
          <div className="sales">
            <h3>All sales are final; credits don't expire.</h3>
            <div className="flex_box">
              <Link to="/web/terms-conditions" className="btn">Terms of Service</Link>
              <Link to="/web/privacy-policy" className="btn">Privacy Policy</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ManagePlan;