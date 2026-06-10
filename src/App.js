import { BrowserRouter, Routes, Route, Outlet, Navigate } from "react-router-dom";
import { GoogleOAuthProvider } from '@react-oauth/google';
import { Toaster } from "react-hot-toast";
import { Elements } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";

import { LoaderProvider, useLoader } from "./contexts/LoaderContext";
import { AuthProvider } from "./contexts/AuthContext";
import { TranslationProvider } from "./contexts/TranslationContext";
import Loader from "./components/Loader";

import NotFound from "./pages/NotFound";
import Home from "./pages/Home";
import HowItWorks from "./pages/How-it-work";
import Contact from "./pages/Contact";
import Login from "./pages/Login";
import Signup from "./pages/Sign-up";
import ForgotPasswod from "./pages/Forgot-passwod";
import ReferralRedirect from "./components/ReferralRedirect";
import ChoosePlan from "./pages/Choose-plan";
import Dashboard from "./pages/Dashboard";
import AllProjects from "./pages/All-projects";

import ChangePassword from "./pages/Change-passwod";
import EditProfile from "./pages/Edit-profile";
import ContactUs from "./pages/Contact-us";
import Translation from "./components/Translation";

import UploadPhoto from "./pages/Upload-photo";
import UploadVideo from "./pages/Upload-video";

import UploadMusic from "./pages/Upload-music";
import ManagePlan from "./pages/Manage-plan";
import PrivacyPolicy from "./pages/Privacy-policy";
import TermsConditions from "./pages/Terms-conditions";
import AboutUs from "./pages/AboutUs";
import Faq from "./pages/Faq";
import SingleDetail from "./pages/Single-detail";

import Reels from "./pages/Reels";
import AllLanguages from "./pages/All-languages";
import Comments from "./pages/Comments";

import SelectLanguage from "./pages/Select-language";
import ChooseMode from "./pages/Choose-mode";

import Header from "./components/Header";
import Footer from "./components/Footer";
import SecondLayout from "./layouts/SecondLayout";

import ScrollToHash from "./components/ScrollToHash";
import ScrollToTop from "./components/ScrollToTop";
import ErrorBoundary from "./components/ErrorBoundary";

import PublicRoute from "./components/PublicRoute";
import BasePrivateRoute from "./components/BasePrivateRoute";
import PlanProtectedRoute from "./components/PlanProtectedRoute";
const stripePromise = loadStripe(process.env.REACT_APP_STRIPE_PUBLISHABLE_KEY);

function MainLayout() {
  return (
    <>
      <Header />
      <Outlet />
      <Footer />
    </>
  );
}

function LoaderWrapper({ children }) {
  const { loading } = useLoader();
  return (
    <>
      {children}
      <Loader visible={loading} />
    </>
  );
}

const googleClientId = process.env.REACT_APP_GOOGLE_CLIENT_ID;

function App() {
  return (
    <ErrorBoundary>
      <GoogleOAuthProvider clientId={googleClientId}>
        {/* <BrowserRouter basename="/"> */}
        <BrowserRouter basename="/staging">
          <AuthProvider>
            <Elements stripe={stripePromise}>
              <LoaderProvider>
                <LoaderWrapper>

                  <Toaster
                    position="top-right"
                    reverseOrder={false}
                    toastOptions={{
                      duration: 4000,
                      style: {
                        fontWeight: "bold",
                        color: "#fff",
                      },
                      success: {
                        style: {
                          background: "#28a745",
                          color: "#fff",
                          fontWeight: "bold",
                        },
                      },
                      error: {
                        style: {
                          background: "#dc3545",
                          color: "#fff",
                          fontWeight: "bold",
                        },
                      },
                    }}
                  />

                  <ScrollToTop />
                  <ScrollToHash />
                  <TranslationProvider>

                    <Routes>

                      {/* Public Routes */}
                      <Route element={<PublicRoute />}>

                        <Route element={<MainLayout />}>
                          <Route path="/" element={<Home />} />
                          <Route path="/contact" element={<Contact />} />
                          <Route path="/about-us" element={<AboutUs />} />
                          <Route path="/faq" element={<Faq />} />
                        </Route>

                        <Route path="/login" element={<Login />} />
                        <Route path="/forgot-password" element={<ForgotPasswod />} />
                        <Route path="/sign-up" element={<Signup />} />
                        <Route path="/r/:refCode" element={<ReferralRedirect />} />

                        <Route path="/how-it-works" element={<HowItWorks noHeader />} />
                        <Route path="/privacy-policy" element={<PrivacyPolicy noHeader />} />
                        <Route path="/terms-of-service" element={<TermsConditions noHeader />} />

                      </Route>

                      <Route element={<BasePrivateRoute />}>

                        {/* Private Routes (only login required) */}
                        <Route element={<SecondLayout />}>
                          <Route path="/choose-plan" element={<ChoosePlan />} />
                          <Route path="/change-password" element={<ChangePassword />} />
                          <Route path="/edit-profile" element={<EditProfile />} />
                          <Route path="/manage-plan" element={<ManagePlan />} />
                          <Route path="/contact-us" element={<ContactUs />} />

                          <Route path="/web/how-it-works" element={<HowItWorks />} />
                          <Route path="/web/privacy-policy" element={<PrivacyPolicy />} />
                          <Route path="/web/terms-conditions" element={<TermsConditions />} />
                          <Route path="/web/faq" element={<Faq />} />
                        </Route>

                        {/* Protected Routes (login + plan required) */}
                        <Route element={<PlanProtectedRoute />}>
                          <Route element={<SecondLayout />}>

                            <Route path="/dashboard" element={<Dashboard />} />
                            <Route path="/upload-photo" element={<UploadPhoto />} />
                            <Route path="/select-language" element={<SelectLanguage />} />
                            <Route path="/choose-mode" element={<ChooseMode />} />
                            <Route path="/translation" element={<Translation />} />
                            <Route path="/upload-video" element={<UploadVideo />} />
                            <Route path="/upload-music" element={<UploadMusic />} />
                            <Route path="/all-projects" element={<AllProjects />} />
                            <Route path="/single-detail/:id" element={<SingleDetail />} />
                            <Route path="/reels" element={<Reels />} />
                            <Route path="/all-languages/:media_id" element={<AllLanguages />} />
                            <Route path="/comments/:media_id" element={<Comments />} />

                          </Route>
                        </Route>

                      </Route>

                      {/* fallback */}
                      <Route path="*" element={<NotFound />} />

                    </Routes>

                  </TranslationProvider>
                </LoaderWrapper>
              </LoaderProvider>
            </Elements>
          </AuthProvider>
        </BrowserRouter>
      </GoogleOAuthProvider>
    </ErrorBoundary>
  );
}

export default App;