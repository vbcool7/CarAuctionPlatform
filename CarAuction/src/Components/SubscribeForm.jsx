
import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

import { useSubscribe } from '../hook/useSubscribe';

const SubscribeForm = () => {

    const [email, setEmail] = useState('');
    const { mutate, isPending, isSuccess, isError, data, error, reset } = useSubscribe();

    const handleSubmit = (e) => {
        e.preventDefault();
        if (isPending) return;
        mutate(email.trim(), { onSuccess: () => setEmail('') });
    };

    return (
        <div className="w-full min-w-0 lg:w-auto lg:min-w-96 xl:min-w-105">
            <motion.form
                onSubmit={handleSubmit}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22, ease: 'easeOut' }}
                className="group flex flex-col items-stretch gap-2 rounded-2xl border border-slate-200/90 bg-white p-1.5 shadow-[0_10px_28px_-16px_rgba(11,30,61,0.16)] transition-all duration-200 focus-within:border-[#D97706] focus-within:shadow-[0_14px_34px_-14px_rgba(217,119,6,0.22)] focus-within:ring-3 focus-within:ring-[#D97706]/15 sm:flex-row sm:items-center sm:gap-1 sm:p-1.5"
            >
                <input
                    type="email"
                    required
                    maxLength={254}
                    value={email}
                    onChange={(e) => {
                        setEmail(e.target.value);
                        if (isSuccess || isError) reset();
                    }}
                    placeholder="Enter your email"
                    aria-label="Enter your email"
                    className="min-w-0 flex-1 bg-transparent px-3.5 py-2.5 text-sm text-[#0B1E3D] placeholder:text-slate-400 outline-none sm:py-2.5"
                />

                <motion.button
                    type="submit"
                    disabled={isPending}
                    whileHover={!isPending ? { scale: 1.02, y: -0.5 } : undefined}
                    whileTap={!isPending ? { scale: 0.96, y: 0 } : undefined}
                    transition={{ type: 'spring', stiffness: 440, damping: 24 }}
                    className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#0B1E3D] px-5 py-2.5 text-sm font-semibold whitespace-nowrap text-white shadow-xs transition-colors hover:bg-[#D97706] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D97706] disabled:cursor-not-allowed disabled:opacity-60 sm:py-2.5"
                >
                    {isPending && <Loader2 size={15} className="animate-spin text-amber-300" />}
                    <span>{isPending ? 'Subscribing...' : 'Subscribe'}</span>
                </motion.button>
            </motion.form>

            <AnimatePresence mode="wait">
                {(isSuccess || isError) && (
                    <motion.p
                        key={isError ? 'error' : 'success'}
                        aria-live="polite"
                        initial={{ opacity: 0, y: -4, x: isError ? -6 : 0 }}
                        animate={{
                            opacity: 1,
                            y: 0,
                            x: isError ? [0, -5, 5, -3, 0] : 0,
                        }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.25, ease: 'easeOut' }}
                        className={`mt-2 px-1.5 text-xs font-medium sm:text-sm ${isError ? 'text-red-600' : 'text-emerald-600'
                            }`}
                    >
                        {isSuccess && data?.message}
                        {isError && (error?.response?.data?.message || 'Could not subscribe. Please try again.')}
                    </motion.p>
                )}
            </AnimatePresence>
        </div>
    );
};

export default SubscribeForm;