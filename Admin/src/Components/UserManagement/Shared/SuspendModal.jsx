
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { UserX, AlertTriangle, X } from 'lucide-react';

const SuspendModal = ({ isOpen, onClose, onConfirm, itemName }) => {
    const [reason, setReason] = useState('');

    const isReasonValid = Boolean(reason.trim());

    const handleConfirm = () => {
        if (!reason.trim()) return;

        onConfirm(reason.trim());
        setReason('');
    };

    const handleClose = () => {
        setReason('');
        onClose();
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    key="suspend-modal-backdrop"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    onClick={handleClose}
                    className="fixed inset-0 z-70 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm sm:p-6"
                >
                    <motion.div
                        key="suspend-modal-card"
                        initial={{ opacity: 0, scale: 0.95, y: 12 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.96, y: 8 }}
                        transition={{ type: "spring", stiffness: 320, damping: 24 }}
                        onClick={(e) => e.stopPropagation()}
                        className="relative max-h-[90vh] w-full max-w-sm overflow-y-auto rounded-xl bg-white p-4 shadow-2xl sm:max-w-md sm:p-6"
                    >
                        {/* Close Button */}
                        <motion.button
                            type="button"
                            whileHover={{ scale: 1.08 }}
                            whileTap={{ scale: 0.92 }}
                            transition={{ type: "spring", stiffness: 400, damping: 20 }}
                            onClick={handleClose}
                            aria-label="Close modal"
                            className="absolute top-3.5 right-3.5 cursor-pointer rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600 sm:top-4 sm:right-4"
                        >
                            <X className="h-4 w-4 sm:h-5 sm:w-5" />
                        </motion.button>

                        {/* Header Icon */}
                        <motion.div
                            initial={{ scale: 0.85, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ type: "spring", stiffness: 360, damping: 20, delay: 0.05 }}
                            className="mb-3.5 flex justify-center sm:mb-4"
                        >
                            <div className="rounded-full bg-red-50 p-3">
                                <AlertTriangle className="h-7 w-7 text-red-600 sm:h-8 sm:w-8" />
                            </div>
                        </motion.div>

                        {/* Content */}
                        <h3 className="mb-1.5 break-words px-6 text-base font-bold text-slate-900 text-center sm:mb-2 sm:text-lg">
                            Suspend {itemName}?
                        </h3>

                        <p className="mb-4 break-words text-center text-xs text-slate-500 sm:mb-5 sm:text-sm">
                            Please provide a reason for suspending this buyer.
                        </p>

                        {/* Reason */}
                        <div className="mb-5 sm:mb-6">
                            <label className="mb-2 block text-xs font-semibold text-slate-700 sm:text-sm">
                                Suspension Reason
                            </label>

                            <textarea
                                value={reason}
                                onChange={(e) => setReason(e.target.value)}
                                placeholder="Enter suspension reason..."
                                rows={4}
                                className="w-full min-w-0 resize-none rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs text-slate-700 placeholder-slate-400 outline-none transition focus:border-amber-400 focus:bg-white focus:ring-2 focus:ring-amber-50 sm:text-sm"
                            />

                            {!isReasonValid && (
                                <p className="mt-1.5 text-xs text-slate-400">
                                    Suspension reason is required.
                                </p>
                            )}
                        </div>

                        {/* Action Buttons */}
                        <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:gap-3">
                            <motion.button
                                type="button"
                                whileHover={{ y: -1 }}
                                whileTap={{ scale: 0.96 }}
                                transition={{ type: "spring", stiffness: 380, damping: 20 }}
                                onClick={handleClose}
                                className="w-full cursor-pointer rounded-lg bg-slate-100 px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-200 sm:flex-1 sm:text-sm"
                            >
                                Cancel
                            </motion.button>

                            <motion.button
                                type="button"
                                whileHover={isReasonValid ? { y: -1 } : undefined}
                                whileTap={isReasonValid ? { scale: 0.96 } : undefined}
                                transition={{ type: "spring", stiffness: 380, damping: 20 }}
                                onClick={handleConfirm}
                                disabled={!isReasonValid}
                                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:bg-slate-300 sm:flex-1 sm:text-sm"
                            >
                                <UserX className="h-4 w-4 shrink-0" />
                                <span>Suspend</span>
                            </motion.button>
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};

export default SuspendModal;