import { Navigate, Link } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { hasAccessToDashboard } from "../utils/authHelper";
import { PLANS } from "../constants/plans";
import { useCheckout } from "../hooks/useCheckout";

const ChoosePlan = () => {
  const { user } = useAuth();
  const { checkout, loadingId, error } = useCheckout();

  const currentPlanId = user?.plan_id || 1;
  const currentPlanName = user?.plan_id || 1;
  const isCurrentPlan = (plan) => {
    return plan.id === currentPlanId || plan.name === currentPlanName;
  };

  if (hasAccessToDashboard(user))
    return <Navigate to="/dashboard" replace />;

  return (
    <div className="common_bg">
      <div className="choose_plan_sec">
        <div className="cstm_container">
          <h2>Be Understood Worldwide — Before You Share</h2>
          {error && <p className="error_msg">{error}</p>}
          <div className="para">Your content, instantly understood in 100+ languages across 190+ countries.</div>
          <div className="grid_box">
            {PLANS.map(plan => (
              <div className="box" key={plan.id}>
                {plan.label && <div className="label">{plan.label}</div>}
                {isCurrentPlan(plan.id) && <div className="current-badge">Current Plan</div>}

                <div className="flex_box">
                  <div className="img"><img src={plan.icon} alt="img" /></div>
                  <div className="content">
                    <h3>{plan.name}</h3>
                    <h4>{plan.price} <span>{plan.period}</span></h4>
                  </div>
                </div>
                <ul>
                  {plan.features.map((f, i) => (
                    <li key={i}>
                      <i className="bi bi-check-circle"></i>{f}
                    </li>
                  ))}
                </ul>

                <div className="share">
                  Activate now and start sharing globally in seconds
                </div>

                {isCurrentPlan(plan.id) ? (
                  <button className="btn active-btn" disabled>
                    Current Plan
                  </button>
                ) : (
                  <button
                    className="btn"
                    onClick={() => checkout(plan.priceId, plan.id)}
                    disabled={loadingId === plan.id}
                  >
                    {loadingId === plan.id ? "Please wait..." : "Unlock Global Access"}
                  </button>
                )}
                { /*<button
         className="btn"
         onClick={() => checkout(plan.priceId, plan.id)}
         disabled={loadingId === plan.id}
        >
         {loadingId === plan.id ? "Please wait..." : "Select Plan"}
        </button>*/}
                <h5>{plan.note}</h5>
                <h6>• {plan.disclaimer}</h6>
              </div>
            ))}


          </div>
          <div className="summary_box">
            <h3><img src={`${process.env.PUBLIC_URL}/assets/images/summery-icon.svg`} alt="" />Terms Summary</h3>
            <ul>
              <li><span></span>Credits refresh daily for active weekly or monthly users.</li>
              <li><span></span>Users can buy extra credits at $4.99 each if they exceed the limit</li>
              <li><span></span>Deselecting languages doesn't reduce credit cost.</li>
            </ul>
          </div>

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
export default ChoosePlan;