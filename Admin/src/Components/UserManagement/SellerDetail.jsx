
import React, { useState } from 'react';
import {
    Star, Eye, FileText, Car, UploadCloud, Download,
} from 'lucide-react';

import FormPageHeader from './Shared/FormPageHeader';
import SellerOverviewTab from './SellerOverviewTab';
import SellerBusinessInfoTab from './SellerBusinessInfoTab';
import SellerDocumentsTab from './SellerDocumentsTab';
import SellerListingsTab from './SellerListingTab';
import SellerTransactionsTab from './SellerTransactionsTab';
import SellerReviewsTab from './SellerReviewsTab';
import AccountStatusCard from './Shared/AccountStatusCard';
import BusinessOverviewCard from './Shared/BusinessOverviewCard';
import QuickActionsCard from '../SharedComponents/QuickActionsCard';
import DocumentsPreview from './DocumentsPreview';
import NeedHelp from './Shared/NeedHelp';
import ListingPerformanceSummary from './ListingPerformanceSummary';
import SummaryDonutCard from '../SharedComponents/SummaryDonutCard';
import CheckListCard from './CheckListCard';
import PageLoader from '../SharedComponents/PageLoader';
import { motion } from 'framer-motion';

import { useGetSellerById } from '../../hooks/useSeller';
import { useGetSellerListingStats } from '../../hooks/useVehicle';
import { useGetSellerReviews } from '../../hooks/useReview';

// acc status
const KYC_DOCS = [
    { key: 'tradeLicense', label: 'Trade License' },
    { key: 'emiratesId', label: 'Emirates ID' },
    { key: 'bankStatement', label: 'Bank Statement' },
    { key: 'vatCertificate', label: 'VAT Certificate' },
];

const docStatus = (doc) => (doc?.url ? (doc.status || 'pending') : 'not uploaded');

const computeKycStatus = (seller) => {
    const statuses = KYC_DOCS.map((d) => docStatus(seller[d.key])).filter((s) => s !== 'not uploaded');

    if (!statuses.length) return 'pending';
    if (statuses.includes('rejected')) return 'rejected';
    if (statuses.includes('pending')) return 'pending';
    return 'approved';
};

function SellerDetail({ sellerId, setSelectedVehicleId, setSelectedTransactionId, setCurrentPage }) {

    const [isEditing, setIsEditing] = useState(false);
    const [activeTab, setActiveTab] = useState('overview');

    const { data: sellerData, isLoading, isError } = useGetSellerById(sellerId);
    const seller = sellerData?.data;

    const { data: listingStatsData } = useGetSellerListingStats(sellerId);
    const ls = listingStatsData?.data;

    const { data: reviewData } = useGetSellerReviews(sellerId, { page: 1, enabled: activeTab === 'reviews' });
    const rs = reviewData?.summary;

    const [editData, setEditData] = useState(seller);

    // tabs
    const tabs = [
        { id: 'overview', label: 'Overview' },
        { id: 'business', label: 'Business Information' },
        { id: 'documents', label: 'Documents' },
        { id: 'listings', label: 'Listings' },
        { id: 'transactions', label: 'Transactions' },
        { id: 'reviews', label: 'Reviews' },
    ];

    // right side cards - rendering
    const sellerRightColumnMap = {
        overview: ['accountStatus', 'businessOverview', 'quickActions'],
        business: ['businessOverview', 'quickActions', 'documentsPreview'],
        documents: ['documentSummary', 'checkListCard', 'needHelp'],
        listings: ['listingSummary', 'listingOverview', 'quickActions', 'needHelp'],
        transactions: ['needHelp'],
        reviews: ['reviewSummary', 'needHelp'],
    };

    const quickActionsByTab = {
        overview: [
            { label: "View Listings", icon: Eye, onClick: () => setActiveTab('listings') },
            { label: "View Transactions", icon: FileText, onClick: () => setActiveTab('transactions') },
            { label: "View Reviews", icon: Star, onClick: () => setActiveTab('reviews') },
        ],
        business: [
            { label: "View Listings", icon: Eye, onClick: () => setActiveTab('listings') },
            { label: "View Transactions", icon: FileText, onClick: () => setActiveTab('transactions') },
            { label: "View Reviews", icon: Star, onClick: () => setActiveTab('reviews') },
        ],
        listings: [
            { label: "Manage Listings", icon: Car, onClick: () => setActiveTab('listings') },
            { label: "Bulk Upload", icon: UploadCloud, onClick: () => { } },
            { label: "Download Listing Report", icon: Download, onClick: () => setActiveTab('listings') },
        ],
    };

    if (!seller) return null;

    // support nested obj format
    const updateField = (name, value) => {
        setEditData((prev) => {
            if (!name.includes('.')) {
                return { ...prev, [name]: value };
            }

            const [parentKey, childKey] = name.split('.');
            return {
                ...prev,
                [parentKey]: {
                    ...prev[parentKey],
                    [childKey]: value,
                },
            };
        });
    };

    const data = isEditing ? editData : seller;

    // doc side card
    const computeDocumentSummary = (seller) => {
        const docs = [
            seller.tradeLicense,
            seller.emiratesId,
            seller.bankStatement,
            seller.vatCertificate,
        ];

        const counts = { approved: 0, pending: 0, rejected: 0, notUploaded: 0 };

        docs.forEach((doc) => {
            if (!doc?.url) {
                counts.notUploaded += 1;
            } else if (doc.status === 'approved') {
                counts.approved += 1;
            } else if (doc.status === 'rejected') {
                counts.rejected += 1;
            } else {
                counts.pending += 1;
            }
        });

        return counts;
    };

    if (isLoading) {
  return (
    <PageLoader
      title="Loading seller detail..."
      subtitle="Fetching seller listings and auction activity"
    />
  );
}
    if (isError || !seller) return <div>Seller not found</div>;

    return (
        <div>
            {/* heading */}
            <FormPageHeader
                title="Seller Details"
                breadcrumbItems={[
                    { label: 'Dashboard', onClick: () => setCurrentPage('dashboard') },
                    { label: 'Sellers', onClick: () => setCurrentPage('sellers') },
                    { label: 'Seller Details' },
                ]}
                onBack={() => setCurrentPage('sellers')}
                backLabel="Back to Sellers"
                backLabelOnMob="Back"
            />

            {/* seller detail */}
            <div className="grid grid-cols-1 xl:grid-cols-3 pb-6 gap-6 items-start">

                {/* left side - section */}
                <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ type: "spring", stiffness: 280, damping: 24 }}
                    className="w-full min-w-0 space-y-6 lg:col-span-2"
                >
                    <div className="w-full min-w-0 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm sm:p-5 md:p-6">

                        {/* Header Section */}
                        <div className="mb-6 sm:mb-8 md:mb-10">
                            <div className="flex min-w-0 flex-col items-start gap-3.5 sm:flex-row sm:items-start sm:gap-4">
                                <img
                                    src={
                                        seller.profileImage ||
                                        "https://thumbs.dreamstime.com/b/default-avatar-profile-icon-vector-social-media-user-image-182145777.jpg"
                                    }
                                    alt={seller.fullName || "Seller avatar"}
                                    className="h-14 w-14 shrink-0 rounded-full bg-slate-100 object-cover sm:h-16 sm:w-16"
                                />

                                <div className="min-w-0 flex-1">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <h2 className="wrap-break-word text-base font-bold text-slate-900 sm:text-lg">
                                            {seller.fullName || "--"}
                                        </h2>

                                        {seller.accountStatus === "suspended" ? (
                                            <span className="whitespace-nowrap rounded-md bg-red-50 px-2 py-0.5 text-xs font-semibold text-red-700">
                                                Suspended
                                            </span>
                                        ) : (
                                            seller.status === "approved" && (
                                                <span className="whitespace-nowrap rounded-md bg-green-50 px-2 py-0.5 text-xs font-semibold text-green-700">
                                                    Approved
                                                </span>
                                            )
                                        )}
                                    </div>

                                    <p className="mt-1 wrap-break-word text-xs text-slate-500 sm:text-sm">
                                        <span className="font-semibold text-slate-900">
                                            Seller ID: {seller.sellerId || "--"}
                                        </span>
                                    </p>

                                    <div className="mt-0.5 flex min-w-0 flex-wrap items-baseline gap-1 text-xs text-slate-500 sm:text-sm">
                                        <span className="shrink-0">Member Since:</span>
                                        <span className="wrap-break-word text-slate-600">
                                            {seller.createdAt
                                                ? new Date(seller.createdAt).toLocaleString("en-US", {
                                                    month: "short",
                                                    day: "2-digit",
                                                    year: "numeric",
                                                    hour: "2-digit",
                                                    minute: "2-digit",
                                                    hour12: true,
                                                })
                                                : "--"}
                                        </span>
                                    </div>

                                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs text-slate-500 sm:text-sm">
                                        <span>Rating:</span>
                                        <Star
                                            className="h-4 w-4 shrink-0 text-yellow-400"
                                            fill="#FACC15"
                                        />
                                        <span className="font-semibold text-slate-900">
                                            {seller.ratingAverage || 0}
                                        </span>
                                        <span>({seller.ratingCount || 0} Reviews)</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Tab Bar */}
                        <div className="no-scrollbar mb-5 flex w-full min-w-0 items-center gap-5 overflow-x-auto border-b border-slate-100 sm:mb-6 sm:gap-8 md:gap-10">
                            {tabs.map((tab) => {
                                const isActive = activeTab === tab.id;
                                return (
                                    <motion.button
                                        key={tab.id}
                                        type="button"
                                        whileTap={{ scale: 0.96 }}
                                        onClick={() => setActiveTab(tab.id)}
                                        className={`relative shrink-0 cursor-pointer whitespace-nowrap pb-2.5 text-xs font-medium transition-colors sm:pb-3 sm:text-sm ${isActive
                                                ? "font-semibold text-[#D97706]"
                                                : "text-slate-500 hover:text-slate-700"
                                            }`}
                                    >
                                        {tab.label}

                                        {isActive && (
                                            <motion.span
                                                layoutId="sellerDetailActiveTab"
                                                transition={{
                                                    type: "spring",
                                                    stiffness: 380,
                                                    damping: 28,
                                                }}
                                                className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-[#D97706]"
                                            />
                                        )}
                                    </motion.button>
                                );
                            })}
                        </div>

                        {/* tabs */}
                        <div className="w-full min-w-0">
                            {activeTab === "overview" && (
                                <SellerOverviewTab
                                    data={data}
                                    isEditing={isEditing}
                                    updateField={updateField}
                                />
                            )}
                            {activeTab === "business" && (
                                <SellerBusinessInfoTab
                                    data={data}
                                    isEditing={isEditing}
                                    updateField={updateField}
                                />
                            )}
                            {activeTab === "documents" && (
                                <SellerDocumentsTab data={data} />
                            )}
                            {activeTab === "listings" && (
                                <SellerListingsTab
                                    data={data}
                                    sellerId={sellerId}
                                    setSelectedVehicleId={setSelectedVehicleId}
                                    setCurrentPage={setCurrentPage}
                                />
                            )}
                            {activeTab === "transactions" && (
                                <SellerTransactionsTab
                                    sellerId={sellerId}
                                    setSelectedTransactionId={setSelectedTransactionId}
                                    setCurrentPage={setCurrentPage}
                                />
                            )}
                            {activeTab === "reviews" && (
                                <SellerReviewsTab sellerId={sellerId} />
                            )}
                        </div>
                    </div>
                </motion.div>

                {/* right side - section */}
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-1 gap-6">

                    {/* acc status */}
                    {sellerRightColumnMap[activeTab].includes('accountStatus') && (
                        <AccountStatusCard fields={[
                            { label: 'KYC Status', value: computeKycStatus(seller), type: 'badge' },
                            { label: 'Account Status', value: seller.accountStatus === 'suspended' ? 'suspended' : seller.status, type: 'badge' },
                            { label: 'Email Verified', value: seller.isEmailVerified ? 'Yes' : 'No', type: 'text' },
                            { label: 'Phone Verified', value: seller.isPhoneVerified ? 'Yes' : 'No', type: 'text' },
                            ...KYC_DOCS.map((d) => ({
                                label: d.label,
                                value: docStatus(seller[d.key]),
                                type: 'badge',
                            })),
                        ]} />
                    )}

                    {/* business overview */}
                    {sellerRightColumnMap[activeTab].includes('businessOverview') && (
                        <BusinessOverviewCard fields={[
                            { label: "Total Listings", value: ls?.total ?? 0 },
                            { label: "Live Auctions", value: ls?.counts?.live ?? 0 },
                            { label: "Sold Vehicles", value: ls?.sold ?? 0 },
                            { label: "Total Bids Received", value: ls?.totalBids ?? 0 },
                            { label: "Average Rating", value: seller.ratingAverage || 0, count: seller.ratingCount || 0, isRating: true },
                        ]} />
                    )}

                    {/* doc preview */}
                    {sellerRightColumnMap[activeTab].includes('documentsPreview') && (
                        <DocumentsPreview
                            documents={[
                                {
                                    label: "Trade License",
                                    status: seller?.tradeLicense?.status,
                                },
                                {
                                    label: "Emirates ID",
                                    status: seller?.emiratesId?.status,
                                },
                                {
                                    label: "VAT Certificate",
                                    status: seller?.vatCertificate?.status,
                                },
                                {
                                    label: "Bank Statement",
                                    status: seller?.bankStatement?.status,
                                },
                            ]}
                        />
                    )}

                    {/* doc summary */}
                    {sellerRightColumnMap[activeTab].includes('documentSummary') && (() => {
                        const docSummary = computeDocumentSummary(seller);
                        const totalDocs = 4;
                        return (
                            <SummaryDonutCard
                                title="Document Summary"
                                centerValue={`${docSummary.approved}/${totalDocs}`}
                                centerLabel="VERIFIED"
                                showPercentage={false}
                                segments={[
                                    { name: 'Verified', value: docSummary.approved, color: '#10B981' },
                                    { name: 'Pending', value: docSummary.pending, color: '#3B82F6' },
                                    { name: 'Rejected', value: docSummary.rejected, color: '#F59E0B' },
                                    { name: 'Not Uploaded', value: docSummary.notUploaded, color: '#9CA3AF' },
                                ]}
                            />
                        );
                    })()}

                    {/* doc - guidlines */}
                    {sellerRightColumnMap[activeTab].includes('checkListCard') && (
                        <CheckListCard
                            title="Guidelines"
                            items={[
                                { label: "All documents must be clear and readable" },
                                { label: "File size should not exceed 5MB" },
                                { label: "Accepted formats: PDF, JPG, PNG" },
                                { label: "Ensure documents are valid and not expired" },
                                { label: "Trade License and VAT must be issued in UAE" },
                            ]}
                        />
                    )}

                    {/* listing overview */}
                    {sellerRightColumnMap[activeTab].includes('listingOverview') && (
                        <SummaryDonutCard
                            title="Listing Overview"
                            centerValue={String(ls?.total || 0)}
                            centerLabel="Total Listings"
                            showPercentage={false}
                            segments={[
                                { name: 'Live', value: ls?.counts?.live || 0, color: '#10B981' },
                                { name: 'Upcoming', value: ls?.counts?.upcoming || 0, color: '#3B82F6' },
                                { name: 'Sold', value: ls?.counts?.sold || 0, color: '#8B5CF6' },
                                { name: 'Unsold', value: (ls?.counts?.unsold || 0) + (ls?.counts?.['reserve-not-met'] || 0), color: '#F59E0B' },
                                { name: 'Canceled', value: ls?.counts?.canceled || 0, color: '#EF4444' },
                                { name: 'Draft', value: ls?.counts?.draft || 0, color: '#9CA3AF' },
                            ]}
                        />
                    )}

                    {/* listing summ */}
                    {sellerRightColumnMap[activeTab].includes('listingSummary') && (
                        <ListingPerformanceSummary stats={ls} />
                    )}

                    {/* review donut */}
                    {sellerRightColumnMap[activeTab].includes('reviewSummary') && (
                        <SummaryDonutCard
                            title="Review Summary"
                            centerValue={String(rs?.visible || 0)}
                            centerLabel="Visible Reviews"
                            showPercentage={false}
                            segments={[
                                { name: '5 Stars', value: rs?.breakdown?.[5] || 0, color: '#10B981' },
                                { name: '4 Stars', value: rs?.breakdown?.[4] || 0, color: '#3B82F6' },
                                { name: '3 Stars', value: rs?.breakdown?.[3] || 0, color: '#F59E0B' },
                                { name: '2 Stars', value: rs?.breakdown?.[2] || 0, color: '#EF4444' },
                                { name: '1 Star', value: rs?.breakdown?.[1] || 0, color: '#808080' },
                            ]}
                        />
                    )}

                    {/* quick action */}
                    {sellerRightColumnMap[activeTab].includes('quickActions') && (
                        <QuickActionsCard actions={quickActionsByTab[activeTab] || []} />
                    )}

                    {/* need help */}
                    {sellerRightColumnMap[activeTab].includes('needHelp') && (
                        <NeedHelp />
                    )}
                </div>
            </div>
        </div>
    )
}

export default SellerDetail;