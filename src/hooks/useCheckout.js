import { useState } from "react";
import { createStripeSession } from "../services/stripeService";
import { PLANS } from "../constants/plans";

export const useCheckout = () => {
  const [loadingId, setLoadingId] = useState(null);
  const [error, setError] = useState(null);

  const checkout = async (priceId, planId) => {
    setLoadingId(planId);
    setError(null);

    try {
      // Find the full plan object to get price/amount details
      const selectedPlan = PLANS.find((p) => p.id === planId);

      if (!selectedPlan) throw new Error("Plan not found");

      // Prepare the full payload for the backend
      const planData = {
        priceId: priceId,             // Stripe Price ID
        planType: selectedPlan.id,    // 1, 2, or 3
        amount: selectedPlan.priceValue || selectedPlan.price, // Use a raw number
        currency: "usd",
      };

      await createStripeSession(planData);
    } catch (err) {
      setError(err.message || "Failed to initiate checkout");
      setLoadingId(null);
    }
  };

  return { checkout, loadingId, error };
};