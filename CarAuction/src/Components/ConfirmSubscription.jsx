
import { Link, useParams } from 'react-router-dom';
import { MailCheck, CheckCircle2, AlertCircle, Loader2, ArrowLeft } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

import { useConfirmSubscription } from '../hook/useSubscribe';

const ConfirmSubscription = () => {

    const { token } = useParams();
    const { mutate, isPending, isSuccess, isError, data, error } = useConfirmSubscription();

    return (
        <div className="mx-auto flex min-h-[70vh] w-full max-w-md items-center px-4 py-12 text-center">
            <motion.div
                initial={{ opacity: 0, y: 14, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.26, ease: 'easeOut' }}
                className="relative w-full overflow-hidden rounded-3xl border border-slate-200/90 bg-white p-7 shadow-[0_20px_50px_-20px_rgba(11,30,61,0.18)] sm:p-9"
            >
                {/* Top Accent Strip */}
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 h-1.5 bg-linear-to-r from-[#0B1E3D] via-[#D97706] to-[#0B1E3D]"
                />

                {/* Animated State Icon */}
                <AnimatePresence mode="wait">
                    {isSuccess ? (
                        <motion.div
                            key="icon-success"
                            initial={{ scale: 0.7, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ type: 'spring', stiffness: 380, damping: 20 }}
                            className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-emerald-200 bg-emerald-50 text-emerald-600 shadow-2xs"
                        >
                            <CheckCircle2 size={26} />
                        </motion.div>
                    ) : (
                        <motion.div
                            key="icon-pending"
                            initial={{ scale: 0.85, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.75, opacity: 0 }}
                            transition={{ duration: 0.2, ease: 'easeOut' }}
                            className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#0B1E3D] text-amber-400 shadow-sm"
                        >
                            <MailCheck size={25} />
                        </motion.div>
                    )}
                </AnimatePresence>

                <h1 className="text-xl font-bold tracking-tight text-[#0B1E3D] sm:text-2xl">
                    {isSuccess ? 'Subscription Confirmed' : 'Confirm your subscription'}
                </h1>

                <AnimatePresence mode="wait">
                    {isSuccess ? (
                        <motion.div
                            key="state-success"
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -6 }}
                            transition={{ duration: 0.22, ease: 'easeOut' }}
                            className="mt-4 rounded-2xl border border-emerald-200/80 bg-emerald-50/70 px-4 py-3 text-sm font-medium text-emerald-700"
                        >
                            {data?.message}
                        </motion.div>
                    ) : (
                        <motion.div
                            key="state-action"
                            initial={{ opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -6 }}
                            transition={{ duration: 0.2, ease: 'easeOut' }}
                        >
                            <p className="mt-2 text-xs leading-relaxed text-slate-500 sm:text-sm">
                                Click below to verify your email address and receive auction alerts and updates.
                            </p>

                            <motion.button
                                type="button"
                                onClick={() => mutate(token)}
                                disabled={isPending}
                                whileHover={!isPending ? { y: -1.5, scale: 1.02 } : undefined}
                                whileTap={!isPending ? { y: 0, scale: 0.97 } : undefined}
                                transition={{ type: 'spring', stiffness: 430, damping: 24 }}
                                className="mt-6 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-linear-to-r from-[#D97706] to-[#B45309] px-5 py-3 text-sm font-semibold text-white shadow-[0_10px_24px_-10px_rgba(217,119,6,0.6)] transition-all duration-200 hover:from-[#0B1E3D] hover:to-[#132F5E] hover:shadow-[0_12px_26px_-10px_rgba(11,30,61,0.45)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D97706] disabled:cursor-not-allowed disabled:opacity-60 disabled:shadow-none sm:w-auto sm:min-w-44"
                            >
                                {isPending && <Loader2 size={16} className="animate-spin text-amber-200" />}
                                <span>{isPending ? 'Please wait...' : 'Confirm'}</span>
                            </motion.button>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Error Alert with Subtle Shake */}
                <AnimatePresence>
                    {isError && (
                        <motion.div
                            key="state-error"
                            initial={{ opacity: 0, y: 6, x: -6 }}
                            animate={{
                                opacity: 1,
                                y: 0,
                                x: [0, -5, 5, -3, 0],
                            }}
                            exit={{ opacity: 0, y: -4 }}
                            transition={{ duration: 0.25, ease: 'easeOut' }}
                            className="mt-4 flex items-center justify-center gap-2 rounded-xl border border-red-200/80 bg-red-50/80 px-3.5 py-2.5 text-xs font-medium text-red-600 sm:text-sm"
                        >
                            <AlertCircle size={15} className="shrink-0" />
                            <span>
                                {error?.response?.data?.message || 'Something went wrong. Please try again.'}
                            </span>
                        </motion.div>
                    )}
                </AnimatePresence>

                <div className="mt-6 border-t border-slate-100 pt-5">
                    <Link
                        to="/"
                        className="group inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition-colors hover:text-[#D97706] sm:text-sm"
                    >
                        <ArrowLeft
                            size={14}
                            className="transition-transform duration-150 group-hover:-translate-x-0.5"
                        />
                        <span>Back to home</span>
                    </Link>
                </div>
            </motion.div>
        </div>
    );
};

export default ConfirmSubscription;