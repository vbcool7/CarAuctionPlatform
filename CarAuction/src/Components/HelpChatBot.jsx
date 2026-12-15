import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, HelpCircle, Send, X, Bot, User } from 'lucide-react';
import { useHelpChat } from '../hook/useAi';

const WELCOME =
    'Ask me about bidding, payments and refunds. For car searches, use the vehicle listing page.';

const SUGGESTIONS = [
    'How do I know if I won an auction?',
    'How long does a refund take?',
    'Why am I not receiving notifications?',
];

function HelpChatBot() {
    const [open, setOpen] = useState(false);
    const [input, setInput] = useState('');
    const [messages, setMessages] = useState([]);
    const { mutateAsync, isPending: loading } = useHelpChat();
    const bottomRef = useRef(null);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ block: 'nearest' });
    }, [messages, loading, open]);

    const ask = async (text) => {
        const message = text.trim();
        if (!message || loading) return;

        // error wale bubbles AI ko history me nahi bhejte
        const history = messages
            .filter((m) => !m.error)
            .slice(-6)
            .map(({ role, text }) => ({ role, text }));

        setMessages((prev) => [...prev, { role: 'user', text: message }]);
        setInput('');

        try {
            const res = await mutateAsync({ message, history });
            setMessages((prev) => [...prev, { role: 'model', text: res.data.reply }]);
        } catch (err) {
            const errorText =
                err.response?.data?.message || 'Something went wrong. Please try again.';
            setMessages((prev) => [
                ...prev,
                { role: 'model', text: errorText, error: true },
            ]);
        }
    };

    const onSubmit = (e) => {
        e.preventDefault();
        ask(input);
    };

    return (
        <div className="fixed right-4 bottom-5 z-50 sm:right-5">
            <AnimatePresence mode="wait">
                {!open ? (
                    <motion.button
                        key="help-launcher"
                        type="button"
                        initial={{ opacity: 0, scale: 0.92, y: 8 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.92, y: 8 }}
                        transition={{ duration: 0.16, ease: 'easeOut' }}
                        whileHover={{ scale: 1.03, y: -2 }}
                        whileTap={{ scale: 0.96 }}
                        onClick={() => setOpen(true)}
                        className="group relative z-10 flex cursor-pointer items-center gap-2.5 overflow-hidden rounded-full border border-amber-400/35 bg-linear-to-r from-[#0B1E3D] via-[#132E5C] to-[#0B1E3D] px-4 py-3 text-sm font-semibold text-white shadow-[0_12px_28px_-8px_rgba(11,30,61,0.45)] transition-colors hover:border-amber-400/70"
                    >
                        <span
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-y-0 -left-full z-0 w-1/2 -skew-x-12 bg-linear-to-r from-transparent via-white/20 to-transparent transition-all duration-700 ease-out group-hover:left-[140%]"
                        />

                        <motion.span
                            animate={{ rotate: [0, -10, 10, 0] }}
                            transition={{ repeat: Infinity, duration: 2.8, ease: 'easeInOut' }}
                            className="pointer-events-none relative z-10 flex h-6 w-6 items-center justify-center rounded-full bg-[#D97706] text-white shadow-xs"
                        >
                            <Sparkles size={13} />
                        </motion.span>

                        <span className="pointer-events-none relative z-10">Help &amp; FAQs</span>

                        <span className="pointer-events-none relative z-10 rounded-full bg-amber-400/15 px-1.5 py-0.5 text-[10px] font-bold tracking-wide text-amber-300">
                            AI
                        </span>
                    </motion.button>
                ) : (
                    <motion.div
                        key="help-panel"
                        initial={{ opacity: 0, scale: 0.96, y: 12 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.96, y: 12 }}
                        transition={{ duration: 0.2, ease: 'easeOut' }}
                        className="flex h-125 max-h-[78vh] w-[calc(100vw-2rem)] max-w-sm flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_24px_60px_-15px_rgba(11,30,61,0.28)]"
                    >
                        {/* Header */}
                        <div className="relative flex items-center justify-between overflow-hidden bg-linear-to-r from-[#0B1E3D] via-[#122B56] to-[#0B1E3D] px-4 py-3.5 text-white">
                            <div
                                aria-hidden="true"
                                className="pointer-events-none absolute -top-8 right-10 h-20 w-20 rounded-full bg-[#D97706]/25 blur-xl"
                            />
                            <div className="relative flex items-center gap-2.5">
                                <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-amber-400/30 bg-amber-500/15 text-amber-300">
                                    <Sparkles size={16} />
                                </div>
                                <div>
                                    <div className="flex items-center gap-1.5">
                                        <span className="text-sm font-bold tracking-tight">
                                            Help & FAQs
                                        </span>
                                        <span className="rounded-md bg-[#D97706] px-1.5 py-0.5 text-[9px] font-bold uppercase text-white">
                                            Instant
                                        </span>
                                    </div>
                                    <p className="text-[11px] text-slate-300">
                                        Bids, payments, refunds &amp; account help
                                    </p>
                                </div>
                            </div>

                            <button
                                type="button"
                                onClick={() => setOpen(false)}
                                aria-label="Close help"
                                className="relative rounded-lg p-1.5 text-slate-300 transition hover:bg-white/10 hover:text-amber-300"
                            >
                                <X size={17} />
                            </button>
                        </div>

                        {/* Chat Body */}
                        <div
                            className="flex-1 space-y-3 overflow-y-auto bg-linear-to-b from-slate-50/90 via-white to-amber-50/25 p-3.5"
                            aria-live="polite"
                        >
                            {/* Welcome Card */}
                            <div className="flex items-start gap-2">
                                <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#0B1E3D] text-amber-400">
                                    <Bot size={13} />
                                </div>
                                <div className="max-w-[84%] rounded-2xl rounded-tl-sm border border-slate-200/80 bg-white px-3.5 py-2.5 text-[13px] leading-relaxed text-slate-700 shadow-xs">
                                    {WELCOME}
                                </div>
                            </div>

                            {/* Quick FAQ Suggestions */}
                            {messages.length === 0 && (
                                <div className="space-y-1.5 pl-8">
                                    <p className="flex items-center gap-1 text-[11px] font-semibold text-slate-400">
                                        <HelpCircle size={12} className="text-[#D97706]" />
                                        Popular questions
                                    </p>
                                    <div className="flex flex-col items-start gap-1.5">
                                        {SUGGESTIONS.map((s) => (
                                            <button
                                                key={s}
                                                type="button"
                                                onClick={() => ask(s)}
                                                className="rounded-xl border border-amber-200/90 bg-white px-3 py-1.5 text-left text-xs font-medium text-[#0B1E3D] shadow-2xs transition hover:border-[#D97706] hover:bg-amber-50/70 hover:text-[#B45309]"
                                            >
                                                {s}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Conversation Messages */}
                            {messages.map((m, i) => (
                                <div
                                    key={i}
                                    className={`flex items-start gap-2 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
                                >
                                    {m.role !== 'user' && (
                                        <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#0B1E3D] text-amber-400">
                                            <Bot size={13} />
                                        </div>
                                    )}

                                    <div
                                        className={`max-w-[84%] whitespace-pre-line wrap-break-word rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed shadow-xs 
                                            ${m.role === 'user'
                                                ? 'rounded-tr-sm bg-linear-to-r from-[#D97706] to-amber-600 font-medium text-white'
                                                : m.error
                                                    ? 'rounded-tl-sm border border-red-200 bg-red-50 text-red-600'
                                                    : 'rounded-tl-sm border border-slate-200/80 bg-white text-slate-700'
                                            }`}
                                    >
                                        {m.text}
                                    </div>

                                    {m.role === 'user' && (
                                        <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-100 text-[#B45309]">
                                            <User size={13} />
                                        </div>
                                    )}
                                </div>
                            ))}

                            {/* AI Thinking Indicator */}
                            {loading && (
                                <div className="flex items-center gap-2 pl-8">
                                    <div className="flex items-center gap-2 rounded-2xl rounded-tl-sm border border-slate-200/80 bg-white px-3.5 py-2 text-xs text-slate-500 shadow-2xs">
                                        <span className="flex items-center gap-1">
                                            <motion.span
                                                animate={{ y: [0, -3, 0], opacity: [0.4, 1, 0.4] }}
                                                transition={{ repeat: Infinity, duration: 0.8, delay: 0 }}
                                                className="h-1.5 w-1.5 rounded-full bg-[#D97706]"
                                            />
                                            <motion.span
                                                animate={{ y: [0, -3, 0], opacity: [0.4, 1, 0.4] }}
                                                transition={{ repeat: Infinity, duration: 0.8, delay: 0.15 }}
                                                className="h-1.5 w-1.5 rounded-full bg-[#D97706]"
                                            />
                                            <motion.span
                                                animate={{ y: [0, -3, 0], opacity: [0.4, 1, 0.4] }}
                                                transition={{ repeat: Infinity, duration: 0.8, delay: 0.3 }}
                                                className="h-1.5 w-1.5 rounded-full bg-[#0B1E3D]"
                                            />
                                        </span>
                                        <span>AI is thinking...</span>
                                    </div>
                                </div>
                            )}

                            <div ref={bottomRef} />
                        </div>

                        {/* Input Footer */}
                        <form
                            onSubmit={onSubmit}
                            className="border-t border-slate-200/90 bg-white p-3"
                        >
                            <div className="flex items-center gap-2">
                                <input
                                    value={input}
                                    onChange={(e) => setInput(e.target.value)}
                                    maxLength={500}
                                    placeholder="Ask about bids, refunds, or account..."
                                    aria-label="Your question"
                                    className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#D97706] focus:bg-white focus:ring-2 focus:ring-amber-500/15"
                                />
                                <button
                                    type="submit"
                                    disabled={loading || !input.trim()}
                                    aria-label="Send"
                                    className="flex h-9.5 w-9.5 shrink-0 items-center justify-center rounded-xl bg-[#D97706] text-white shadow-xs transition hover:bg-amber-700 disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                    <Send size={15} />
                                </button>
                            </div>
                            <p className="mt-1.5 text-[10px] leading-normal text-slate-400">
                                Replies are in English. AI can make mistakes. Never share passwords,
                                OTPs or card details.
                            </p>
                        </form>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

export default HelpChatBot;