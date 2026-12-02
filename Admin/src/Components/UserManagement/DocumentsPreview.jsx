
import React from 'react';
import { motion } from 'framer-motion';
import { FileText } from 'lucide-react';

const docListVariants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: {
            delayChildren: 0.04,
            staggerChildren: 0.045,
        },
    },
};

const docRowVariants = {
    hidden: { opacity: 0, y: 8 },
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

function DocumentsPreview({ documents = [] }) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 280, damping: 24 }}
            className="w-full min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs"
        >
            {/* Header */}
            <div className="border-b border-slate-100 px-4 py-3.5 sm:px-5 sm:py-4">
                <h3 className="text-base font-bold text-[#0B1E3D] sm:text-lg">
                    Documents
                </h3>
                <p className="mt-0.5 text-xs text-slate-500 sm:mt-1 sm:text-sm">
                    Uploaded verification documents
                </p>
            </div>

            {/* Body */}
            <div className="p-4 sm:p-5">
                {documents.length ? (
                    <motion.div
                        variants={docListVariants}
                        initial="hidden"
                        animate="visible"
                        className="space-y-2.5 sm:space-y-3"
                    >
                        {documents.map((doc, index) => (
                            <DocumentItem
                                key={doc.label || index}
                                title={doc.label}
                                status={doc.status}
                            />
                        ))}
                    </motion.div>
                ) : (
                    <div className="flex flex-col items-center justify-center py-8 text-center sm:py-10">
                        <FileText
                            size={36}
                            className="mb-2.5 text-slate-300 sm:mb-3 sm:h-10 sm:w-10"
                        />
                        <p className="text-xs text-slate-400 sm:text-sm">
                            No documents uploaded.
                        </p>
                    </div>
                )}
            </div>
        </motion.div>
    );
}

const DocumentItem = ({ title, status }) => {
    const statusStyles = {
        verified: 'bg-green-50 text-green-700 border-green-100',
        pending: 'bg-amber-50 text-amber-700 border-amber-100',
        rejected: 'bg-red-50 text-red-700 border-red-100',
        expired: 'bg-slate-100 text-slate-600 border-slate-200',
    };

    const badgeClass =
        statusStyles[status?.toLowerCase()] ||
        'bg-slate-100 text-slate-600 border-slate-200';

    return (
        <motion.div
            variants={docRowVariants}
            whileHover={{ x: 2 }}
            transition={{ type: 'spring', stiffness: 400, damping: 22 }}
            className="flex w-full min-w-0 items-center justify-between gap-3 rounded-xl border border-slate-200 p-2.5 transition-colors hover:border-[#D97706]/40 hover:bg-slate-50 sm:gap-4 sm:p-3"
        >
            {/* Left */}
            <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-[#D97706]">
                    <FileText size={16} className="sm:h-4.5 sm:w-4.5" />
                </div>

                <p className="truncate text-xs font-semibold text-slate-800 sm:text-sm">
                    {title || '--'}
                </p>
            </div>

            {/* Status */}
            <span
                className={`shrink-0 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize sm:px-3 sm:py-1 sm:text-xs ${badgeClass}`}
            >
                {status || '--'}
            </span>
        </motion.div>
    );
};

export default DocumentsPreview;