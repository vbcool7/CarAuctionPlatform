
import React from "react";
import { motion } from "framer-motion";
import { Gavel, LoaderCircle } from "lucide-react";

function Loader() {
    return (
        <div className="fixed inset-0 z-50 bg-slate-50 flex items-center justify-center p-4 overflow-hidden">
            {/* Solid Top & Bottom Wash Layers */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-linear-to-br from-white via-slate-50 to-amber-50/80"
            />
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 -right-20 h-72 w-72 rounded-full bg-amber-200/35 blur-3xl"
            />
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-24 -left-20 h-72 w-72 rounded-full bg-[#0B1E3D]/10 blur-3xl"
            />

            <motion.div
                initial={{ opacity: 0, scale: 0.94, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ type: "spring", stiffness: 260, damping: 22 }}
                className="relative z-10 flex flex-col items-center text-center"
            >
                {/* Logo Badge + Soft Pulsing Aura */}
                <div className="relative mb-5 flex items-center justify-center">
                    <motion.div
                        aria-hidden="true"
                        animate={{ scale: [1, 1.24, 1], opacity: [0.4, 0, 0.4] }}
                        transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
                        className="absolute inset-0 rounded-2xl bg-[#D97706]/30 blur-md"
                    />

                    <motion.div
                        animate={{ y: [0, -3, 0] }}
                        transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
                        className="relative w-16 h-16 rounded-2xl bg-[#0B1E3D] flex items-center justify-center shadow-[0_14px_30px_-8px_rgba(11,30,61,0.35)]"
                    >
                        <motion.div
                            animate={{ rotate: [-12, 8, -12] }}
                            transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
                        >
                            <Gavel
                                size={28}
                                strokeWidth={2}
                                className="text-[#D97706]"
                            />
                        </motion.div>
                    </motion.div>
                </div>

                {/* Brand */}
                <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#0B1E3D]">
                    Bid<span className="text-[#D97706]">Drive</span>
                </h1>

                {/* Loading Status Pill */}
                <div className="mt-3 inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 shadow-2xs">
                    <LoaderCircle
                        size={14}
                        strokeWidth={2.5}
                        className="text-[#D97706] animate-spin shrink-0"
                    />
                    <p className="text-xs font-semibold text-slate-600 tracking-wide">
                        Loading auction details
                    </p>
                </div>

                {/* Smooth Progress Track */}
                <div className="w-36 h-1.5 bg-slate-200 rounded-full mt-5 overflow-hidden">
                    <motion.div
                        initial={{ x: "-100%" }}
                        animate={{ x: "200%" }}
                        transition={{ duration: 1.25, repeat: Infinity, ease: "easeInOut" }}
                        className="h-full w-1/2 rounded-full bg-linear-to-r from-[#0B1E3D] via-[#D97706] to-[#F59E0B]"
                    />
                </div>
            </motion.div>
        </div>
    );
}

export default Loader;