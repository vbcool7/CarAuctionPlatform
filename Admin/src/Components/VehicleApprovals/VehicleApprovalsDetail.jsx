
import React, { useState } from 'react';
import {
    ArrowLeft, CheckCircle2, ChevronRight, FileText, XCircle, Circle, Pencil, Sparkles, Loader2, RefreshCw, AlertTriangle
} from 'lucide-react';
import NotesSection from '../SharedComponents/NotesSection';
import DocumentPreviewModal from "./DocumentPreviewModal";
import PageLoader from '../SharedComponents/PageLoader';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import { makeLabel } from '../utils/makeLabels';
import { formatLabel, formatDateTime } from '../utils/formatter';

import { useGetVehicleById, useReviewVehicle } from '../../hooks/useVehicle';
import { useAiVehicleReview } from '../../hooks/useAi';

const SELLER_TEXT_FIELDS = [
    { key: 'vehicleDescription', label: 'Description' },
    { key: 'additionalFeatures', label: 'Additional Features' },
    { key: 'additionalNotes', label: 'Additional Notes' },
];

const SEVERITY_STYLE = {
    high: { label: 'High', cls: 'bg-rose-50 text-rose-700 border-rose-200' },
    medium: { label: 'Medium', cls: 'bg-amber-50 text-amber-700 border-amber-200' },
    low: { label: 'Low', cls: 'bg-slate-50 text-slate-600 border-slate-200' },
};

const ISSUE_FIELD_LABEL = {
    vehicleDescription: 'Description',
    additionalFeatures: 'Additional Features',
    additionalNotes: 'Additional Notes',
    images: 'Images',
    documents: 'Documents',
    priceType: 'Price Type',
    reservePrice: 'Reserve Price',
    buyNowPrice: 'Buy Now Price',
    auctionStartDateTime: 'Auction Start',
    year: 'Year',
    mileage: 'Mileage',
    overallCondition: 'Overall Condition',
};

function VehicleApprovalsDetail({ setCurrentPage, vehicleAppId, onEditVehicle }) {

    const { data: vehicleData, isLoading, isError } = useGetVehicleById(vehicleAppId);
    const { mutate: reviewVehicle } = useReviewVehicle();

    const [rejectModal, setRejectModal] = useState({ open: false, vehicle: null });
    const [rejectReason, setRejectReason] = useState("");
    const [pendingId, setPendingId] = useState(null);

    const vehicle = vehicleData?.data;
    const isBike = vehicle?.vehicleType === 'motorcycle';

    const [activeTab, setActiveTab] = useState('overview');
    const [previewDoc, setPreviewDoc] = useState(null);

    const aiReview = useAiVehicleReview();
    const [aiResult, setAiResult] = useState(null);
    const shownAi = aiResult?.forId === vehicle?._id ? aiResult : null;

    const vehicleStatus = vehicle?.adminStatus?.toLowerCase() || "pending";

    const overviewData = [
        { label: "Make", value: makeLabel(vehicle?.make) || "---" },
        { label: "Model", value: vehicle?.model || "---" },
        { label: "Year", value: vehicle?.year || "---" },
        { label: "Trim", value: vehicle?.trim || "---" },
        { label: "Vehicle Type", value: vehicle?.vehicleType || "---" },
        { label: "Body Type", value: vehicle?.bodyType || "---", bikeHide: true },
        { label: "Exterior Color", value: vehicle?.exteriorColor || "---" },
        { label: "Interior Color", value: vehicle?.interiorColor || "---", bikeHide: true },
        { label: "Engine", value: vehicle?.engineSize || "---" },
        { label: "Cylinders", value: vehicle?.cylinders || "---" },
        { label: "Transmission", value: vehicle?.transmission || "---" },
        { label: "Mileage", value: vehicle?.mileage ? `${Number(vehicle.mileage).toLocaleString()} km` : "---" },
        { label: "Fuel Type", value: vehicle?.fuelType || "---" },
        { label: "Drive Type", value: vehicle?.drivetrain || "---", bikeHide: true },
        { label: "Doors", value: vehicle?.doors || "---", bikeHide: true },
        { label: "Seats", value: vehicle?.seats || "---", bikeHide: true },
        { label: "Country", value: vehicle?.country || "---" },
        { label: "Emirate", value: vehicle?.emirate || "---" },
        { label: "City", value: vehicle?.city || "---" },
        { label: "ZIP Code", value: vehicle?.zipCode || "---" },
        { label: "VIN", value: vehicle?.vin || "---" },
        { label: "Title Status", value: vehicle?.titleStatus || "---" },
        { label: "Accident History", value: vehicle?.accidentHistory || "---" },
        { label: "Price Type", value: vehicle?.priceType || "---" },
        { label: "Auction Type", value: vehicle?.auctionType || "---" },
        { label: "Auction Status", value: vehicle?.auctionStatus || "---" },
        { label: "Admin Status", value: vehicle?.adminStatus || "---" },

        ...(vehicle?.priceType === "reserve_price"
            ? [
                {
                    label: "Starting Bid",
                    value: vehicle?.startingBidPrice
                        ? `AED ${vehicle.startingBidPrice.toLocaleString()}`
                        : "---",
                },
                {
                    label: "Reserve Price",
                    value: vehicle?.reservePrice
                        ? `AED ${vehicle.reservePrice.toLocaleString()}`
                        : "---",
                },
            ]
            : vehicle?.priceType === "fixed_price"
                ? [
                    {
                        label: "Buy Now Price",
                        value: vehicle?.buyNowPrice
                            ? `AED ${vehicle.buyNowPrice.toLocaleString()}`
                            : "---",
                    },
                ]
                : []),

        {
            label: "Auction Starts",
            value: formatDateTime(vehicle?.auctionStartDateTime),
        },
        {
            label: "Auction Ends",
            value: formatDateTime(vehicle?.auctionEndDateTime),
        },

        {
            label: "Duration",
            value: vehicle?.auctionDuration || "---",
        },

        {
            label: "Views",
            value: vehicle?.views?.toLocaleString() || "0",
        },

        {
            label: "Submitted On",
            value: formatDateTime(vehicle?.createdAt),
        },

        {
            label: "Reviewed On",
            value: formatDateTime(vehicle?.reviewedAt),
        },
    ];

    const handleApprove = (vehicleId) => {
        setPendingId(vehicleId);
        reviewVehicle(
            { id: vehicleId, action: 'approve' },
            {
                onSettled: () => setPendingId(null),
                onSuccess: (res) => {
                    toast.success(res?.message || "Vehicle approved successfully");
                },
                onError: (err) => {
                    toast.error(err?.response?.data?.message || "Failed to approve vehicle")
                },
            }
        );
    };

    const openRejectModal = (vehicle) => {
        setRejectReason('');
        setRejectModal({ open: true, vehicle });
    };

    const submitReject = () => {
        if (!rejectReason.trim()) return;

        const vehicleId = rejectModal.vehicle._id;
        setPendingId(vehicleId);

        reviewVehicle(
            { id: vehicleId, action: 'reject', rejectionReason: rejectReason.trim() },
            {
                onSettled: () => setPendingId(null),
                onSuccess: () => {
                    setRejectModal({ open: false, vehicle: null });
                    toast.success("Vehicle rejected successfully!");
                },
                onError: (err) => {
                    toast.error(err?.response?.data?.message || "Failed to reject vehicle")
                }
            }
        );
    };

    const onAiCheck = () => {
        aiReview.mutate(vehicle._id, {
            onSuccess: (res) => setAiResult({ forId: vehicle._id, ...res.data }),
            onError: (err) => toast.error(err?.response?.data?.message || 'AI check failed'),
        });
    };

    if (isLoading) {
        return (
            <PageLoader
                title="Loading vehicle approval details..."
                subtitle="Fetching pending vehicles for review"
            />
        )
    }
    if (isError) return <p className="p-10 text-center text-red-500">Failed to load vehicle details</p>;

    return (
        <div className="w-full pb-6">

            {/* Header */}
            <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between pb-6">
                <div>
                    <h1 className="text-xl md:text-2xl font-bold text-[#0B1E3D]">
                        Vehicle Approval
                    </h1>

                    <div className="mt-2 flex items-center text-[11px] md:text-[13px]">
                        <span
                            onClick={() => setCurrentPage("dashboard")}
                            className="cursor-pointer text-slate-500 hover:text-[#D97706] transition-colors"
                        >
                            Dashboard
                        </span>

                        <span className="mx-1 text-slate-300"><ChevronRight size={16} /></span>
                        <span
                            onClick={() => setCurrentPage('vehicle-approvals')}
                            className="cursor-pointer text-slate-500 hover:text-[#D97706] transition-colors">
                            Vehicle Approvals
                        </span>

                        <span className="mx-1 text-slate-300"><ChevronRight size={16} /></span>
                        <span className="font-medium text-[#D97706]">
                            Vehicle Approval Details
                        </span>
                    </div>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                    <button
                        onClick={() => setCurrentPage('vehicle-approvals')}
                        className="flex items-center justify-center gap-1.5 rounded-lg bg-[#D97706] px-4 py-2 font-medium text-white shadow-md shadow-amber-500/20 transition-all duration-200 hover:bg-[#B45F04] hover:scale-[1.02]">
                        <ArrowLeft size={16} />
                        <span className="text-sm">Back to Vehicles</span>
                    </button>

                    {vehicle.adminStatus !== 'rejected' && vehicle.auctionStatus !== 'sold' && (
                        <button
                            onClick={() => onEditVehicle(vehicle._id, 'vehicle-approvals-detail')}
                            className="flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 font-medium text-slate-700 shadow-sm transition-all duration-200 hover:border-[#D97706] hover:text-[#D97706] hover:bg-amber-50 active:scale-95"
                        >
                            <Pencil size={16} />
                            <span className="text-sm">Edit Vehicle</span>
                        </button>
                    )}
                </div>
            </div>

            {/* Vehicle Summary */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm mb-6">
                <div className="flex flex-col lg:flex-row gap-6">

                    <div className="w-full lg:w-72 shrink-0">
                        <img
                            src={vehicle?.images?.[0]?.url || null}
                            alt={`${vehicle?.make || ""} ${vehicle?.model || ""}`}
                            className="w-full h-48 lg:h-40 object-cover rounded-xl border border-slate-100"
                        />
                    </div>

                    <div className="flex-1">
                        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                            <div>
                                <p className="text-xs text-slate-500 mb-1">
                                    Vehicle : {vehicle.listingId}
                                </p>

                                <h2 className="text-lg md:text-xl font-bold text-[#0B1E3D]">
                                    {vehicle?.year} {makeLabel(vehicle?.make)} {formatLabel(vehicle?.model)}
                                </h2>

                                <p className="mt-2 text-sm text-slate-500">
                                    VIN:{" "}
                                    <span className="font-medium text-slate-700">
                                        {vehicle?.vin || "---"}
                                    </span>
                                </p>
                            </div>
                        </div>

                        {/* Vehicle Attributes */}
                        <div className="grid grid-cols-2 md:grid-cols-4 mt-5">
                            <div className="px-4 first:pl-0 border-r border-slate-200">
                                <p className="text-[11px] text-slate-400 mb-1">Type</p>
                                <p className="text-sm font-semibold text-[#0B1E3D]">
                                    {formatLabel(vehicle?.vehicleType) || "---"}
                                </p>
                            </div>

                            <div className="px-4 border-r border-slate-200">
                                <p className="text-[11px] text-slate-400 mb-1">Color</p>
                                <p className="text-sm font-semibold text-[#0B1E3D]">
                                    {formatLabel(vehicle?.exteriorColor) || "---"}
                                </p>
                            </div>

                            <div className="px-4 border-r border-slate-200">
                                <p className="text-[11px] text-slate-400 mb-1">Transmission</p>
                                <p className="text-sm font-semibold text-[#0B1E3D]">
                                    {formatLabel(vehicle?.transmission) || "---"}
                                </p>
                            </div>

                            <div className="px-4 last:pr-0">
                                <p className="text-[11px] text-slate-400 mb-1">
                                    Submitted On
                                </p>

                                <p className="text-sm font-semibold text-[#0B1E3D]">
                                    {vehicle?.createdAt
                                        ? new Date(vehicle.createdAt).toLocaleString("en-AE", {
                                            timeZone: "Asia/Dubai",
                                            day: "2-digit",
                                            month: "short",
                                            year: "numeric",
                                            hour: "2-digit",
                                            minute: "2-digit",
                                            hour12: true,
                                        })
                                        : "---"}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Tabs */}
            <div className="bg-white border border-slate-200 rounded-2xl shadow-sm">

                {/* Tabs */}
                <div className="border-b border-slate-200 px-5 md:px-6">
                    <div className="flex items-center gap-6 md:gap-8 overflow-x-auto scrollbar-hide">
                        {["overview", "images", "documents", "history", "notes"].map((tab) => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                className={`py-4 text-sm font-medium capitalize whitespace-nowrap transition-all border-b-2
                                ${activeTab === tab
                                        ? "border-[#D97706] text-[#D97706]"
                                        : "border-transparent text-slate-500 hover:text-[#0B1E3D]"
                                    }`}
                            >
                                {tab}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Tab Content */}
                <div className="p-5 md:p-6">

                    {activeTab === "overview" && (
                        <div className="">

                            {/* show only on rejection */}
                            {vehicleStatus === "rejected" && (
                                <div className="bg-red-50 border border-red-200 rounded-xl p-3">
                                    <h4 className="text-[12px] md:text-[13px] font-semibold text-red-700 mb-3">
                                        Rejection Details
                                    </h4>

                                    <div className="space-y-2 text-[11px] md:text-[12px]">

                                        {/* Reason */}
                                        <div className="grid grid-cols-[110px_1fr] gap-2">
                                            <span className="text-gray-500 font-medium">Reason</span>
                                            <span className="font-semibold text-[#0B1E3D]">
                                                {vehicle?.rejectionReason || "---"}
                                            </span>
                                        </div>

                                        {/* Rejected By */}
                                        <div className="grid grid-cols-[110px_1fr] gap-2">
                                            <span className="text-gray-500 font-medium">Rejected By</span>
                                            <span className="font-semibold text-[#0B1E3D]">
                                                {vehicle?.reviewedBy?.name || "Admin"}
                                                {vehicle?.reviewedBy?.role && (
                                                    <span className="text-xs text-slate-500 ml-1">
                                                        ({vehicle.reviewedBy.role === "auctionManager"
                                                            ? "Manager"
                                                            : "Admin"})
                                                    </span>
                                                )}
                                            </span>
                                        </div>

                                        {/* Rejected On */}
                                        <div className="grid grid-cols-[110px_1fr] gap-2">
                                            <span className="text-gray-500 font-medium">Rejected On</span>
                                            <span className="font-semibold text-[#0B1E3D]">
                                                {vehicle?.reviewedAt
                                                    ? new Date(vehicle.reviewedAt).toLocaleString("en-AE", {
                                                        timeZone: "Asia/Dubai",
                                                        day: "2-digit",
                                                        month: "short",
                                                        year: "numeric",
                                                        hour: "2-digit",
                                                        minute: "2-digit",
                                                        hour12: true,
                                                    })
                                                    : "---"}
                                            </span>
                                        </div>

                                    </div>
                                </div>
                            )}

                            <h3 className="text-[13px] font-semibold text-[#0B1E3D] my-4"> Vehicle Information </h3>

                            <div className="grid grid-cols-3 lg:grid-cols-5 gap-x-10 gap-y-3 md:gap-y-4">
                                {overviewData
                                    .filter((item) => !(isBike && item.bikeHide))
                                    .map((item, index) => (
                                        <div key={index}>
                                            <p className="text-[11px] text-gray-500">
                                                {item.label}
                                            </p>

                                            <p className="text-[12px] md:text-[13px] font-semibold text-[#0B1E3D] leading-5">
                                                {formatLabel(item.value)}
                                            </p>
                                        </div>
                                    ))}
                            </div>

                            <h3 className="text-[13px] font-semibold text-[#0B1E3D] mt-6 mb-3">Seller's Text</h3>
                            <div className="space-y-3">
                                {SELLER_TEXT_FIELDS.map(({ key, label }) => (
                                    <div key={key}>
                                        <p className="text-[11px] text-gray-500">{label}</p>
                                        <p className="text-[12px] md:text-[13px] text-[#0B1E3D] leading-5 whitespace-pre-line break-words">
                                            {vehicle?.[key]?.trim() || '---'}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {activeTab === "images" && (
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                            {vehicle?.images?.length > 0 ? (
                                vehicle.images.map((image, index) => (
                                    <div
                                        key={image._id || index}
                                        className="relative aspect-4/3 rounded-xl overflow-hidden bg-slate-100 border border-slate-200"
                                    >
                                        <img
                                            src={image.url}
                                            alt={`${vehicle?.make || "Vehicle"} ${index + 1}`}
                                            className="w-full h-full object-cover"
                                        />

                                        {index === 0 && (
                                            <span className="absolute top-2 left-2 px-2 py-1 rounded-md bg-[#0B1E3D] text-white text-[10px] font-medium">
                                                Cover
                                            </span>
                                        )}
                                    </div>
                                ))
                            ) : (
                                <div className="col-span-full py-12 text-center text-sm text-gray-400">
                                    No images available
                                </div>
                            )}
                        </div>
                    )}

                    {activeTab === "documents" && (
                        <div>
                            <h3 className="text-[13px] font-semibold text-[#0B1E3D] mb-3">
                                Vehicle Documents
                            </h3>

                            <div className="space-y-2">
                                {vehicle?.documents?.length > 0 ? (
                                    vehicle.documents.map((doc) => (
                                        <div
                                            key={doc._id}
                                            className="flex items-center justify-between p-2 md:p-3 border border-slate-200 rounded-xl"
                                        >
                                            <div className="flex items-center gap-3 min-w-0">
                                                <FileText className="w-4 h-4 text-slate-400 shrink-0" />

                                                <div className="min-w-0">
                                                    <p className="text-[11px] md:text-[12px] font-semibold text-[#0B1E3D] truncate">
                                                        {doc.name || "Vehicle Document"}
                                                    </p>

                                                    <p className="text-[10px] md:text-[11px] text-gray-500">
                                                        {doc.resourceType === "image"
                                                            ? "Image"
                                                            : "Document"}
                                                    </p>
                                                </div>
                                            </div>

                                            <button
                                                onClick={() => {
                                                    console.log("Selected document:", doc);
                                                    setPreviewDoc(doc);
                                                }}
                                                className="text-[11px] font-medium border border-gray-400 text-gray-600 rounded-lg px-2 py-1 hover:bg-slate-50 cursor-pointer"
                                            >
                                                View
                                            </button>
                                        </div>
                                    ))
                                ) : (
                                    <div className="text-center py-6 border border-dashed border-slate-200 rounded-xl">
                                        <p className="text-xs text-gray-500">
                                            No documents uploaded
                                        </p>
                                    </div>
                                )}
                            </div>

                            {previewDoc && (
                                <DocumentPreviewModal
                                    doc={previewDoc}
                                    onClose={() => setPreviewDoc(null)}
                                />
                            )}
                        </div>
                    )}

                    {activeTab === "history" && (
                        <div>
                            <h3 className="text-[13px] font-semibold text-[#0B1E3D] mb-1.5 md:mb-3">
                                Approval History
                            </h3>

                            <p className="text-[11px] text-gray-500 mb-4">
                                Track all actions and updates made on this vehicle approval request.
                            </p>

                            <div className="space-y-4">

                                {/* Submitted */}
                                {vehicle?.createdAt && (
                                    <div className="flex gap-3">
                                        <div className="flex flex-col items-center">
                                            <div className="w-5 h-5 md:w-6 md:h-6 rounded-full flex items-center justify-center bg-slate-100 text-slate-500">
                                                <Circle className="w-2.5 h-2.5 md:w-3 md:h-3" />
                                            </div>

                                            <div className="w-px flex-1 bg-slate-200 mt-1" />
                                        </div>

                                        <div className="pb-4 flex-1">
                                            <div className="flex items-start justify-between gap-2">
                                                <p className="text-[12px] font-semibold text-[#0B1E3D]">
                                                    Vehicle Submitted
                                                </p>

                                                <span className="text-[9px] text-gray-400 whitespace-nowrap">
                                                    {new Date(vehicle.createdAt).toLocaleString(
                                                        "en-GB",
                                                        {
                                                            day: "2-digit",
                                                            month: "short",
                                                            year: "numeric",
                                                            hour: "2-digit",
                                                            minute: "2-digit",
                                                            hour12: true,
                                                        }
                                                    )}
                                                </span>
                                            </div>

                                            <p className="text-[11px] text-gray-600 mt-0.5">
                                                Vehicle approval request was submitted for admin review.
                                            </p>

                                            <span className="inline-block text-[9px] md:text-[10px] font-medium px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 mt-1.5">
                                                Submitted
                                            </span>
                                        </div>
                                    </div>
                                )}

                                {/* Reviewed */}
                                {vehicle?.reviewedAt && (
                                    <div className="flex gap-3">
                                        <div className="flex flex-col items-center">
                                            <div
                                                className={`w-5 h-5 md:w-6 md:h-6 rounded-full flex items-center justify-center 
                                                    ${vehicleStatus === "approved"
                                                        ? "bg-emerald-100 text-emerald-600"
                                                        : vehicleStatus === "rejected"
                                                            ? "bg-rose-100 text-rose-600"
                                                            : "bg-amber-100 text-amber-600"
                                                    }`}
                                            >
                                                {vehicleStatus === "approved" ? (
                                                    <CheckCircle2 className="w-2.5 h-2.5 md:w-3 md:h-3" />
                                                ) : vehicleStatus === "rejected" ? (
                                                    <XCircle className="w-2.5 h-2.5 md:w-3 md:h-3" />
                                                ) : (
                                                    <Circle className="w-2.5 h-2.5 md:w-3 md:h-3" />
                                                )}
                                            </div>
                                        </div>

                                        <div className="pb-4 flex-1">
                                            <div className="flex items-start justify-between gap-2">
                                                <p className="text-[12px] font-semibold text-[#0B1E3D]">
                                                    Vehicle{" "}
                                                    {vehicleStatus === "approved"
                                                        ? "Approved"
                                                        : vehicleStatus === "rejected"
                                                            ? "Rejected"
                                                            : "Reviewed"}
                                                </p>

                                                <span className="text-[9px] text-gray-400 whitespace-nowrap">
                                                    {new Date(vehicle.reviewedAt).toLocaleString(
                                                        "en-GB",
                                                        {
                                                            day: "2-digit",
                                                            month: "short",
                                                            year: "numeric",
                                                            hour: "2-digit",
                                                            minute: "2-digit",
                                                            hour12: true,
                                                        }
                                                    )}
                                                </span>
                                            </div>

                                            <p className="text-[11px] text-gray-600 mt-0.5">
                                                Vehicle approval request was reviewed by admin.
                                            </p>

                                            <div className="flex items-center gap-2 mt-1.5">
                                                <span className="text-[10px] text-gray-500">
                                                    Admin
                                                </span>

                                                <span
                                                    className={`text-[9px] md:text-[10px] font-medium px-2 py-0.5 rounded-full 
                                                        ${vehicleStatus === "approved"
                                                            ? "bg-emerald-100 text-emerald-600"
                                                            : vehicleStatus === "rejected"
                                                                ? "bg-rose-100 text-rose-600"
                                                                : "bg-amber-100 text-amber-600"
                                                        }`}
                                                >
                                                    {vehicleStatus
                                                        ?.charAt(0)
                                                        .toUpperCase() +
                                                        vehicleStatus?.slice(1)}
                                                </span>
                                            </div>

                                            {/* Rejection reason */}
                                            {vehicleStatus === "rejected" &&
                                                vehicle.rejectionReason && (
                                                    <p className="text-[11px] text-gray-500 italic mt-1">
                                                        Reason: {vehicle.rejectionReason}
                                                    </p>
                                                )}
                                        </div>
                                    </div>
                                )}

                            </div>
                        </div>
                    )}

                    {activeTab === "notes" && (
                        <div className="text-center py-10">
                            <p className="text-sm font-medium text-[#0B1E3D]">
                                No notes available
                            </p>

                            <p className="text-xs text-gray-500 mt-1">
                                No internal notes have been added for this vehicle yet.
                            </p>
                        </div>
                    )}

                </div>
            </div>

            {/* Owner Information */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 md:p-6 shadow-sm mt-6">

                <div className="flex items-center justify-between mb-5">
                    <div>
                        <h3 className="text-base md:text-lg font-semibold text-[#0B1E3D]"> Owner Information</h3>
                        <p className="text-xs text-slate-400 mt-1">
                            Seller details associated with this vehicle
                        </p>
                    </div>

                    <span
                        className={`px-3 py-1 rounded-full text-[11px] font-medium 
                            ${vehicle?.sellerId?.status === "approved"
                                ? "bg-emerald-50 text-emerald-600"
                                : "bg-amber-50 text-amber-600"
                            }`}
                    >
                        {vehicle?.sellerId?.status
                            ? vehicle.sellerId.status.charAt(0).toUpperCase() +
                            vehicle.sellerId.status.slice(1)
                            : "Verified"}
                    </span>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center gap-4">

                    <img
                        src={vehicle?.sellerId?.profileImage || "https://thumbs.dreamstime.com/b/default-avatar-profile-icon-vector-social-media-user-image-182145777.jpg"}
                        alt={vehicle?.sellerId?.fullName || "Seller"}
                        className="w-14 h-14 rounded-full object-cover border border-slate-200"
                    />

                    <div className="flex-1">
                        <h4 className="text-sm md:text-base font-semibold text-[#0B1E3D]">
                            {vehicle?.sellerId?.fullName || "---"}
                        </h4>

                        <div className="flex flex-wrap gap-x-6 gap-y-2 mt-2 text-xs md:text-sm text-slate-500">
                            {/* <span>
                                {selectedVehicle?.ownerSeller?.bid}
                            </span> */}

                            <span>
                                {vehicle?.sellerId?.email || "---"}
                            </span>

                            <span>
                                {vehicle?.sellerId?.phone || "---"}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Approval Information */}
                {vehicleStatus === "approved" && (
                    <div className="mt-6 pt-6 border-t border-slate-100">

                        <h4 className="text-[12px] md:text-[13px] font-semibold text-[#0B1E3D] mb-4">
                            Vehicle Approval Information
                        </h4>

                        <div className="grid grid-cols-1 md:grid-cols-2">

                            {/* Approved By */}
                            <div className="px-0 md:px-4 md:border-r border-slate-200">
                                <p className="text-[11px] text-gray-500 mb-1">
                                    Approved By
                                </p>

                                <p className="text-[12px] md:text-[13px] font-semibold text-[#0B1E3D]">
                                    {vehicle?.reviewedBy?.name || "---"}
                                    {vehicle?.reviewedBy?.role && (
                                        <span className="text-[11px] text-slate-500 ml-1 font-medium">
                                            (
                                            {vehicle.reviewedBy.role === "auctionManager"
                                                ? "Manager"
                                                : "Admin"}
                                            )
                                        </span>
                                    )}
                                </p>
                            </div>

                            {/* Approved On */}
                            <div className="mt-4 md:mt-0 px-0 md:px-4">
                                <p className="text-[11px] text-gray-500 mb-1">
                                    Approved On
                                </p>

                                <p className="text-[12px] md:text-[13px] font-semibold text-[#0B1E3D]">
                                    {vehicle?.reviewedAt
                                        ? new Date(vehicle.reviewedAt).toLocaleString(
                                            "en-AE",
                                            {
                                                timeZone: "Asia/Dubai",
                                                day: "2-digit",
                                                month: "short",
                                                year: "numeric",
                                                hour: "2-digit",
                                                minute: "2-digit",
                                                hour12: true,
                                            }
                                        )
                                        : "---"}
                                </p>
                            </div>

                        </div>
                    </div>
                )}

                {/* Rejection Information */}
                {vehicleStatus === "rejected" && (
                    <div className="mt-6 pt-6 border-t border-slate-100">

                        <h4 className="text-[12px] md:text-[13px] font-semibold text-[#0B1E3D] mb-4">
                            Vehicle Rejection Information
                        </h4>

                        <div className="grid grid-cols-1 md:grid-cols-3">

                            {/* Reason */}
                            <div className="px-0 md:px-4 md:border-r border-slate-200 md:col-span-1">
                                <p className="text-[11px] text-gray-500 mb-1">
                                    Rejection Reason
                                </p>

                                <p className="text-[12px] md:text-[13px] font-semibold text-rose-600 leading-5">
                                    {vehicle?.rejectionReason || "No reason provided"}
                                </p>
                            </div>

                            {/* Rejected By */}
                            <div className="mt-4 md:mt-0 px-0 md:px-4 md:border-r border-slate-200">
                                <p className="text-[11px] text-gray-500 mb-1">
                                    Rejected By
                                </p>

                                <p className="text-[12px] md:text-[13px] font-semibold text-[#0B1E3D]">
                                    {vehicle?.reviewedBy?.name || "---"}

                                    {vehicle?.reviewedBy?.role && (
                                        <span className="text-[11px] text-slate-500 ml-1 font-medium">
                                            (
                                            {vehicle.reviewedBy.role === "auctionManager"
                                                ? "Manager"
                                                : "Admin"}
                                            )
                                        </span>
                                    )}
                                </p>
                            </div>

                            {/* Rejected On */}
                            <div className="mt-4 md:mt-0 px-0 md:px-4">
                                <p className="text-[11px] text-gray-500 mb-1">
                                    Rejected On
                                </p>

                                <p className="text-[12px] md:text-[13px] font-semibold text-[#0B1E3D]">
                                    {vehicle?.reviewedAt
                                        ? new Date(vehicle.reviewedAt).toLocaleString(
                                            "en-AE",
                                            {
                                                timeZone: "Asia/Dubai",
                                                day: "2-digit",
                                                month: "short",
                                                year: "numeric",
                                                hour: "2-digit",
                                                minute: "2-digit",
                                                hour12: true,
                                            }
                                        )
                                        : "---"}
                                </p>
                            </div>

                        </div>
                    </div>
                )}

            </div>

            {/* Information Note */}
            <div className="mt-6">
                {activeTab === "overview" && (
                    <NotesSection message="The vehicle approval information is displayed here. Review all vehicle details carefully before taking any action." />
                )}
                {activeTab === "images" && (
                    <NotesSection message="Review all vehicle images carefully to ensure they are clear, relevant, and accurately represent the vehicle before taking any action." />
                )}
                {activeTab === "documents" && (
                    <NotesSection message="Please review all documents carefully. All required documents must be verified before approving this vehicle." />
                )}
                {activeTab === "history" && (
                    <NotesSection message="The history log shows all actions performed on this vehicle approval request." />
                )}
                {activeTab === "notes" && (
                    <NotesSection message="Internal notes are visible only to admin users. Sellers will not be able to see admin notes." />
                )}
            </div>

            {/* Listing check: sirf issues dikhata hai, approve/reject kabhi nahi karta */}
            <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, ease: "easeOut" }}
                className="mt-6 bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-6 shadow-[0_18px_50px_-15px_rgba(11,30,61,0.12)]"
            >
                {/* Header & AI Trigger Button */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div className="flex items-start gap-3 min-w-0">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-[#D97706] shadow-2xs">
                            <Sparkles size={18} strokeWidth={2} />
                        </div>

                        <div className="min-w-0">
                            <p className="text-base font-bold text-[#0B1E3D]">
                                Listing Check
                            </p>
                            <p className="text-xs sm:text-sm text-slate-500 mt-0.5 leading-relaxed">
                                Rule checks plus an AI read of the seller's text. It never approves or rejects.
                            </p>
                        </div>
                    </div>

                    <motion.button
                        type="button"
                        onClick={onAiCheck}
                        disabled={aiReview.isPending}
                        whileHover={aiReview.isPending ? {} : { scale: 1.03, y: -1 }}
                        whileTap={aiReview.isPending ? {} : { scale: 0.97 }}
                        transition={{ type: "spring", stiffness: 360, damping: 22 }}
                        className="group relative overflow-hidden w-full sm:w-auto shrink-0 inline-flex items-center justify-center gap-2 rounded-xl bg-linear-to-r from-[#0B1E3D] via-[#15315E] to-[#0B1E3D] px-4 py-2.5 text-xs sm:text-sm font-semibold text-white shadow-md shadow-[#0B1E3D]/20 hover:shadow-lg hover:shadow-[#D97706]/25 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer transition-shadow duration-300"
                    >
                        {/* Subtle AI Shimmer Sweep */}
                        {!aiReview.isPending && (
                            <motion.span
                                aria-hidden="true"
                                initial={{ x: "-120%" }}
                                animate={{ x: "220%" }}
                                transition={{
                                    repeat: Infinity,
                                    repeatDelay: 2.8,
                                    duration: 1.4,
                                    ease: "easeInOut",
                                }}
                                className="pointer-events-none absolute inset-y-0 w-1/2 bg-linear-to-r from-transparent via-[#F59E0B]/30 to-transparent skew-x-12"
                            />
                        )}

                        {/* Active Checking Pulse Glow */}
                        {aiReview.isPending && (
                            <span
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-0 bg-linear-to-r from-[#D97706]/25 via-[#F59E0B]/30 to-[#D97706]/25 animate-pulse"
                            />
                        )}

                        <span className="relative z-10 flex h-5 w-5 items-center justify-center rounded-md bg-linear-to-br from-[#D97706] to-[#F59E0B] text-white shadow-2xs">
                            {aiReview.isPending ? (
                                <Loader2 size={12} className="animate-spin" />
                            ) : shownAi ? (
                                <RefreshCw
                                    size={12}
                                    className="transition-transform duration-300 group-hover:-rotate-90"
                                />
                            ) : (
                                <Sparkles
                                    size={12}
                                    className="transition-transform duration-300 group-hover:rotate-12 group-hover:scale-110"
                                />
                            )}
                        </span>

                        <span className="relative z-10">
                            {aiReview.isPending
                                ? "Checking..."
                                : shownAi
                                    ? "Check again"
                                    : "Check with AI"}
                        </span>
                    </motion.button>
                </div>

                {/* Results Area */}
                <AnimatePresence mode="wait">
                    {shownAi && (
                        <motion.div
                            key={shownAi.checkedAt || "ai-check-results"}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -8 }}
                            transition={{ duration: 0.3, ease: "easeOut" }}
                            className="mt-5 space-y-3"
                        >
                            {shownAi.aiError && (
                                <div className="flex items-start gap-2.5 rounded-2xl bg-amber-50/90 p-3.5 text-xs text-amber-800 shadow-2xs">
                                    <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-white text-[#D97706] shadow-2xs">
                                        <AlertTriangle size={14} />
                                    </div>
                                    <span className="leading-relaxed pt-0.5">
                                        AI check failed ({shownAi.aiError}). Only rule checks are shown.
                                    </span>
                                </div>
                            )}

                            {!shownAi.aiChecked && !shownAi.aiError && (
                                <div className="rounded-2xl bg-slate-50/90 px-4 py-3 text-xs text-slate-500">
                                    The seller has not written any text, so only rule checks ran.
                                </div>
                            )}

                            {shownAi.issues.length === 0 ? (
                                <motion.div
                                    initial={{ opacity: 0, scale: 0.98 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    className="flex items-center gap-2.5 rounded-2xl bg-emerald-50/90 p-3.5 text-sm font-medium text-emerald-700 shadow-2xs"
                                >
                                    <span className="h-2 w-2 rounded-full bg-emerald-500 shrink-0" />
                                    <span>No issues found.</span>
                                </motion.div>
                            ) : (
                                <motion.div
                                    initial="hidden"
                                    animate="visible"
                                    variants={{
                                        hidden: { opacity: 0 },
                                        visible: {
                                            opacity: 1,
                                            transition: { staggerChildren: 0.05 },
                                        },
                                    }}
                                    className="space-y-2.5"
                                >
                                    {shownAi.issues.map((issue, idx) => {
                                        const sev = SEVERITY_STYLE[issue.severity] || SEVERITY_STYLE.low;
                                        return (
                                            <motion.div
                                                key={idx}
                                                variants={{
                                                    hidden: { opacity: 0, y: 8 },
                                                    visible: {
                                                        opacity: 1,
                                                        y: 0,
                                                        transition: { type: "spring", stiffness: 300, damping: 24 },
                                                    },
                                                }}
                                                className="flex flex-col sm:flex-row sm:items-start gap-2.5 sm:gap-3 rounded-2xl bg-slate-50/95 p-3.5 sm:p-4 shadow-2xs"
                                            >
                                                <span
                                                    className={`self-start shrink-0 px-2.5 py-0.5 rounded-full text-xs font-medium border-0 ${sev.cls}`}
                                                >
                                                    {sev.label}
                                                </span>

                                                <div className="min-w-0 flex-1">
                                                    <p className="text-sm text-[#0B1E3D] leading-relaxed wrap-break-word">
                                                        {issue.message}
                                                    </p>
                                                    {issue.quote &&
                                                        <p className="text-[12px] italic text-slate-500 mt-0.5 wrap-break-word">"{issue.quote}"</p>
                                                    }

                                                    <p className="text-xs text-slate-400 mt-1">
                                                        {ISSUE_FIELD_LABEL[issue.field] || issue.field} ·{" "}
                                                        {issue.source === "ai" ? "AI" : "Rule"}
                                                    </p>
                                                </div>
                                            </motion.div>
                                        );
                                    })}
                                </motion.div>
                            )}

                            <p className="text-xs text-slate-400 pt-1 leading-relaxed">
                                AI can make mistakes. Compare each AI issue with the Seller's Text above. Checked: {formatDateTime(shownAi.checkedAt)}
                            </p>
                        </motion.div>
                    )}
                </AnimatePresence>
            </motion.div>

            {/* Action Buttons */}
            {vehicleStatus === "pending" && (
                <div className="mt-6 bg-white border border-slate-200 rounded-2xl p-4 md:p-5 shadow-sm">

                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                        <div>
                            <p className="text-sm font-semibold text-[#0B1E3D]">
                                Review Vehicle Approval
                            </p>

                            <p className="text-xs text-slate-400 mt-1">
                                Approve or reject this vehicle after reviewing all information.
                            </p>
                        </div>

                        <div className="flex gap-3">
                            <button
                                onClick={() => openRejectModal(vehicle)}
                                className="px-5 py-2.5 border border-rose-200 bg-rose-50 text-rose-600 rounded-xl text-sm font-medium hover:bg-rose-100 transition-colors">
                                Reject
                            </button>

                            <button
                                onClick={() => handleApprove(vehicle._id)}
                                className="px-5 py-2.5 bg-[#D97706] text-white rounded-xl text-sm font-medium hover:bg-[#B45309] transition-colors shadow-sm">
                                Approve
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* reject modal - show only on pending status */}
            {rejectModal.open && (
                <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center z-70">
                    <div className="bg-white rounded-xl p-6 w-full max-w-md shadow-lg">
                        <div className="mb-5">
                            <h3 className="text-lg font-bold text-[#0B1E3D] mb-2">
                                Reject Vehicle
                            </h3>

                            <p className="text-sm font-semibold text-gray-800 leading-5">
                                {rejectModal.vehicle?.year} {makeLabel(rejectModal.vehicle?.make)}{" "}
                                {rejectModal.vehicle?.model}
                            </p>

                            <p className="text-xs text-gray-500 mt-1.5">
                                <span className="font-medium text-gray-600">VIN:</span>{" "}
                                {rejectModal.vehicle?.vin}
                            </p>
                        </div>
                        <textarea
                            value={rejectReason}
                            onChange={(e) => setRejectReason(e.target.value)}
                            placeholder="Enter rejection reason..."
                            rows={4}
                            className="w-full border border-slate-300 rounded-lg p-3 text-sm focus:outline-none focus:border-[#D97706]"
                        />
                        <div className="flex justify-end gap-3 mt-4">
                            <button
                                onClick={() => setRejectModal({ open: false, vehicle: null })}
                                className="px-4 py-2 rounded-lg border border-slate-200 text-sm font-medium text-slate-600 hover:bg-slate-50"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={submitReject}
                                disabled={!rejectReason.trim()}
                                className="px-4 py-2 rounded-lg bg-red-600 text-white text-sm font-medium hover:bg-red-700 disabled:opacity-40"
                            >
                                Reject
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default VehicleApprovalsDetail;