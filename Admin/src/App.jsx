
import React, { useState, useEffect } from 'react'
import { Toaster } from 'react-hot-toast';

import useAdminAuthStore from './store/useAdminAuthStore';

import Sidebar from './Components/Sidebar';
import Header from './Components/Header';
import Dashboard from './Components/Dashboard/Dashboard';
import Login from './Components/Login';
import Logout from './Components/Logout';
import Buyer from './Components/UserManagement/Buyer';
import Seller from './Components/UserManagement/Seller';
import AddNewBuyerForm from './Components/UserManagement/AddNewUser/AddNewBuyerForm';
import AddNewSellerForm from './Components/UserManagement/AddNewUser/AddNewSellerForm';
import BuyerDetail from './Components/UserManagement/BuyerDetail';
import SellerDetail from './Components/UserManagement/SellerDetail';
import VehicleApprovals from './Components/VehicleApprovals/VehicleApprovals';
import AllAuctions from './Components/AuctionManagement/AllAuctions/AllAuctions';
import LiveAuctions from './Components/AuctionManagement/LiveAuctions/LiveAuctions';
import LiveAuctionsDetail from './Components/AuctionManagement/LiveAuctions/LiveAuctionsDetail';
import UpcomingAuctions from './Components/AuctionManagement/UpcomingAuctions/UpcomingAuctions';
import UpcomingAuctionsDetail from './Components/AuctionManagement/UpcomingAuctions/UpcomingAuctionsDetail';
import CancelledAuctions from './Components/AuctionManagement/CancelledAuctions/CancelledAuctions';
import CancelledAuctionsDetail from './Components/AuctionManagement/CancelledAuctions/CancelledAuctionsDetail';
import CompletedAuctions from './Components/AuctionManagement/CompletedAuctions/CompletedAuctions';
import CompletedAuctionsDetail from './Components/AuctionManagement/CompletedAuctions/CompletedAuctionsDetail';
import BidManagement from './Components/BidManagement/BidManagement';
import Sales from './Components/PayoutManagement/Sales/Sales';
import Payouts from './Components/PayoutManagement/Payouts/Payouts';
import AllPayments from './Components/PayoutManagement/AllPayments/AllPayments';
import AllPaymentsDetail from './Components/PayoutManagement/AllPayments/AllPaymentsDetail';
import Refunds from './Components/PayoutManagement/Refunds/Refunds';
import Transactions from './Components/PayoutManagement/Transactions/Transactions';
import PaymentGateway from './Components/PayoutManagement/PaymentGateway/PaymentGateway';
import AddNewPaymentGatewayForm from './Components/PayoutManagement/PaymentGateway/AddNewPaymentGatewayForm';
import PaymentGatewayDetails from './Components/PayoutManagement/PaymentGateway/PaymentGatewayDetails';
import AllDisputes from './Components/DisputeManagement/AllDisputes/AllDisputes';
import DisputeCategories from './Components/DisputeManagement/DisputeCategories/DisputeCategories';
import EditDisputeCategory from './Components/DisputeManagement/DisputeCategories/EditDisputeCategory';
import AddNewCategory from './Components/DisputeManagement/DisputeCategories/AddNewCategory';
import AllDisputesDetail from './Components/DisputeManagement/AllDisputes/AllDisputesDetail';
import ReportAndAnalytics from './Components/ReportAndAnalytics/ReportAndAnalytics';
import CreateBlogPost from './Components/CmsManagement/Blog/CreateBlogPost';
import CreateCustomPage from './Components/CmsManagement/Page/CreateCustomPage';
import BlogList from './Components/CmsManagement/Blog/BlogList';
import SystemSetting from './Components/SystemSetting/SystemSetting';
import PayoutsDetail from './Components/PayoutManagement/Payouts/PayoutsDetail';
import RefundsDetail from './Components/PayoutManagement/Refunds/RefundsDetail';
import TransactionsDetail from './Components/PayoutManagement/Transactions/TransactionsDetail';
import SellerVehicleDetail from './Components/UserManagement/SellerVehicleDetail';
import BuyerKycVerification from './Components/KycVerification/BuyerKycVerification';
import SellerKycVerification from './Components/KycVerification/SellerKycVerification';
import BuyerKycVerificationDetail from './Components/KycVerification/BuyerKycVerificationDetail';
import SellerKycVerificationDetail from './Components/KycVerification/SellerKycVerificationDetail';
import VehicleApprovalsDetail from './Components/VehicleApprovals/VehicleApprovalsDetail';
import BidManagementDetail from './Components/BidManagement/BidManagementDetail';
import Notifications from './Components/Notifications';
import AddNewManagerForm from './Components/UserManagement/AddNewUser/AddNewManagerForm';
import Manager from './Components/UserManagement/Manager';
import ManagerDetail from './Components/UserManagement/ManagerDetail';
import EditVehicle from './Components/SharedComponents/EditVehicle';
import AllTickets from './Components/SupportManagement/AllTickets';
import AllTicketsDetail from './Components/SupportManagement/AllTicketsDetail';
import CallRequests from './Components/SupportManagement/CallRequests';
import CallRequestsDetail from './Components/SupportManagement/CallRequestsDetail';
import LiveChat from './Components/LiveChat/LiveChat';
import Review from './Components/Review/Review';
import FaqManagement from './Components/CmsManagement/FaqManagement/FaqManagement';
import SiteSetting from './Components/CmsManagement/SiteSetting/SiteSetting';
import PageList from './Components/CmsManagement/Page/PageList';
import InquiryManagement from './Components/Inquiries/InquiryManagement';
import AiUsage from './Components/AiUsage.jsx/AiUsage';
import Subscribers from './Components/Subscribers/Subscribers';

const MANAGER_LANDING = [
  ['manageUsers', 'buyers'],
  ['manageVehicles', 'vehicle-approvals'],
  ['manageAuctions', 'all-auctions'],
  ['manageBids', 'bid-management'],
  ['managePayments', 'all-payments'],
  ['managePayouts', 'payouts'],
  ['manageReports', 'reports-analytics'],
  ['manageLiveChat', 'live-chat'],
];

const getLandingPage = (admin) => {
  if (admin?.role === 'admin') return 'dashboard';
  const hit = MANAGER_LANDING.find(([key]) => admin?.permissions?.[key] === true);
  return hit ? hit[1] : 'notifications';
};

function App() {

  const token = useAdminAuthStore((state) => state.token);

  const admin = useAdminAuthStore((state) => state.admin);
  const isAdmin = admin?.role === 'admin';

  const [currentPage, setCurrentPage] = useState('support');
  const [sideBarCollapsed, setSideBarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);

  // buyer-seller-staff
  const [selectedBuyerId, setSelectedBuyerId] = useState(null);
  const [selectedSellerId, setSelectedSellerId] = useState(null);
  const [selectedManagerId, setSelectedManagerId] = useState(null);

  const [selectedVehicleId, setSelectedVehicleId] = useState(null);

  const [editReturnPage, setEditReturnPage] = useState('all-auctions');

  // vehicle approvals
  const [selectedVehicleAppId, setSelectedVehicleAppId] = useState(null);

  // auct management
  const [selectedAuction, setSelectedAuction] = useState(null);

  // bid mnagement
  const [selectedBidId, setSelectedBidId] = useState(null);

  // pay management 
  const [selectedPaymentId, setSelectedPaymentId] = useState(null);
  const [selectedPayoutId, setSelectedPayoutId] = useState(null);
  const [selectedRefundId, setSelectedRefundId] = useState(null);
  const [selectedTransactionId, setSelectedTransactionId] = useState(null);
  const [selectedGatewayId, setSelectedGatewayId] = useState(null);

  // dis man
  const [selectedCategoryId, setSelectedCategoryId] = useState(null);
  const [selectedAllDisputeId, setSelectedAllDisputeId] = useState(null);

  // support
  const [selectedTicketId, setSelectedTicketId] = useState(null);
  const [selectedCallRequestId, setSelectedCallRequestId] = useState(null);

  // cms man
  const [editingBlog, setEditingBlog] = useState(null);
  const [editingPage, setEditingPage] = useState(null);

  // kyc
  const [selectedBuyerKycId, setSelectedBuyerKycId] = useState(null);
  const [selectedSellerKycId, setSelectedSellerKycId] = useState(null);

  const handleToggleSidebar = () => {
    if (window.innerWidth < 1024) {
      setMobileSidebarOpen((prev) => !prev);
    } else {
      setSideBarCollapsed((prev) => !prev);
    }
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
    setMobileSidebarOpen(false);
  };

  useEffect(() => {
    if (token) {
      setCurrentPage('dashboard');
    }
  }, [token]);

  useEffect(() => {
    if (token && admin && admin.role !== 'admin' && currentPage === 'dashboard') {
      setCurrentPage(getLandingPage(admin));
    }
  }, [token, admin, currentPage]);

  // Global Toaster 
  const globalToaster = (
    <Toaster
      position="top-center"
      reverseOrder={false}
      toastOptions={{
        duration: 3000,
        style: {
          fontFamily: 'sans-serif',
          fontSize: '14px',
          zIndex: 9999,
        },
      }}
    />
  );

  // if not token show only login
  if (!token) {
    return (
      <>
        {globalToaster}
        <Login />
      </>
    )
  }

  // navigation to detail page - global search
  const handleSearchSelect = (r) => {
    switch (r.page) {
      case 'vehicle-approvals-detail': setSelectedVehicleAppId(r.id); break;
      case 'live-auction-detail':
      case 'upcoming-auction-detail':
      case 'canceled-auction-detail':
      case 'completed-auction-detail': setSelectedAuction({ _id: r.id }); break;
      case 'all-payments-detail': setSelectedPaymentId(r.id); break;
      case 'payouts-detail': setSelectedPayoutId(r.id); break;
      case 'all-disputes-detail': setSelectedAllDisputeId(r.id); break;
      case 'buyer-detail': setSelectedBuyerId(r.id); break;
      case 'seller-detail': setSelectedSellerId(r.id); break;
      case 'all-tickets-detail': setSelectedTicketId(r.id); break;
      default: return;
    }
    handlePageChange(r.page);
  };

  // user mang - buyer detail
  const handleViewBuyer = (buyer) => {
    setSelectedBuyerId(buyer._id);
    setCurrentPage('buyer-detail');
  };

  // user mang - seller detail
  const handleViewSeller = (seller) => {
    setSelectedSellerId(seller._id);
    setCurrentPage('seller-detail');
  };

  // edit vehicle
  const openEditVehicle = (vehicleId, fromPage) => {
    setSelectedVehicleId(vehicleId);
    setEditReturnPage(fromPage);
    setCurrentPage('edit-vehicle');
  };

  return (
    <>
      {globalToaster}

      <div className='min-h-screen bg-white transition-all duration-500'>

        {mobileSidebarOpen && (
          <div
            onClick={() => setMobileSidebarOpen(false)}
            className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          />
        )}

        {/* sidebar call */}
        <div className='flex h-screen overflow-hidden'>
          <Sidebar
            collapsed={sideBarCollapsed}
            mobileOpen={mobileSidebarOpen}
            onCloseMobile={() => setMobileSidebarOpen(false)}
            onToggle={handleToggleSidebar}
            currentPage={currentPage}
            onPageChange={handlePageChange}
            openLogoutModal={() => setIsLogoutModalOpen(true)}
          />

          {/* header call */}
          <div className='flex-1 flex flex-col overflow-hidden'>
            <Header
              setCurrentPage={setCurrentPage}
              sidebarCollapsed={sideBarCollapsed}
              onToggleSideBar={handleToggleSidebar}
              onSelectSearchResult={handleSearchSelect}
            />

            <main className='flex overflow-y-auto bg-transparent'>
              <div className='p-6 space-y-6 w-full'>

                {/* dashboard */}
                {currentPage === "dashboard" && isAdmin && <Dashboard setCurrentPage={setCurrentPage} />}

                {/* user management */}
                {currentPage === 'buyers' && <Buyer onViewBuyer={handleViewBuyer} setCurrentPage={setCurrentPage} />}
                {currentPage === 'buyer-detail' && <BuyerDetail buyerId={selectedBuyerId} setCurrentPage={setCurrentPage} />}

                {currentPage === 'sellers' && <Seller onViewSeller={handleViewSeller} setCurrentPage={setCurrentPage} />}
                {currentPage === 'seller-detail' && <SellerDetail sellerId={selectedSellerId} setSelectedVehicleId={setSelectedVehicleId} setSelectedTransactionId={setSelectedTransactionId} setCurrentPage={setCurrentPage} />}
                {currentPage === 'seller-vehicle-detail' && <SellerVehicleDetail vehicleId={selectedVehicleId} setCurrentPage={setCurrentPage} />}

                {currentPage === 'manager' && <Manager setSelectedManagerId={setSelectedManagerId} setCurrentPage={setCurrentPage} />}
                {currentPage === 'manager-detail' && <ManagerDetail managerId={selectedManagerId} setCurrentPage={setCurrentPage} />}

                {/* user management - form : buyer, seller, staff */}
                {currentPage === 'add-new-buyer' && <AddNewBuyerForm setCurrentPage={setCurrentPage} />}
                {currentPage === 'add-new-seller' && <AddNewSellerForm setCurrentPage={setCurrentPage} />}
                {currentPage === 'add-new-manager' && <AddNewManagerForm setCurrentPage={setCurrentPage} />}

                {/* vehicle approval */}
                {currentPage === 'vehicle-approvals' && <VehicleApprovals setSelectedVehicleAppId={setSelectedVehicleAppId} setCurrentPage={setCurrentPage} />}
                {currentPage === 'vehicle-approvals-detail' && <VehicleApprovalsDetail vehicleAppId={selectedVehicleAppId} onEditVehicle={openEditVehicle} setCurrentPage={setCurrentPage} />}

                {/* auction management */}
                {currentPage === 'all-auctions' && <AllAuctions setCurrentPage={setCurrentPage} setSelectedAuction={setSelectedAuction} />}

                {/* auc man - live */}
                {currentPage === 'live-auctions' &&
                  <LiveAuctions setCurrentPage={setCurrentPage}
                    onSelectVehicle={(auction) => {
                      setSelectedAuction(auction);
                      setCurrentPage('live-auction-detail');
                    }}
                  />
                }
                {currentPage === 'live-auction-detail' && (
                  <LiveAuctionsDetail setCurrentPage={setCurrentPage} auction={selectedAuction} onEditVehicle={openEditVehicle} />
                )}

                {/* auc man - upcoming */}
                {currentPage === 'upcoming-auctions' &&
                  <UpcomingAuctions
                    setCurrentPage={setCurrentPage}
                    onSelectVehicle={(auction) => {
                      setSelectedAuction(auction);
                      setCurrentPage('upcoming-auction-detail');
                    }}
                  />
                }
                {currentPage === 'upcoming-auction-detail' && (
                  <UpcomingAuctionsDetail setCurrentPage={setCurrentPage} auction={selectedAuction} onEditVehicle={openEditVehicle} />
                )}

                {/* auc man - cancelled */}
                {currentPage === 'canceled-auctions' &&
                  <CancelledAuctions
                    setCurrentPage={setCurrentPage}
                    onSelectVehicle={(auction) => {
                      setSelectedAuction(auction);
                      setCurrentPage('canceled-auction-detail');
                    }}
                  />
                }
                {currentPage === 'canceled-auction-detail' && (
                  <CancelledAuctionsDetail setCurrentPage={setCurrentPage} auction={selectedAuction} onEditVehicle={openEditVehicle} />
                )}

                {/* auc man - completed */}
                {currentPage === 'completed-auctions' &&
                  <CompletedAuctions
                    setCurrentPage={setCurrentPage}
                    onSelectVehicle={(auction) => {
                      setSelectedAuction(auction);
                      setCurrentPage('completed-auction-detail');
                    }}
                  />
                }
                {currentPage === 'completed-auction-detail' && (
                  <CompletedAuctionsDetail setCurrentPage={setCurrentPage} auction={selectedAuction} onEditVehicle={openEditVehicle} />
                )}

                {/* edit vehicle / auction */}
                {currentPage === 'edit-vehicle' && <EditVehicle vehicleId={selectedVehicleId} returnPage={editReturnPage} setCurrentPage={setCurrentPage} />}

                {/* bid management */}
                {currentPage === 'bid-management' && <BidManagement setSelectedBidId={setSelectedBidId} setCurrentPage={setCurrentPage} />}
                {currentPage === 'bid-management-detail' && <BidManagementDetail bidId={selectedBidId} setCurrentPage={setCurrentPage} />}

                {/* payout management - all payments */}
                {currentPage === 'all-payments' &&
                  <AllPayments
                    setCurrentPage={setCurrentPage}
                    setSelectedPaymentId={setSelectedPaymentId}
                  />
                }
                {currentPage === 'all-payments-detail' &&
                  <AllPaymentsDetail
                    setCurrentPage={setCurrentPage}
                    paymentId={selectedPaymentId}
                  />
                }

                {/* payout management - sales */}
                {currentPage === 'sales' && <Sales setCurrentPage={setCurrentPage} />}

                {/* payout management - payouts */}
                {currentPage === 'payouts' && <Payouts setSelectedPayoutId={setSelectedPayoutId} setCurrentPage={setCurrentPage} />}
                {currentPage === 'payouts-detail' && <PayoutsDetail payoutId={selectedPayoutId} setCurrentPage={setCurrentPage} />}

                {/* payout management - refunds */}
                {currentPage === 'refunds' && <Refunds setSelectedRefundId={setSelectedRefundId} setCurrentPage={setCurrentPage} />}
                {currentPage === 'refunds-detail' && <RefundsDetail refundId={selectedRefundId} setSelectedPaymentId={setSelectedPaymentId} setCurrentPage={setCurrentPage} />}

                {/* payout management - transactions */}
                {currentPage === 'transactions' && <Transactions setSelectedTransactionId={setSelectedTransactionId} setCurrentPage={setCurrentPage} />}
                {currentPage === 'transactions-detail' && <TransactionsDetail transactionId={selectedTransactionId} setCurrentPage={setCurrentPage} />}

                {/* payout management - pay gateway */}
                {currentPage === 'payment-gateways' &&
                  <PaymentGateway setSelectedGatewayId={setSelectedGatewayId} setCurrentPage={setCurrentPage} />}

                {currentPage === 'payment-gateways-detail' &&
                  <PaymentGatewayDetails
                    setCurrentPage={setCurrentPage}
                    gatewayId={selectedGatewayId}
                  />
                }

                {/* payout management - add new gateway */}
                {currentPage === 'add-new-payment-gateway' &&
                  <AddNewPaymentGatewayForm
                    setCurrentPage={setCurrentPage}
                  />
                }

                {/* dispute management - all dispute */}
                {currentPage === 'all-disputes' && <AllDisputes setSelectedAllDisputeId={setSelectedAllDisputeId} setCurrentPage={setCurrentPage} />}
                {currentPage === 'all-disputes-detail' &&
                  <AllDisputesDetail
                    disputeId={selectedAllDisputeId}
                    setSelectedPaymentId={setSelectedPaymentId}
                    setCurrentPage={setCurrentPage}
                  />
                }

                {/* dispute management - dispute cat */}
                {currentPage === 'dispute-categories' && <DisputeCategories setSelectedCategoryId={setSelectedCategoryId} setCurrentPage={setCurrentPage} />}
                {currentPage === 'add-new-category' && <AddNewCategory setCurrentPage={setCurrentPage} />}
                {currentPage === 'edit-dispute-category' && <EditDisputeCategory categoryId={selectedCategoryId} setCurrentPage={setCurrentPage} />}

                {/* support management */}
                {currentPage === 'all-tickets' && <AllTickets setSelectedTicketId={setSelectedTicketId} setCurrentPage={setCurrentPage} />}
                {currentPage === 'all-tickets-detail' && <AllTicketsDetail ticketId={selectedTicketId} setCurrentPage={setCurrentPage} />}

                {currentPage === 'call' && <CallRequests setSelectedCallRequestId={setSelectedCallRequestId} setCurrentPage={setCurrentPage} />}
                {currentPage === 'call-detail' && <CallRequestsDetail callRequestId={selectedCallRequestId} setCurrentPage={setCurrentPage} />}

                {/* report & analytics */}
                {currentPage === 'reports-analytics' && <ReportAndAnalytics setCurrentPage={setCurrentPage} />}

                {/* cms management */}
                {currentPage === 'all-pages' && <PageList setCurrentPage={setCurrentPage} setEditingPage={setEditingPage} />}
                {currentPage === 'create-custom-page' && <CreateCustomPage key={editingPage?._id} initialData={editingPage} setCurrentPage={setCurrentPage} />}

                {currentPage === 'all-blogs' && <BlogList setCurrentPage={setCurrentPage} setEditingBlog={setEditingBlog} />}
                {currentPage === 'create-blog-post' && <CreateBlogPost key="new" setCurrentPage={setCurrentPage} />}
                {currentPage === 'edit-blog-post' && (
                  <CreateBlogPost setCurrentPage={setCurrentPage} initialData={editingBlog} key={editingBlog?._id} />
                )}

                {currentPage === 'faq-management' && <FaqManagement setCurrentPage={setCurrentPage} />}

                {currentPage === 'site-setting' && <SiteSetting setCurrentPage={setCurrentPage} />}

                {/* inquires */}
                {currentPage === 'inquiries' && <InquiryManagement setCurrentPage={setCurrentPage} />}

                {/* kyc verification */}
                {currentPage === 'buyer-kyc' && <BuyerKycVerification setSelectedBuyerKycId={setSelectedBuyerKycId} setCurrentPage={setCurrentPage} />}
                {currentPage === 'buyer-kyc-detail' && <BuyerKycVerificationDetail buyerKycId={selectedBuyerKycId} setCurrentPage={setCurrentPage} />}

                {currentPage === 'seller-kyc' && <SellerKycVerification setSelectedSellerKycId={setSelectedSellerKycId} setCurrentPage={setCurrentPage} />}
                {currentPage === 'seller-kyc-detail' && <SellerKycVerificationDetail sellerKycId={selectedSellerKycId} setCurrentPage={setCurrentPage} />}

                {/* system setting */}
                {currentPage === 'system-settings' && <SystemSetting setCurrentPage={setCurrentPage} />}

                {/* ai usage */}
                {currentPage === 'ai-usage' && isAdmin && <AiUsage setCurrentPage={setCurrentPage} />}

                {/* notifications */}
                {currentPage === 'notifications' && <Notifications setCurrentPage={setCurrentPage} />}

                {/* live chat */}
                {currentPage === 'live-chat' && <LiveChat setCurrentPage={setCurrentPage} />}

                {/* review */}
                {currentPage === 'review' && <Review setCurrentPage={setCurrentPage} />}

                {/* subscribers */}
                {currentPage === 'subscribers' && <Subscribers setCurrentPage={setCurrentPage} />}

                {/* logout */}
                {isLogoutModalOpen && (
                  <Logout onClose={() => setIsLogoutModalOpen(false)} />
                )}
              </div>
            </main>
          </div>
        </div>
      </div>
    </>
  )
};

export default App;