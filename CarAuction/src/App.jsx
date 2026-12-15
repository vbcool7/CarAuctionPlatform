
import React from 'react'
import { Route, Routes, useParams } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import ScrollToTop from './Components/ScrollToTop';
import HomePage from './Pages/HomePage';
import VehicleListingPage from './Pages/VehicleListingPage';
import LiveAuctions from './Components/LiveAuctions';
import LiveAuctionsDetail from './Components/LiveAuctionsDetail';
import UpcomingAuctions from './Components/UpcomingAuctions';
import UpcomingAuctionsDetail from './Components/UpcomingAuctionsDetail';
import EndedAuctions from './Components/EndedAuctions';
import EndedAuctionsDetail from './Components/EndedAuctionsDetail';
import RegisterSelection from './Components/RegisterSelection';
import MainLayout from './Layouts/MainLayout';
import AuthLayout from './Layouts/AuthLayout';
import LoginForm from './Components/LoginForm';
import ForgotPassword from './Components/ForgotPassword';
import ResetPassword from './Components/ResetPassword';
import AboutUs from './Components/AboutUs';
import HowItWorks from './Components/HowItWorks';
import SellYourCar from './Components/SellYourCar';
import FAQs from './Components/FAQs';
import ContactUs from './Components/ContactUs';
import BuyerRegistrationPage from './Pages/BuyerRegistrationPage';
import SellerRegistration from './Components/SellerRegistration/SellerRegistration';
import BuyerPanelPage from './Pages/BuyerPanelPage';
import SellerPanelPage from './Pages/SellerPanelPage';
import ReUploadBuyerDocs from './Components/ReUploadBuyerDocs';
import ReUploadSellerDocs from './Components/ReUploadSellerDocs';
import RoleRoute from './Components/RoleRoute';
import PaymentResult from './Components/PaymentResult';
import SellerInfoDetail from './Components/SellerInfoDetail';
import Blogs from './Components/Blogs';
import BlogDetail from './Components/BlogDetail';
import PageDetail from './Components/PageDetail';
import VehicleChat from './Components/SharedComponents/VehicleChatBot';
import CompareVehicles from './Components/CompareVehicles';
import Unsubscribe from './Components/Unsubscribe';
import ConfirmSubscription from './Components/ConfirmSubscription';

const WithChat = ({ children }) => {
  const { id } = useParams();
  return (
    <>
      {children}
      <VehicleChat vehicleId={id} />
    </>
  );
};

function App() {
  return (
    <>
      <ScrollToTop />
      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        toastStyle={{
          borderRadius: "14px",
          border: "1px solid #E5E7EB",
          boxShadow: "0 10px 30px rgba(0,0,0,.08)",
          fontSize: "14px",
          color: "#0B1E3D",
        }}
      />

      {/* <Temp /> */}

      <Routes>

        {/* ============ user side ============= */}
        <Route element={<MainLayout />}>
          <Route path='/' element={<HomePage />} />
          <Route path='/vehicle-list' element={<VehicleListingPage />} />

          <Route path='/live-auctions' element={<LiveAuctions />} />
          <Route path='/live-auction-detail/:id' element={<WithChat><LiveAuctionsDetail /></WithChat>} />

          <Route path='/upcoming-auctions' element={<UpcomingAuctions />} />
          <Route path='/upcoming-auction-detail/:id' element={<WithChat><UpcomingAuctionsDetail /></WithChat>} />

          <Route path='/ended-auctions' element={<EndedAuctions />} />
          <Route path='/ended-auction-detail/:id' element={<WithChat><EndedAuctionsDetail /></WithChat>} />

          <Route path='/seller/:sellerId' element={<SellerInfoDetail />} />

          <Route path='/how-it-work' element={<HowItWorks />} />
          <Route path='/about-us' element={<AboutUs />} />
          <Route path='/sell-your-car' element={<SellYourCar />} />
          <Route path='/contact' element={<ContactUs />} />
          <Route path='/faq' element={<FAQs />} />
          <Route path='/blog' element={<Blogs />} />
          <Route path='/blog/:slug' element={<BlogDetail />} />
          <Route path="/page/:slug" element={<PageDetail />} />

          <Route path='/signup' element={<RegisterSelection />} />
          <Route path='/login' element={<LoginForm />} />
          <Route path='/forgot-password' element={<ForgotPassword />} />
          <Route path='/reset-password/:id/:token' element={<ResetPassword />} />

          <Route path='/reupload-buyer-docs/:buyer_id/:token/:group' element={<ReUploadBuyerDocs />} />
          <Route path='/reupload-seller-docs/:seller_id/:token/:document' element={<ReUploadSellerDocs />} />

          <Route path='/payment-result' element={<PaymentResult />}/>

          <Route path='/compare' element={<CompareVehicles />}/>

          <Route path="/confirm-subscription/:token" element={<ConfirmSubscription />} />
          <Route path='/unsubscribe/:token' element={<Unsubscribe />}/>

        </Route>

        {/* ============ auth ============= */}
        <Route element={<AuthLayout />}>

        {/* ============ buyer ============= */}
          <Route path="/buyer-registration" element={<BuyerRegistrationPage />} />

          <Route element={<RoleRoute allowedRole="buyer" />}>
            <Route path="/buyer-dashboard" element={<BuyerPanelPage />} />
          </Route>
           
          {/* ============ seller ============= */}
          <Route path='/seller-registration' element={<SellerRegistration />} />

          <Route element={<RoleRoute allowedRole="seller" />}>
            <Route path="/seller-dashboard" element={<SellerPanelPage />} />
          </Route>

        </Route>

      </Routes>

    </>
  )
}

export default App;