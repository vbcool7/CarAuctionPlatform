
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import BidDriveLogo from '../../assets/Images/BidDriveLogoImage.png';
import { Headset, ShieldCheck } from 'lucide-react';
import { motion } from 'framer-motion';

function RegistrationNavbar() {

    const [logoError, setLogoError] = useState(false);

    return (
        <header className="sticky top-0 z-30 w-full bg-[#0B1E3D]/95 backdrop-blur-md py-3.5 sm:py-4 shadow-sm overflow-hidden">
            {/* Subtle Ambient Glow */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-12 right-10 h-28 w-56 rounded-full bg-[#D97706]/15 blur-2xl"
            />

            <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">

                {/* Left: Logo Section */}
                <div className="flex items-center">
                    <Link to="/" className="flex shrink-0 cursor-pointer items-center">
                        {!logoError ? (
                            <motion.div
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                transition={{ type: "spring", stiffness: 380, damping: 22 }}
                                className="flex h-10 items-center overflow-visible sm:h-11"
                            >
                                <img
                                    src={BidDriveLogo}
                                    alt="BidDrive"
                                    className="relative z-10 h-14 w-auto max-w-none object-contain sm:h-16 lg:h-18"
                                    onError={() => setLogoError(true)}
                                />
                            </motion.div>
                        ) : (
                            <div className="flex items-center gap-2.5">
                                <div className="w-8 h-8 rounded-xl bg-linear-to-tr from-[#D97706] to-[#F59E0B] flex items-center justify-center text-white font-extrabold text-xs shadow-md shadow-[#D97706]/25">
                                    BD
                                </div>
                                <span className="text-lg font-extrabold tracking-tight text-white sm:text-xl">
                                    Bid<span className="text-[#F59E0B]">Drive</span>
                                </span>
                            </div>
                        )}
                    </Link>
                </div>

                {/* Right: Support & Security Chips */}
                <div className="flex items-center gap-2.5 sm:gap-3.5">

                    {/* Contact Support */}
                    <motion.div
                        whileHover={{ y: -1 }}
                        whileTap={{ scale: 0.98 }}
                        className="flex items-center gap-2.5 rounded-xl bg-white/6 hover:bg-white/11 px-3 py-2 transition-colors duration-200 cursor-pointer"
                    >
                        <span className="w-8 h-8 rounded-lg bg-[#D97706]/20 flex items-center justify-center text-[#F59E0B] shrink-0">
                            <Headset size={16} />
                        </span>
                        <div className="hidden md:block leading-tight">
                            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                                Need Help?
                            </p>
                            <p className="text-xs font-bold text-white">
                                Contact Support
                            </p>
                        </div>
                    </motion.div>

                    {/* Secure & Safe */}
                    <div className="flex items-center gap-2.5 rounded-xl bg-white/6 px-3 py-2">
                        <span className="w-8 h-8 rounded-lg bg-emerald-500/15 flex items-center justify-center text-emerald-400 shrink-0">
                            <ShieldCheck size={16} />
                        </span>
                        <div className="hidden md:block leading-tight">
                            <p className="text-xs font-bold text-white">
                                Secure &amp; Safe
                            </p>
                            <p className="text-[10px] text-slate-400 font-medium">
                                Your data is encrypted
                            </p>
                        </div>
                    </div>

                </div>
            </div>
        </header>
    );
}

export default RegistrationNavbar;