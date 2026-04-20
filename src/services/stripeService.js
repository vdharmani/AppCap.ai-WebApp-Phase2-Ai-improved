// Import the existing apiClient you just shared
import apiClient from '../api/apiClient'; 
import { loadStripe } from '@stripe/stripe-js';

// Initialize Stripe with your publishable key
const stripePromise = loadStripe(process.env.REACT_APP_STRIPE_PUBLISHABLE_KEY);

export const createStripeSession = async (planData) => {
  try {
    const token = localStorage.getItem("appcap_key");
    // planData should contain: { priceId, planType, amount, currency }
    const response = await apiClient.post('/user/web/create-session', planData,
        {
        headers: {
          // This is how you manually pass a Bearer token
          Authorization: `Bearer ${token}`, 
          "Content-Type": "application/json",
        },
      });
    
    // The backend returns { url: "https://checkout.stripe.com/..." }
    if (response.data && response.data.url) {
      window.location.href = response.data.url; // Redirect to Stripe
    }
    
    return response.data;
  } catch (error) {
    console.error("Stripe Session Error:", error.message);
    throw error;
  }
};