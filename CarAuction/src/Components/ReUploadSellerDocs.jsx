
import { useParams } from "react-router-dom";
import { useState } from "react";
import { Upload, UploadCloud, CheckCircle2, FileText, } from "lucide-react";
import { toast } from "react-toastify";
import { motion } from "framer-motion";

import { useReuploadSellerDoc } from "../hook/useSeller";

const DOC_LABELS = {
    tradeLicense: 'Trade License',
    emiratesId: 'Emirates ID',
    bankStatement: 'Bank Statement',
    vatCertificate: 'VAT Certificate'
};

function ReUploadSellerDocs() {

    const { seller_id, token, document } = useParams();
    const { mutate: reuploadDoc, isPending: isUpdating } = useReuploadSellerDoc();

    const [file, setFile] = useState(null);
    const [isSubmitted, setIsSubmitted] = useState(false);

    const handleSubmit = () => {
        if (!file) {
            toast.error("Please select a file first");
            return;
        }

        reuploadDoc(
            { seller_id, document, token, file },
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
            <div className="mx-auto max-w-2xl px-4 sm:px-5 lg:px-6 py-8 sm:py-10">

                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, ease: "easeOut" }}
                    className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                    <div>
                        <p className="text-[10px] font-extrabold uppercase tracking-[2px] text-[#D97706]">
                            Compliance &amp; Verification
                        </p>
                        <h1 className="text-xl sm:text-2xl font-black text-[#0B1E3D] tracking-tight mt-0.5">
                            Re-upload Document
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

                {/* Borderless Document Upload Card */}
                <motion.div
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ type: "spring", stiffness: 290, damping: 24, delay: 0.06 }}
                    className="rounded-2xl sm:rounded-3xl bg-white shadow-[0_18px_50px_-15px_rgba(11,30,61,0.14)] overflow-hidden"
                >
                    {/* Top Brand Accent Line */}
                    <div className="h-1 w-full bg-linear-to-r from-[#0B1E3D] via-[#D97706] to-[#F59E0B]" />

                    <div className="p-5 sm:p-7">
                        <div className="flex items-center justify-between gap-2 mb-4">
                            <h2 className="text-sm sm:text-base font-extrabold text-[#0B1E3D] truncate">
                                {DOC_LABELS[document] || document}
                            </h2>
                            {file && (
                                <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-[#D97706] shrink-0">
                                    <CheckCircle2 size={12} strokeWidth={2.3} />
                                    <span>Selected</span>
                                </span>
                            )}
                        </div>

                        <motion.label
                            whileHover={{ y: -2 }}
                            whileTap={{ scale: 0.99 }}
                            transition={{ type: "spring", stiffness: 320, damping: 24 }}
                            className={`flex cursor-pointer items-center justify-between gap-3 rounded-2xl px-4 py-5 transition-all duration-200 shadow-2xs ${file
                                ? "bg-amber-50/90 shadow-[0_12px_28px_-10px_rgba(217,119,6,0.28)]"
                                : "bg-slate-50/95 hover:bg-amber-50/55"
                                }`}
                        >
                            <div className="flex items-center gap-3.5 min-w-0 flex-1">
                                <div
                                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl transition-colors duration-200 shadow-2xs ${file
                                        ? "bg-linear-to-br from-[#D97706] to-[#F59E0B] text-white"
                                        : "bg-white text-[#D97706]"
                                        }`}
                                >
                                    {file ? (
                                        <CheckCircle2 size={20} strokeWidth={2.3} />
                                    ) : (
                                        <UploadCloud size={22} strokeWidth={2.1} />
                                    )}
                                </div>

                                <div className="min-w-0 flex-1">
                                    <p
                                        className={`text-xs sm:text-sm font-bold truncate ${file ? "text-[#0B1E3D]" : "text-slate-600"
                                            }`}
                                    >
                                        {file ? file.name : "Choose file"}
                                    </p>
                                    <p className="text-[11px] font-semibold text-slate-400 mt-0.5">
                                        {file ? "Ready to submit for review" : "Supports JPG, JPEG, PNG or PDF"}
                                    </p>
                                </div>
                            </div>

                            <span className="shrink-0 rounded-xl bg-white px-3 py-1.5 text-[11px] font-extrabold text-[#0B1E3D] shadow-2xs">
                                {file ? "Change" : "Browse"}
                            </span>

                            <input
                                type="file"
                                className="hidden"
                                onChange={(e) => setFile(e.target.files?.[0] || null)}
                                accept=".jpg,.jpeg,.png,.pdf"
                            />
                        </motion.label>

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
                                <span>{isUpdating ? "Submitting..." : "Submit Document"}</span>
                            </motion.button>
                        </div>
                    </div>
                </motion.div>
            </div>
        </section>
    );
}

export default ReUploadSellerDocs;