
import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import { FileText, UploadCloud, Upload, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

import { useReuploadBuyerDoc } from '../hook/useBuyer';

function ReUploadBuyerDocs() {

    const { buyer_id, token, group } = useParams();

    const { mutate: reuplodDoc, isPending: isUpdating } = useReuploadBuyerDoc();

    const [identityFiles, setIdentityFiles] = useState({ front: null, back: null, selfie: null });
    const [addressFiles, setAddressFiles] = useState({ document: null, landlord: null });
    const [documentType, setDocumentType] = useState('');
    const [isSubmitted, setIsSubmitted] = useState();

    const handleIdentityChange = (key, file) => {
        setIdentityFiles(prev => ({ ...prev, [key]: file }));
    };

    const handleAddressChange = (key, file) => {
        setAddressFiles(prev => ({ ...prev, [key]: file }));
    };

    // helper
    const UploadField = ({ label, onChange, file }) => {
        const hasFile = Boolean(file);

        return (
            <div className="min-w-0">
                <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1.5">
                    {label}
                </label>

                <motion.label
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.99 }}
                    transition={{ type: "spring", stiffness: 320, damping: 24 }}
                    className={`flex cursor-pointer items-center justify-between gap-3 rounded-2xl p-3.5 transition-all duration-200 shadow-2xs ${hasFile
                        ? "bg-amber-50/90 shadow-[0_10px_24px_-10px_rgba(217,119,6,0.28)]"
                        : "bg-slate-50/95 hover:bg-amber-50/55"
                        }`}
                >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                        <div
                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors duration-200 shadow-2xs ${hasFile
                                ? "bg-linear-to-br from-[#D97706] to-[#F59E0B] text-white"
                                : "bg-white text-[#D97706]"
                                }`}
                        >
                            {hasFile ? (
                                <CheckCircle2 size={16} strokeWidth={2.3} />
                            ) : (
                                <UploadCloud size={17} strokeWidth={2.1} />
                            )}
                        </div>

                        <div className="min-w-0 flex-1">
                            <p
                                className={`text-xs font-bold truncate ${hasFile ? "text-[#0B1E3D]" : "text-slate-600"
                                    }`}
                            >
                                {hasFile ? file.name : "Choose file"}
                            </p>
                            <p className="text-[10px] font-semibold text-slate-400 mt-0.5">
                                {hasFile ? "Ready to upload" : "JPG, PNG or PDF"}
                            </p>
                        </div>
                    </div>

                    <span
                        className={`shrink-0 rounded-lg px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider ${hasFile
                            ? "bg-white text-[#D97706]"
                            : "bg-white text-[#0B1E3D]"
                            }`}
                    >
                        {hasFile ? "Replace" : "Browse"}
                    </span>

                    <input
                        type="file"
                        className="hidden"
                        onChange={(e) => onChange(e.target.files?.[0] || null)}
                        accept=".jpg,.jpeg,.png,.pdf"
                    />
                </motion.label>
            </div>
        );
    };

    const handleSubmit = () => {
        const files = group === 'identity' ? identityFiles : addressFiles;

        reuplodDoc(
            { buyer_id, group, token, files, documentType },
            {
                onSuccess: () => {
                    setIsSubmitted(true);
                    toast.success("Document submitted for review");
                }
            }
        );
    };

    if (isSubmitted) {
        return (
            <div className="p-6 text-center">
                <h2 className="text-lg font-semibold text-green-700">Submitted!</h2>
                <p className="text-sm text-slate-500 mt-2">
                    Your document has been resubmitted. Our team will review it shortly.
                </p>
            </div>
        );
    }

    return (
        <section className="w-full min-h-screen bg-slate-50/80">
            <div className="mx-auto max-w-5xl px-4 sm:px-6 py-8 sm:py-10">
                {/* Page Header */}
                <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, ease: "easeOut" }}
                    className="mb-6 sm:mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                    <div>
                        <p className="text-[10px] font-extrabold uppercase tracking-[2px] text-[#D97706]">
                            Compliance & Verification
                        </p>
                        <h1 className="text-xl sm:text-2xl font-black text-[#0B1E3D] tracking-tight mt-0.5">
                            Re-upload Documents
                        </h1>
                        <p className="mt-1 text-xs sm:text-sm text-slate-500">
                            Please replace the rejected document and submit it again for verification.
                        </p>
                    </div>

                    <span className="inline-flex items-center gap-1.5 self-start sm:self-auto rounded-full bg-white px-3.5 py-2 text-[11px] font-bold text-[#0B1E3D] shadow-2xs shrink-0">
                        <FileText size={14} className="text-[#D97706]" />
                        <span>JPG, PNG, PDF</span>
                    </span>
                </motion.div>

                <AnimatePresence mode="wait">
                    {group === "identity" && (
                        <motion.div
                            key="identity-doc-card"
                            initial={{ opacity: 0, y: 14 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            transition={{ type: "spring", stiffness: 290, damping: 24 }}
                            className="mb-6 rounded-2xl sm:rounded-3xl bg-white shadow-[0_18px_50px_-15px_rgba(11,30,61,0.12)] overflow-hidden"
                        >
                            <div className="h-1 w-full bg-linear-to-r from-[#0B1E3D] via-[#D97706] to-[#F59E0B]" />

                            <div className="flex flex-wrap items-center justify-between gap-3 px-5 sm:px-7 py-5 bg-slate-50/70">
                                <div className="flex items-center gap-3.5 min-w-0">
                                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-amber-50 text-[#D97706] shadow-2xs">
                                        <FileText size={20} strokeWidth={2.1} />
                                    </div>
                                    <div className="min-w-0">
                                        <h2 className="text-sm sm:text-base font-extrabold text-[#0B1E3D] truncate">
                                            Identity Verification
                                        </h2>
                                        <p className="text-xs text-slate-500 mt-0.5">
                                            Required: Front, Back, and Selfie
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="p-5 sm:p-7">
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
                                    <UploadField
                                        label="Front Side"
                                        file={identityFiles.front}
                                        onChange={(f) => handleIdentityChange("front", f)}
                                    />
                                    <UploadField
                                        label="Back Side"
                                        file={identityFiles.back}
                                        onChange={(f) => handleIdentityChange("back", f)}
                                    />
                                    <UploadField
                                        label="Selfie"
                                        file={identityFiles.selfie}
                                        onChange={(f) => handleIdentityChange("selfie", f)}
                                    />
                                </div>

                                <div className="flex justify-end mt-6">
                                    <motion.button
                                        type="button"
                                        whileHover={{ scale: isUpdating ? 1 : 1.02 }}
                                        whileTap={{ scale: isUpdating ? 1 : 0.98 }}
                                        onClick={handleSubmit}
                                        disabled={isUpdating}
                                        className="w-full sm:w-auto justify-center bg-linear-to-r from-[#0B1E3D] to-[#16325B] hover:from-[#D97706] hover:to-[#B45309] text-white px-6 py-3 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-2 shadow-lg shadow-[#0B1E3D]/15 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                                    >
                                        <Upload size={15} strokeWidth={2.2} />
                                        <span>{isUpdating ? "Submitting..." : "Submit Identity Docs"}</span>
                                    </motion.button>
                                </div>
                            </div>
                        </motion.div>
                    )}

                    {group === "address" && (
                        <motion.div
                            key="address-doc-card"
                            initial={{ opacity: 0, y: 14 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            transition={{ type: "spring", stiffness: 290, damping: 24 }}
                            className="rounded-2xl sm:rounded-3xl bg-white shadow-[0_18px_50px_-15px_rgba(11,30,61,0.12)] overflow-hidden"
                        >
                            <div className="h-1 w-full bg-linear-to-r from-[#0B1E3D] via-[#D97706] to-[#F59E0B]" />

                            <div className="flex flex-wrap items-center justify-between gap-3 px-5 sm:px-7 py-5 bg-slate-50/70">
                                <div className="flex items-center gap-3.5 min-w-0">
                                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-amber-50 text-[#D97706] shadow-2xs">
                                        <FileText size={20} strokeWidth={2.1} />
                                    </div>
                                    <div className="min-w-0">
                                        <h2 className="text-sm sm:text-base font-extrabold text-[#0B1E3D] truncate">
                                            Address Verification
                                        </h2>
                                        <p className="text-xs text-slate-500 mt-0.5">
                                            Required: Document &amp; Landlord ID (if rental)
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="p-5 sm:p-7">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
                                    <UploadField
                                        label="Main Document"
                                        file={addressFiles.document}
                                        onChange={(f) => handleAddressChange("document", f)}
                                    />
                                    <UploadField
                                        label="Landlord ID"
                                        file={addressFiles.landlord}
                                        onChange={(f) => handleAddressChange("landlord", f)}
                                    />
                                </div>

                                <div className="flex justify-end mt-6">
                                    <motion.button
                                        type="button"
                                        whileHover={{ scale: isUpdating ? 1 : 1.02 }}
                                        whileTap={{ scale: isUpdating ? 1 : 0.98 }}
                                        onClick={handleSubmit}
                                        disabled={isUpdating}
                                        className="w-full sm:w-auto justify-center bg-linear-to-r from-[#0B1E3D] to-[#16325B] hover:from-[#D97706] hover:to-[#B45309] text-white px-6 py-3 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-2 shadow-lg shadow-[#0B1E3D]/15 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                                    >
                                        <Upload size={15} strokeWidth={2.2} />
                                        <span>{isUpdating ? "Submitting..." : "Submit Address Docs"}</span>
                                    </motion.button>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </section>
    );
};

export default ReUploadBuyerDocs;