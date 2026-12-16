
import React, { useState } from 'react';
import {
    Download, Gavel, FileCheck, Award, XCircle, ShieldCheck, MapPin, Ban, UserCheck
} from 'lucide-react';

import InputField from './Shared/InputField';
import FormPageHeader from './Shared/FormPageHeader';
import AccountStatusCard from './Shared/AccountStatusCard';
import PageLoader from '../SharedComponents/PageLoader';
import { motion } from 'framer-motion';

import { useGetBuyerById, useGetBuyerActivityStats } from '../../hooks/useBuyer';
import { formatLabel, formatPrice } from '../utils/formatter';

const summaryListVariants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: {
            delayChildren: 0.05,
            staggerChildren: 0.06,
        },
    },
};

const summaryRowVariants = {
    hidden: { opacity: 0, y: 10 },
    visible: {
        opacity: 1,
        y: 0,
        transition: {
            type: 'spring',
            stiffness: 320,
            damping: 24,
        },
    },
};

export function PurchaseSummary({ stats }) {
    const rows = [
        {
            label: 'Total Spent',
            value: formatPrice(stats?.spent?.amount || 0),
            sub: `${stats?.spent?.count || 0} paid orders`,
            bold: true,
        },
        {
            label: 'Pending Payment',
            value: formatPrice(stats?.pending?.amount || 0),
            sub: `${stats?.pending?.count || 0} orders`,
        },
        {
            label: 'Refunded',
            value: formatPrice(stats?.refunded?.amount || 0),
            sub: `${stats?.refunded?.count || 0} refunds`,
        },
    ];

    return (
        <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 280, damping: 24 }}
            className="w-full min-w-0 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm sm:p-5 md:p-6"
        >
            <h3 className="mb-3.5 text-sm font-bold text-slate-900 sm:mb-4 md:text-base">
                Purchase Summary
            </h3>

            <motion.div
                variants={summaryListVariants}
                initial="hidden"
                animate="visible"
                className="divide-y divide-slate-100"
            >
                {rows.map((r) => (
                    <motion.div
                        key={r.label}
                        variants={summaryRowVariants}
                        whileHover={{ x: 2 }}
                        transition={{ type: 'spring', stiffness: 400, damping: 22 }}
                        className="flex items-start justify-between gap-3 py-2.5 first:pt-0 last:pb-0 sm:items-center sm:py-3"
                    >
                        <div className="min-w-0">
                            <span className="block truncate text-xs font-medium text-slate-500 sm:text-sm">
                                {r.label}
                            </span>
                            <div className="mt-0.5 text-[11px] text-slate-400">
                                {r.sub}
                            </div>
                        </div>

                        <span
                            className={`shrink-0 text-right text-xs text-slate-900 sm:text-sm ${r.bold ? 'font-bold text-[#0B1E3D]' : 'font-semibold'
                                }`}
                        >
                            {r.value}
                        </span>
                    </motion.div>
                ))}
            </motion.div>
        </motion.div>
    );
}

function BuyerDetail({ buyerId, setCurrentPage }) {

    const { data: buyerData, isLoading, isError } = useGetBuyerById(buyerId);
    const buyer = buyerData?.data;

    const { data: actData } = useGetBuyerActivityStats(buyerId);
    const act = actData?.data;

    const [isEditing, setIsEditing] = useState(null);
    const [editData, setEditData] = useState(buyer);

    const updateField = (name, value) => {
        setEditData((prev) => ({ ...prev, [name]: value }));
    };

    const data = isEditing ? editData : buyer;

    const activityStats = [
        { label: "Auctions Participated", value: act?.participated ?? '--', icon: Gavel, color: "text-blue-600 bg-blue-50" },
        { label: "Bids Placed", value: act?.bidsPlaced ?? '--', icon: FileCheck, color: "text-emerald-600 bg-emerald-50" },
        { label: "Auctions Won", value: act?.won ?? '--', icon: Award, color: "text-purple-600 bg-purple-50" },
        { label: "Auctions Lost", value: act?.lost ?? '--', icon: XCircle, color: "text-orange-500 bg-orange-50" },
    ];

    const personalFields = [
        { label: "First Name", name: "firstName", value: data?.firstName },
        { label: "last Name", name: "lastName", value: data?.lastName },
        { label: "Email Address", name: "email", value: data?.email, badge: buyer?.isEmailVerified ? "Verified" : null },
        { label: "Date of Birth", name: "dob", value: data?.dob ? new Date(data.dob).toLocaleDateString() : null },
        { label: "Phone Number", name: "mobile", value: data?.mobile, badge: buyer?.isMobileVerified ? "Verified" : null },
        { label: "Gender", name: "gender", value: formatLabel(data?.gender) },
        { label: "Nationality", name: "nationality", value: formatLabel(data?.nationality) },
        { label: "Country", name: "country", value: formatLabel(data?.country) },
        { label: "Emirate", name: "emirate", value: formatLabel(data?.emirate) },
        { label: "City", name: "city", value: formatLabel(data?.city) },
        { label: "Address", name: "address", value: data?.address },
        { label: "Pincode", name: "pincode", value: data?.pincode }
    ];

    if (isLoading) {
  return (
    <PageLoader
      title="Loading buyer detail..."
      subtitle="Fetching buyer profiles and bidding activity"
    />
  );
}
    if (isError || !buyer) return <div>Buyer not found</div>;

    return (
        <div>
            {/* heading */}
            <FormPageHeader
                title="Buyer Details"
                breadcrumbItems={[
                    { label: 'Dashboard', onClick: () => setCurrentPage('dashboard') },
                    { label: 'Buyers', onClick: () => setCurrentPage('buyers') },
                    { label: 'Buyer Details' },
                ]}
                onBack={() => setCurrentPage('buyers')}
                backLabel="Back to Buyers"
                backLabelOnMob="Back"
            />

            {/* buyer detail */}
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
                            <div className="flex min-w-0 flex-col items-start gap-3.5 sm:flex-row sm:items-center sm:gap-4">
                                <img
                                    src={
                                        buyer.profileImageUrl ||
                                        "https://thumbs.dreamstime.com/b/default-avatar-profile-icon-vector-social-media-user-image-182145777.jpg"
                                    }
                                    alt={buyer.firstName || "Buyer avatar"}
                                    className="h-14 w-14 shrink-0 rounded-full bg-slate-100 object-cover sm:h-16 sm:w-16"
                                />

                                <div className="min-w-0 flex-1">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <h2 className="break-words text-base font-bold text-slate-900 sm:text-lg">
                                            {`${buyer.firstName || ""} ${buyer.lastName || ""}`.trim() || "--"}
                                        </h2>

                                        {buyer.kycStatus === "approved" && (
                                            <span className="whitespace-nowrap rounded-md bg-green-50 px-2 py-0.5 text-xs font-semibold text-green-700">
                                                Verified
                                            </span>
                                        )}
                                    </div>

                                    <p className="mt-1 break-words text-xs text-slate-500 sm:text-sm">
                                        Buyer ID:
                                        <span className="ml-1 font-semibold text-slate-900">
                                            {buyer.buyerId || "--"}
                                        </span>
                                    </p>

                                    <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
                                        Member Since:
                                        <span className="ml-1">
                                            {buyer.createdAt
                                                ? new Date(buyer.createdAt).toLocaleDateString()
                                                : "--"}
                                        </span>
                                    </p>
                                </div>
                            </div>
                        </div>

                        <hr className="my-4 border-slate-100 md:my-6" />

                        {/* Personal Information */}
                        <div className="mb-6 md:mb-8">
                            <h3 className="mb-4 text-sm font-bold text-slate-900 sm:text-base">
                                Personal Information
                            </h3>
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
                                {personalFields.map((item, i) => (
                                    <div key={item.name || i} className="min-w-0">
                                        {isEditing ? (
                                            <InputField
                                                label={item.label}
                                                name={item.name}
                                                value={item.value || ""}
                                                onChange={updateField}
                                            />
                                        ) : (
                                            <>
                                                <p className="text-xs uppercase text-slate-500">{item.label}</p>
                                                <div className="mt-0.5 flex flex-wrap items-center gap-2">
                                                    <p className="break-words text-sm font-semibold text-slate-700">
                                                        {item.value || "--"}
                                                    </p>
                                                    {item.badge && (
                                                        <span className="rounded bg-green-50 px-1.5 py-0.5 text-[10px] font-semibold text-green-600">
                                                            {item.badge}
                                                        </span>
                                                    )}
                                                </div>
                                            </>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>

                        <hr className="my-4 border-slate-100 md:my-6" />

                        {/* Account Information */}
                        <div className="mb-6 md:mb-8">
                            <h3 className="mb-4 text-sm font-bold text-slate-900 sm:text-base">
                                Account Information
                            </h3>
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
                                {/* acc status */}
                                <div className="min-w-0">
                                    <p className="mb-1 text-xs uppercase text-slate-500">
                                        Account Status
                                    </p>
                                    {isEditing ? (
                                        <select
                                            value={editData.status || ""}
                                            onChange={(e) => updateField("status", e.target.value)}
                                            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-700 sm:w-auto"
                                        >
                                            <option value="pending">Pending</option>
                                            <option value="approved">Approved</option>
                                            <option value="rejected">Rejected</option>
                                        </select>
                                    ) : (
                                        <span className="inline-block rounded bg-green-50 px-2 py-0.5 text-xs font-semibold capitalize text-green-700">
                                            {buyer.status || "--"}
                                        </span>
                                    )}
                                </div>

                                {/* 2fa */}
                                <div className="min-w-0">
                                    <p className="mb-1 text-xs uppercase text-slate-500">
                                        Two Factor Authentication
                                    </p>
                                    {isEditing ? (
                                        <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-700">
                                            <input
                                                type="checkbox"
                                                checked={!!editData.twoFAEnabled}
                                                onChange={(e) => updateField("twoFAEnabled", e.target.checked)}
                                            />
                                            {editData.twoFAEnabled ? "Enabled" : "Disabled"}
                                        </label>
                                    ) : (
                                        <span className="inline-block rounded bg-green-50 px-2 py-0.5 text-xs font-semibold text-green-700">
                                            {buyer.twoFAEnabled ? "Enabled" : "Disabled"}
                                        </span>
                                    )}
                                </div>

                                {/* mail notification */}
                                <div className="min-w-0">
                                    <p className="mb-1 text-xs uppercase text-slate-500">
                                        Email Notifications
                                    </p>
                                    {isEditing ? (
                                        <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-700">
                                            <input
                                                type="checkbox"
                                                checked={!!editData.emailNotifications}
                                                onChange={(e) => updateField("emailNotifications", e.target.checked)}
                                            />
                                            {editData.emailNotifications ? "Enabled" : "Disabled"}
                                        </label>
                                    ) : (
                                        <span className="inline-block rounded bg-green-50 px-2 py-0.5 text-xs font-semibold text-green-700">
                                            {buyer.emailNotifications ? "Enabled" : "Disabled"}
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>

                        <hr className="my-4 border-slate-100 md:my-6" />

                        {/* Identity Verification */}
                        <div>
                            <h3 className="mb-4 text-sm font-bold text-slate-900 sm:text-base">
                                KYC / Identity Verification
                            </h3>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
                                {/* Status */}
                                <div className="min-w-0">
                                    <p className="mb-1 text-xs uppercase text-slate-500">
                                        Verification Status
                                    </p>

                                    <span
                                        className={`inline-block rounded px-2 py-0.5 text-xs font-semibold capitalize ${buyer.identityVerification?.status === "approved"
                                            ? "bg-green-50 text-green-700"
                                            : buyer.identityVerification?.status === "rejected"
                                                ? "bg-red-50 text-red-700"
                                                : "bg-amber-50 text-amber-700"
                                            }`}
                                    >
                                        {buyer.identityVerification?.status || "--"}
                                    </span>
                                </div>

                                {/* Document Type */}
                                <div className="min-w-0">
                                    <p className="mb-1 text-xs uppercase text-slate-500">
                                        Document Type
                                    </p>

                                    <p className="break-words text-sm font-semibold capitalize text-slate-700">
                                        {buyer.identityVerification?.documentType
                                            ? buyer.identityVerification.documentType.replaceAll("_", " ")
                                            : "--"}
                                    </p>
                                </div>

                                {/* Front Document */}
                                <div className="min-w-0">
                                    <p className="mb-1 text-xs uppercase text-slate-500">
                                        Front Document
                                    </p>

                                    {buyer.identityVerification?.frontImageUrl ? (
                                        <motion.a
                                            whileHover={{ x: 2 }}
                                            transition={{ type: "spring", stiffness: 400, damping: 22 }}
                                            href={buyer.identityVerification.frontImageUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-1 text-sm font-semibold text-[#D97706] hover:underline"
                                        >
                                            <span>View Document</span>
                                            <Download size={14} className="shrink-0" />
                                        </motion.a>
                                    ) : (
                                        <p className="text-sm text-slate-400">--</p>
                                    )}
                                </div>

                                {/* Back Document */}
                                <div className="min-w-0">
                                    <p className="mb-1 text-xs uppercase text-slate-500">
                                        Back Document
                                    </p>

                                    {buyer.identityVerification?.backImageUrl ? (
                                        <motion.a
                                            whileHover={{ x: 2 }}
                                            transition={{ type: "spring", stiffness: 400, damping: 22 }}
                                            href={buyer.identityVerification.backImageUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-1 text-sm font-semibold text-[#D97706] hover:underline"
                                        >
                                            <span>View Document</span>
                                            <Download size={14} className="shrink-0" />
                                        </motion.a>
                                    ) : (
                                        <p className="text-sm text-slate-400">--</p>
                                    )}
                                </div>

                                {/* Selfie */}
                                <div className="min-w-0">
                                    <p className="mb-1 text-xs uppercase text-slate-500">
                                        Selfie
                                    </p>

                                    {buyer.identityVerification?.selfieImageUrl ? (
                                        <motion.a
                                            whileHover={{ x: 2 }}
                                            transition={{ type: "spring", stiffness: 400, damping: 22 }}
                                            href={buyer.identityVerification.selfieImageUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-1 text-sm font-semibold text-[#D97706] hover:underline"
                                        >
                                            <span>View Selfie</span>
                                            <Download size={14} className="shrink-0" />
                                        </motion.a>
                                    ) : (
                                        <p className="text-sm text-slate-400">--</p>
                                    )}
                                </div>

                                {/* Reviewed On */}
                                <div className="min-w-0">
                                    <p className="mb-1 text-xs uppercase text-slate-500">
                                        Reviewed On
                                    </p>

                                    <p className="break-words text-sm font-semibold text-slate-700">
                                        {buyer.identityVerification?.reviewedAt
                                            ? new Date(buyer.identityVerification.reviewedAt).toLocaleString()
                                            : "--"}
                                    </p>
                                </div>

                                {/* Rejection Reason */}
                                {buyer.identityVerification?.status === "rejected" && (
                                    <div className="min-w-0 sm:col-span-2 lg:col-span-3">
                                        <p className="mb-1 text-xs uppercase text-slate-500">
                                            Rejection Reason
                                        </p>

                                        <p className="break-words text-sm font-semibold text-red-600">
                                            {buyer.identityVerification?.rejectionReason || "--"}
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>

                        <hr className="my-4 border-slate-100 md:my-6" />

                        {/* Address Verification */}
                        <div>
                            <h3 className="mb-4 text-sm font-bold text-slate-900 sm:text-base">
                                Address Verification
                            </h3>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
                                {/* Status */}
                                <div className="min-w-0">
                                    <p className="mb-1 text-xs uppercase text-slate-500">
                                        Verification Status
                                    </p>

                                    <span
                                        className={`inline-block rounded px-2 py-0.5 text-xs font-semibold capitalize ${buyer.addressVerification?.status === "approved"
                                            ? "bg-green-50 text-green-700"
                                            : buyer.addressVerification?.status === "rejected"
                                                ? "bg-red-50 text-red-700"
                                                : "bg-amber-50 text-amber-700"
                                            }`}
                                    >
                                        {buyer.addressVerification?.status || "--"}
                                    </span>
                                </div>

                                {/* Document Type */}
                                <div className="min-w-0">
                                    <p className="mb-1 text-xs uppercase text-slate-500">
                                        Document Type
                                    </p>

                                    <p className="break-words text-sm font-semibold capitalize text-slate-700">
                                        {buyer.addressVerification?.documentType
                                            ? buyer.addressVerification.documentType.replaceAll("_", " ")
                                            : "--"}
                                    </p>
                                </div>

                                {/* Address Document */}
                                <div className="min-w-0">
                                    <p className="mb-1 text-xs uppercase text-slate-500">
                                        Address Document
                                    </p>

                                    {buyer.addressVerification?.documentUrl ? (
                                        <motion.a
                                            whileHover={{ x: 2 }}
                                            transition={{ type: "spring", stiffness: 400, damping: 22 }}
                                            href={buyer.addressVerification.documentUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-1 text-sm font-semibold text-[#D97706] hover:underline"
                                        >
                                            <span>View Document</span>
                                            <Download size={14} className="shrink-0" />
                                        </motion.a>
                                    ) : (
                                        <p className="text-sm text-slate-400">--</p>
                                    )}
                                </div>

                                {/* Landlord ID */}
                                {buyer.addressVerification?.documentType === "rental_agreement" && (
                                    <div className="min-w-0">
                                        <p className="mb-1 text-xs uppercase text-slate-500">
                                            Landlord ID
                                        </p>

                                        {buyer.addressVerification?.landlordIdUrl ? (
                                            <motion.a
                                                whileHover={{ x: 2 }}
                                                transition={{ type: "spring", stiffness: 400, damping: 22 }}
                                                href={buyer.addressVerification.landlordIdUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="inline-flex items-center gap-1 text-sm font-semibold text-[#D97706] hover:underline"
                                            >
                                                <span>View Landlord ID</span>
                                                <Download size={14} className="shrink-0" />
                                            </motion.a>
                                        ) : (
                                            <p className="text-sm text-slate-400">--</p>
                                        )}
                                    </div>
                                )}

                                {/* Reviewed On */}
                                <div className="min-w-0">
                                    <p className="mb-1 text-xs uppercase text-slate-500">
                                        Reviewed On
                                    </p>

                                    <p className="break-words text-sm font-semibold text-slate-700">
                                        {buyer.addressVerification?.reviewedAt
                                            ? new Date(buyer.addressVerification.reviewedAt).toLocaleString()
                                            : "--"}
                                    </p>
                                </div>

                                {/* Rejection Reason */}
                                {buyer.addressVerification?.status === "rejected" && (
                                    <div className="min-w-0 sm:col-span-2 lg:col-span-3">
                                        <p className="mb-1 text-xs uppercase text-slate-500">
                                            Rejection Reason
                                        </p>

                                        <p className="break-words text-sm font-semibold text-red-600">
                                            {buyer.addressVerification?.rejectionReason || "--"}
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>

                        <hr className="my-4 border-slate-100 md:my-6" />

                        {/* Buyer / Business Information */}
                        <div>
                            <h3 className="mb-4 text-sm font-bold text-slate-900 sm:text-base">
                                Buyer / Business Information
                            </h3>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
                                {/* Buyer Type */}
                                <div className="min-w-0">
                                    <p className="mb-1 text-xs uppercase text-slate-500">
                                        Buyer Type
                                    </p>

                                    <p className="break-words text-sm font-semibold capitalize text-slate-700">
                                        {buyer.buyerType || "--"}
                                    </p>
                                </div>

                                {/* Company Name */}
                                <div className="min-w-0">
                                    <p className="mb-1 text-xs uppercase text-slate-500">
                                        Company Name
                                    </p>

                                    <p className="break-words text-sm font-semibold text-slate-700">
                                        {buyer.companyName || "--"}
                                    </p>
                                </div>

                                {/* Registration Number */}
                                <div className="min-w-0">
                                    <p className="mb-1 text-xs uppercase text-slate-500">
                                        Registration Number
                                    </p>

                                    <p className="break-all text-sm font-semibold text-slate-700">
                                        {buyer.registrationNumber || "--"}
                                    </p>
                                </div>

                                {/* VAT Number */}
                                <div className="min-w-0">
                                    <p className="mb-1 text-xs uppercase text-slate-500">
                                        VAT Number
                                    </p>

                                    <p className="break-all text-sm font-semibold text-slate-700">
                                        {buyer.vatNumber || "--"}
                                    </p>
                                </div>
                            </div>
                        </div>

                        <hr className="my-4 border-slate-100 md:my-6" />

                        {/* feature bar */}
                        <div>
                            <h3 className="mb-4 text-sm font-bold text-slate-900 sm:text-base">
                                Activity Summary
                            </h3>
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                {activityStats.map((stat, i) => (
                                    <motion.div
                                        key={stat.label || i}
                                        initial={{ opacity: 0, y: 12 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{
                                            type: "spring",
                                            stiffness: 320,
                                            damping: 24,
                                            delay: i * 0.05,
                                        }}
                                        whileHover={{ y: -2 }}
                                        whileTap={{ scale: 0.98 }}
                                        className="flex min-w-0 items-center gap-3.5 rounded-2xl border border-slate-100 bg-white p-3.5 shadow-sm sm:gap-4 sm:p-4"
                                    >
                                        <div className={`shrink-0 rounded-full p-2.5 sm:p-3 ${stat.color}`}>
                                            <stat.icon size={18} className="sm:h-5 sm:w-5" />
                                        </div>
                                        <div className="min-w-0">
                                            <p className="truncate text-lg font-bold text-slate-900 sm:text-xl md:text-2xl">
                                                {stat.value}
                                            </p>
                                            <p className="truncate text-xs text-slate-500">
                                                {stat.label}
                                            </p>
                                        </div>
                                    </motion.div>
                                ))}
                            </div>
                        </div>
                    </div>
                </motion.div>

                {/* right side - section */}
                <motion.div
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ type: "spring", stiffness: 280, damping: 24 }}
                    className="grid w-full min-w-0 grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2 xl:grid-cols-1"
                >
                    {/* RIGHT SIDE */}
                    <div className="w-full min-w-0 space-y-4 sm:space-y-5">

                        {/* Account Status */}
                        <AccountStatusCard
                            fields={[
                                {
                                    label: "Account Status",
                                    value: buyer?.accountStatus || "active",
                                    type: "badge",
                                },
                                {
                                    label: "Verified By",
                                    value: buyer?.verifiedBy?.name || "pending",
                                    type: "badge",
                                },
                                {
                                    label: "Role",
                                    value: buyer?.verifiedBy?.role || "---",
                                    type: "badge",
                                },
                                {
                                    label: "Email Verified",
                                    value: buyer?.isEmailVerified || false,
                                    type: "boolean",
                                },
                                {
                                    label: "Phone Verified",
                                    value: buyer?.isMobileVerified || false,
                                    type: "boolean",
                                },
                                {
                                    label: "Suspended",
                                    value: buyer?.accountStatus === "suspended",
                                    type: "boolean",
                                },
                            ]}
                        />

                        {/* KYC Verification Summary */}
                        <div className="w-full min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xs">
                            <div className="border-b border-slate-200 px-4 py-3.5 sm:px-5 sm:py-4">
                                <h3 className="text-sm font-semibold text-[#0B1E3D]">
                                    KYC Verification
                                </h3>
                                <p className="mt-1 text-xs text-slate-500">
                                    Verification status
                                </p>
                            </div>

                            <div className="space-y-3.5 p-4 sm:space-y-4 sm:p-5">
                                {/* Identity */}
                                <motion.div
                                    whileHover={{ x: 2 }}
                                    transition={{ type: "spring", stiffness: 400, damping: 22 }}
                                    className="flex items-center justify-between gap-3"
                                >
                                    <div className="flex min-w-0 items-center gap-3">
                                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100">
                                            <ShieldCheck
                                                size={18}
                                                className="text-[#0B1E3D]"
                                            />
                                        </div>

                                        <div className="min-w-0">
                                            <p className="truncate text-xs font-medium text-slate-700 sm:text-sm">
                                                Identity
                                            </p>
                                            <p className="truncate text-[11px] text-slate-400 sm:text-xs">
                                                Identity verification
                                            </p>
                                        </div>
                                    </div>

                                    <span
                                        className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${buyer?.identityVerification?.status === "approved"
                                                ? "bg-green-50 text-green-600"
                                                : buyer?.identityVerification?.status === "rejected"
                                                    ? "bg-red-50 text-red-600"
                                                    : "bg-amber-50 text-amber-600"
                                            }`}
                                    >
                                        {formatLabel(buyer?.identityVerification?.status || "Pending")}
                                    </span>
                                </motion.div>

                                {/* Address */}
                                <motion.div
                                    whileHover={{ x: 2 }}
                                    transition={{ type: "spring", stiffness: 400, damping: 22 }}
                                    className="flex items-center justify-between gap-3"
                                >
                                    <div className="flex min-w-0 items-center gap-3">
                                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100">
                                            <MapPin
                                                size={18}
                                                className="text-[#0B1E3D]"
                                            />
                                        </div>

                                        <div className="min-w-0">
                                            <p className="truncate text-xs font-medium text-slate-700 sm:text-sm">
                                                Address
                                            </p>
                                            <p className="truncate text-[11px] text-slate-400 sm:text-xs">
                                                Address verification
                                            </p>
                                        </div>
                                    </div>

                                    <span
                                        className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${buyer?.addressVerification?.status === "approved"
                                                ? "bg-green-50 text-green-600"
                                                : buyer?.addressVerification?.status === "rejected"
                                                    ? "bg-red-50 text-red-600"
                                                    : "bg-amber-50 text-amber-600"
                                            }`}
                                    >
                                        {formatLabel(buyer?.addressVerification?.status || "Pending")}
                                    </span>
                                </motion.div>
                            </div>
                        </div>

                        {/* Account Actions */}
                        <div className="w-full min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xs">
                            <div className="border-b border-slate-200 px-4 py-3.5 sm:px-5 sm:py-4">
                                <h3 className="text-sm font-semibold text-[#0B1E3D]">
                                    Account Actions
                                </h3>
                            </div>

                            <div className="space-y-3 p-4 sm:p-5">
                                {buyer?.accountStatus === "suspended" ? (
                                    <motion.button
                                        type="button"
                                        whileHover={{ y: -1.5, scale: 1.01 }}
                                        whileTap={{ scale: 0.97 }}
                                        transition={{ type: "spring", stiffness: 380, damping: 20 }}
                                        className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-green-600 px-4 py-2.5 text-xs font-medium text-white transition hover:bg-green-700 sm:text-sm"
                                    >
                                        <UserCheck size={16} className="shrink-0" />
                                        <span>Activate Account</span>
                                    </motion.button>
                                ) : (
                                    <motion.button
                                        type="button"
                                        whileHover={{ y: -1.5, scale: 1.01 }}
                                        whileTap={{ scale: 0.97 }}
                                        transition={{ type: "spring", stiffness: 380, damping: 20 }}
                                        className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-red-50 px-4 py-2.5 text-xs font-medium text-red-600 transition hover:bg-red-100 sm:text-sm"
                                    >
                                        <Ban size={16} className="shrink-0" />
                                        <span>Suspend Account</span>
                                    </motion.button>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="w-full min-w-0">
                        <PurchaseSummary stats={act} />
                    </div>
                </motion.div>
            </div>
        </div>
    )
}

export default BuyerDetail;