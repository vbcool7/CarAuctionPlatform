
import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle, X, Send, Sparkles, Bot, ShieldAlert, ArrowUpRight } from 'lucide-react';
import { useVehicleChat } from '../../hook/useAi';

const MAX = 500;
const GREETING = 'Hi! Ask me anything about this vehicle. I can only answer from the listing details.';

const CHIPS = [
    "What's the mileage?",
    'Any accident history?',
    "What's the overall condition?",
    'When does the auction end?',
];

const chipsContainerVariants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: {
            staggerChildren: 0.05,
            delayChildren: 0.12,
        },
    },
    exit: {
        opacity: 0,
        y: 6,
        transition: { duration: 0.15 },
    },
};

const chipItemVariants = {
    hidden: { opacity: 0, scale: 0.9, y: 8 },
    visible: {
        opacity: 1,
        scale: 1,
        y: 0,
        transition: { type: 'spring', stiffness: 450, damping: 26 },
    },
};

function VehicleChat({ vehicleId }) {
    const [open, setOpen] = useState(false);
    const [input, setInput] = useState('');
    const [messages, setMessages] = useState([]);   // { role: 'user' | 'model', text, error? }
    const chat = useVehicleChat();
    const endRef = useRef(null);

    useEffect(() => {
        endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, open, chat.isPending]);

    // old chat clear on other vehicle
    useEffect(() => {
        setMessages([]);
        setInput('');
    }, [vehicleId]);

    const send = (preset) => {
        const isChip = typeof preset === 'string';
        const text = (isChip ? preset : input).trim();

        if (!text || chat.isPending || !vehicleId) return;

        // error wale messages history me nahi jaate
        const history = messages.filter((m) => !m.error).slice(-6).map((m) => ({ role: m.role, text: m.text }));

        setMessages((prev) => [...prev, { role: 'user', text }]);
        if (!isChip) setInput('');

        chat.mutate({ id: vehicleId, message: text, history }, {
            onSuccess: (res) => setMessages((prev) => [...prev, { role: 'model', text: res?.data?.reply || '...' }]),
            onError: (err) => setMessages((prev) => [...prev, {
                role: 'model',
                error: true,
                text: err?.response?.data?.message || (err?.code === 'ECONNABORTED'
                    ? 'This is taking too long. Please try again.'
                    : 'Could not get a reply. Please try again.'
                ),
            }]),
        });
    };

    const onKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            send();
        }
    };

    if (!vehicleId) return null;

    return (
        <>
            <AnimatePresence mode="wait">
                {!open ? (
                    <motion.button
                        key="chat-launcher"
                        type="button"
                        initial={{ opacity: 0, scale: 0.85, y: 14 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.85, y: 14 }}
                        whileHover={{ y: -3, scale: 1.02 }}
                        whileTap={{ scale: 0.96 }}
                        transition={{ type: 'spring', stiffness: 420, damping: 28 }}
                        onClick={() => setOpen(true)}
                        aria-label="Ask about this vehicle"
                        className="group fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 inline-flex items-center gap-3 rounded-full bg-linear-to-r from-[#0B1E3D] to-[#132C54] p-1.5 pr-4 sm:pr-5 text-white shadow-xl shadow-slate-900/25 ring-1 ring-white/15 hover:shadow-2xl hover:shadow-amber-950/25 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D97706] cursor-pointer"
                    >
                        {/* Amber Icon Medallion with Live Status Dot */}
                        <span className="relative flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-full bg-linear-to-b from-[#E5850B] to-[#D97706] text-white shadow-inner transition-transform duration-200 group-hover:scale-105">
                            <MessageCircle size={18} strokeWidth={2.2} />
                            <span className="absolute -top-0.5 -right-0.5 flex h-2.5 w-2.5">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-400 ring-2 ring-[#0B1E3D]" />
                            </span>
                        </span>

                        {/* Two-line Label */}
                        <span className="flex flex-col items-start text-left leading-tight">
                            <span className="inline-flex items-center gap-1 text-[10px] font-medium uppercase tracking-wider text-amber-300/95">
                                <Sparkles size={10} />
                                AI Assistant
                            </span>
                            <span className="text-xs sm:text-sm font-semibold tracking-tight text-white">
                                Ask about this vehicle
                            </span>
                        </span>
                    </motion.button>
                ) : (
                    <motion.div
                        key="chat-window"
                        role="dialog"
                        aria-label="Vehicle Assistant"
                        initial={{ opacity: 0, y: 24, scale: 0.94 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 18, scale: 0.94 }}
                        transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                        style={{ transformOrigin: 'bottom right' }}
                        className="fixed inset-x-3 bottom-3 sm:inset-x-auto sm:bottom-6 sm:right-6 z-40 flex h-[74dvh] max-h-135 sm:h-[min(500px,calc(100dvh-7rem))] w-auto sm:w-92.5 md:w-97.5 flex-col overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-2xl shadow-slate-900/20"
                    >
                        {/* Header with Ambient Glow */}
                        <div className="relative overflow-hidden bg-linear-to-r from-[#0B1E3D] via-[#102952] to-[#16366B] px-4 py-3.5 text-white shrink-0">
                            {/* Decorative background glow */}
                            <div className="pointer-events-none absolute -top-10 -right-10 h-28 w-28 rounded-full bg-amber-500/20 blur-2xl" />

                            <div className="relative flex items-center justify-between gap-3">
                                <div className="flex items-center gap-3 min-w-0">
                                    <motion.div
                                        initial={{ rotate: -12, scale: 0.9 }}
                                        animate={{ rotate: 0, scale: 1 }}
                                        transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                                        className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-linear-to-b from-amber-400/25 to-amber-500/10 text-amber-400 ring-1 ring-inset ring-amber-400/30 shadow-inner"
                                    >
                                        <Sparkles size={17} />
                                        <span className="absolute -bottom-0.5 -right-0.5 flex h-2.5 w-2.5">
                                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                                            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-400 ring-2 ring-[#0B1E3D]" />
                                        </span>
                                    </motion.div>

                                    <div className="min-w-0">
                                        <div className="flex items-center gap-1.5">
                                            <p className="text-sm font-semibold tracking-tight truncate">
                                                Vehicle Assistant
                                            </p>
                                            <span className="rounded-full bg-amber-400/15 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-amber-300 ring-1 ring-inset ring-amber-400/25">
                                                AI
                                            </span>
                                        </div>
                                        <p className="text-[11px] text-slate-300/90 truncate">
                                            Answers from this listing only
                                        </p>
                                    </div>
                                </div>

                                <motion.button
                                    type="button"
                                    whileHover={{ rotate: 90, scale: 1.08 }}
                                    whileTap={{ scale: 0.9 }}
                                    transition={{ duration: 0.18 }}
                                    onClick={() => setOpen(false)}
                                    aria-label="Close assistant"
                                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/5 text-slate-300 hover:bg-white/15 hover:text-white transition-colors cursor-pointer"
                                >
                                    <X size={17} />
                                </motion.button>
                            </div>
                        </div>

                        {/* Messages Feed */}
                        <div className="flex flex-1 flex-col overflow-y-auto bg-linear-to-b from-slate-50 via-slate-50/70 to-white p-3.5 sm:p-4 scroll-smooth">
                            <div className="space-y-3.5">

                                {/* Greeting Message with Bot Avatar */}
                                <motion.div
                                    initial={{ opacity: 0, y: 12, scale: 0.96 }}
                                    animate={{ opacity: 1, y: 0, scale: 1 }}
                                    transition={{ type: 'spring', stiffness: 380, damping: 28 }}
                                    className="flex items-end gap-2.5"
                                >
                                    <motion.div
                                        whileHover={{ scale: 1.08 }}
                                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-linear-to-b from-[#0B1E3D] to-[#16366B] text-amber-400 ring-1 ring-amber-400/25 shadow-xs"
                                    >
                                        <Bot size={14} />
                                    </motion.div>

                                    <div className="max-w-[82%] space-y-1">
                                        <span className="block px-1 text-[10px] font-medium text-slate-400">
                                            Assistant
                                        </span>
                                        <div className="rounded-2xl rounded-bl-sm bg-white px-3.5 py-2.5 text-[13px] leading-relaxed text-slate-700 border border-slate-200/85 shadow-xs transition-colors hover:border-slate-300/90">
                                            {GREETING}
                                        </div>
                                    </div>
                                </motion.div>

                                {/* Dynamic Messages */}
                                <AnimatePresence initial={false}>
                                    {messages.map((m, i) => {
                                        const isUser = m.role === 'user';
                                        return (
                                            <motion.div
                                                key={i}
                                                layout
                                                initial={{
                                                    opacity: 0,
                                                    y: 12,
                                                    x: isUser ? 12 : -12,
                                                    scale: 0.95,
                                                }}
                                                animate={{ opacity: 1, y: 0, x: 0, scale: 1 }}
                                                exit={{ opacity: 0, scale: 0.94 }}
                                                transition={{
                                                    type: 'spring',
                                                    stiffness: 420,
                                                    damping: 30,
                                                }}
                                                className={`flex items-end gap-2.5 ${isUser ? 'justify-end' : 'justify-start'
                                                    }`}
                                            >
                                                {!isUser && (
                                                    <motion.div
                                                        whileHover={{ scale: 1.08 }}
                                                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full shadow-xs ${m.error
                                                            ? 'bg-red-100 text-red-600 ring-1 ring-red-200'
                                                            : 'bg-linear-to-b from-[#0B1E3D] to-[#16366B] text-amber-400 ring-1 ring-amber-400/25'
                                                            }`}
                                                    >
                                                        {m.error ? (
                                                            <ShieldAlert size={14} />
                                                        ) : (
                                                            <Bot size={14} />
                                                        )}
                                                    </motion.div>
                                                )}

                                                <div
                                                    className={`flex flex-col max-w-[82%] ${isUser ? 'items-end' : 'items-start'
                                                        }`}
                                                >
                                                    <div
                                                        className={`w-full whitespace-pre-line wrap-break-word px-3.5 py-2.5 text-[13px] leading-relaxed transition-all duration-150 ${isUser
                                                            ? 'rounded-2xl rounded-br-sm bg-linear-to-br from-[#E5850B] to-[#D97706] text-white shadow-sm shadow-amber-900/15 hover:brightness-[1.03]'
                                                            : m.error
                                                                ? 'rounded-2xl rounded-bl-sm border border-red-200/90 bg-red-50/95 text-red-700 shadow-2xs'
                                                                : 'rounded-2xl rounded-bl-sm border border-slate-200/85 bg-white text-slate-700 shadow-xs hover:border-slate-300/90'
                                                            }`}
                                                    >
                                                        {m.text}
                                                    </div>

                                                    {m.error && (
                                                        <span className="mt-1 px-1 text-[10px] font-medium text-red-500">
                                                            Failed to respond — please try again
                                                        </span>
                                                    )}
                                                </div>
                                            </motion.div>
                                        );
                                    })}
                                </AnimatePresence>

                                {/* Animated 3-Dot Typing Indicator */}
                                <AnimatePresence>
                                    {chat.isPending && (
                                        <motion.div
                                            initial={{ opacity: 0, y: 8, scale: 0.95 }}
                                            animate={{ opacity: 1, y: 0, scale: 1 }}
                                            exit={{ opacity: 0, y: 4, scale: 0.95 }}
                                            transition={{ duration: 0.18 }}
                                            className="flex items-end gap-2.5"
                                        >
                                            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-linear-to-b from-[#0B1E3D] to-[#16366B] text-amber-400 ring-1 ring-amber-400/25 shadow-xs">
                                                <Bot size={14} />
                                            </div>
                                            <div className="inline-flex items-center gap-1.5 rounded-2xl rounded-bl-sm border border-slate-200/85 bg-white px-3.5 py-2.5 shadow-xs">
                                                {[0, 1, 2].map((dot) => (
                                                    <motion.span
                                                        key={dot}
                                                        animate={{ y: [0, -4, 0], opacity: [0.4, 1, 0.4] }}
                                                        transition={{
                                                            duration: 0.75,
                                                            repeat: Infinity,
                                                            delay: dot * 0.15,
                                                            ease: 'easeInOut',
                                                        }}
                                                        className="h-1.5 w-1.5 rounded-full bg-[#D97706]"
                                                    />
                                                ))}
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>

                            {/* Suggested questions docked near the bottom when chat is empty */}
                            <AnimatePresence>
                                {messages.length === 0 && !chat.isPending && (
                                    <motion.div
                                        variants={chipsContainerVariants}
                                        initial="hidden"
                                        animate="visible"
                                        exit="exit"
                                        className="mt-auto pt-4 space-y-2"
                                    >
                                        <div className="flex items-center gap-1.5 px-1">
                                            <Sparkles className="h-3 w-3 text-[#D97706]" />
                                            <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                                                Ask about
                                            </span>
                                        </div>

                                        <div className="flex flex-wrap gap-1.5 sm:gap-2">
                                            {CHIPS.map((q) => (
                                                <motion.button
                                                    key={q}
                                                    type="button"
                                                    variants={chipItemVariants}
                                                    whileHover={{ y: -1.5, scale: 1.02 }}
                                                    whileTap={{ scale: 0.95 }}
                                                    onClick={() => send(q)}
                                                    className="group inline-flex items-center gap-1.5 rounded-full border border-amber-200/90 bg-linear-to-b from-white to-amber-50/80 px-3 py-1.5 text-left text-[11.5px] sm:text-xs font-medium text-slate-700 shadow-2xs transition-colors duration-150 hover:border-[#D97706] hover:from-amber-50 hover:to-amber-100/80 hover:text-[#B45309] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D97706]/40 cursor-pointer"
                                                >
                                                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400 transition-transform duration-150 group-hover:scale-125 group-hover:bg-[#D97706]" />
                                                    <span className="leading-snug">{q}</span>
                                                </motion.button>
                                            ))}
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            <div ref={endRef} />
                        </div>

                        {/* Input Footer */}
                        <div className="border-t border-slate-200/80 bg-white p-2.5 sm:p-3 shrink-0">
                            <div className="flex items-end gap-2 rounded-2xl border border-slate-200 bg-slate-50/70 p-1.5 transition-all duration-200 focus-within:border-[#D97706] focus-within:bg-white focus-within:ring-3 focus-within:ring-[#D97706]/15">
                                <textarea
                                    value={input}
                                    onChange={(e) => setInput(e.target.value)}
                                    onKeyDown={onKeyDown}
                                    maxLength={MAX}
                                    rows={1}
                                    placeholder="Ask about mileage, condition, price..."
                                    className="max-h-24 flex-1 resize-none bg-transparent px-2.5 py-1.5 text-[13px] text-slate-900 placeholder:text-slate-400 outline-none"
                                />
                                <motion.button
                                    type="button"
                                    whileHover={{ scale: 1.06 }}
                                    whileTap={{ scale: 0.92 }}
                                    onClick={send}
                                    disabled={chat.isPending || !input.trim()}
                                    aria-label="Send message"
                                    className="flex h-8.5 w-8.5 shrink-0 items-center justify-center rounded-xl bg-linear-to-b from-[#E5850B] to-[#D97706] text-white shadow-sm shadow-amber-900/15 hover:from-[#D97706] hover:to-[#B45309] transition-all disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
                                >
                                    <Send size={15} />
                                </motion.button>
                            </div>

                            <div className="mt-1.5 flex items-center justify-between gap-2 px-1 text-[10px] text-slate-400">
                                <span className="truncate">
                                    AI can make mistakes. Verify details with the seller.
                                </span>
                                <span className="shrink-0 tabular-nums">
                                    {input.length}/{MAX}
                                </span>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
}

export default VehicleChat;