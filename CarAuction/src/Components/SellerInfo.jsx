import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { BadgeCheck, Star, MapPin, Calendar, ArrowUpRight } from 'lucide-react';
import { formatLabel } from '../utils/formatters';

const pretty = (s) =>
    String(s || '')
        .replace(/[_-]+/g, ' ')
        .replace(/\b\w/g, (c) => c.toUpperCase());

function SellerInfo({ vehicle }) {
    const navigate = useNavigate();
    const seller = vehicle?.sellerInfo;

    if (!seller) return null;

    const memberSince = seller.memberSince
        ? new Date(seller.memberSince).toLocaleDateString('en-GB', {
            month: 'short',
            year: 'numeric',
        })
        : '—';

    const location =
        [pretty(seller.city), pretty(seller.emirate)].filter(Boolean).join(', ') ||
        '—';
    const count = seller.ratingCount || 0;

    return (
        <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ type: 'spring', stiffness: 290, damping: 25 }}
            className="flex h-full w-full min-w-0 flex-col justify-between rounded-2xl border border-slate-200/75 bg-white p-4 shadow-2xs transition-shadow duration-200 hover:shadow-md sm:p-6"
        >
            {/* Top & Middle Content */}
            <div className="min-w-0">
                {/* Header */}
                <div className="mb-4 flex items-center justify-between gap-2 border-b border-slate-100 pb-3 sm:mb-5">
                    <div className="flex min-w-0 items-center gap-2.5">
                        <span className="h-4 w-1 shrink-0 rounded-full bg-[#D97706]" />
                        <h2 className="truncate text-base font-extrabold tracking-tight text-[#0B1E3D] sm:text-lg">
                            Seller Information
                        </h2>
                    </div>

                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-emerald-200/80 bg-emerald-50/75 px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-emerald-700 uppercase">
                        <BadgeCheck size={12} className="shrink-0" />
                        <span>Verified</span>
                    </span>
                </div>

                {/* Seller Identity Tile (Unchanged) */}
                <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 'some' }}
                    transition={{ type: 'spring', stiffness: 320, damping: 25, delay: 0.05 }}
                    className="flex min-w-0 items-center gap-3.5 rounded-2xl border border-slate-200/70 bg-slate-50/60 p-3 sm:p-3.5"
                >
                    {seller.profileImage ? (
                        <img
                            src={seller.profileImage}
                            alt={seller.name || 'Seller'}
                            className="h-14 w-14 shrink-0 rounded-full border border-slate-200/80 object-cover shadow-2xs sm:h-15 sm:w-15"
                        />
                    ) : (
                        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-amber-200/80 bg-amber-50/80 text-lg font-extrabold text-[#D97706] shadow-2xs sm:h-15 sm:w-15 sm:text-xl">
                            {seller.name?.charAt(0)?.toUpperCase() || 'S'}
                        </div>
                    )}

                    <div className="flex min-w-0 flex-1 flex-col gap-1">
                        <h3 className="truncate text-sm font-extrabold tracking-tight text-[#0B1E3D] sm:text-base">
                            {seller.name || 'Seller'}
                        </h3>

                        {/* Rating Row */}
                        <div className="flex min-w-0 items-center gap-1.5">
                            <span className="inline-flex shrink-0 items-center gap-1 rounded-md border border-amber-200/75 bg-amber-50/70 px-1.5 py-0.5 text-xs font-bold text-[#B45309]">
                                <Star size={12} className="fill-[#D97706] text-[#D97706]" />
                                {count > 0 ? Number(seller.ratingAverage).toFixed(1) : 'New'}
                            </span>
                            <span className="truncate text-xs font-medium text-slate-400">
                                {count > 0
                                    ? `(${count} ${count === 1 ? 'Review' : 'Reviews'})`
                                    : 'No reviews yet'}
                            </span>
                        </div>
                    </div>
                </motion.div>

                {/* Location & Member Since Row */}
                <div className="mt-3.5 grid grid-cols-1 gap-2.5 sm:mt-4 sm:grid-cols-2 sm:gap-3">
                    <motion.div
                        whileHover={{ y: -1 }}
                        transition={{ type: 'spring', stiffness: 380, damping: 22 }}
                        className="flex min-w-0 items-center justify-between gap-3 rounded-xl border border-slate-200/70 bg-white px-3.5 py-2.5 shadow-2xs"
                    >
                        <span className="inline-flex shrink-0 items-center gap-1.5 text-xs font-medium text-slate-500">
                            <MapPin size={13} className="text-[#D97706]" />
                            <span>Location</span>
                        </span>
                        <span className="min-w-0 truncate text-right text-xs font-bold text-[#0B1E3D] sm:text-sm">
                            {location}
                        </span>
                    </motion.div>

                    <motion.div
                        whileHover={{ y: -1 }}
                        transition={{ type: 'spring', stiffness: 380, damping: 22 }}
                        className="flex min-w-0 items-center justify-between gap-3 rounded-xl border border-slate-200/70 bg-white px-3.5 py-2.5 shadow-2xs"
                    >
                        <span className="inline-flex shrink-0 items-center gap-1.5 text-xs font-medium text-slate-500">
                            <Calendar size={13} className="text-[#D97706]" />
                            <span>Member Since</span>
                        </span>
                        <span className="min-w-0 truncate text-right text-xs font-bold text-[#0B1E3D] sm:text-sm">
                            {memberSince}
                        </span>
                    </motion.div>
                </div>

                {/* 3-Column Strip with Real API Fields (sellerId, businessType, businessYear) */}
                <div className="mt-2.5 grid grid-cols-3 gap-2 sm:mt-3 sm:gap-3">
                    <div className="min-w-0 rounded-xl border border-slate-200/70 bg-slate-50/60 px-3 py-2 text-center">
                        <span className="block text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                            Seller ID
                        </span>
                        <span className="mt-0.5 block truncate text-xs font-extrabold text-[#0B1E3D] tabular-nums sm:text-sm">
                            {seller.sellerId || '—'}
                        </span>
                    </div>

                    <div className="min-w-0 rounded-xl border border-slate-200/70 bg-slate-50/60 px-3 py-2 text-center">
                        <span className="block text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                            Est. Year
                        </span>
                        <span className="mt-0.5 block truncate text-xs font-extrabold text-[#0B1E3D] tabular-nums sm:text-sm">
                            {formatLabel(seller.businessYear) || '—'}
                        </span>
                    </div>

                    <div className="min-w-0 rounded-xl border border-slate-200/70 bg-slate-50/60 px-3 py-2 text-center">
                        <span className="block text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                            Seller Type
                        </span>
                        <span className="mt-0.5 block truncate text-xs font-extrabold text-[#D97706] sm:text-sm">
                            {pretty(seller.businessType) || 'Dealer'}
                        </span>
                    </div>
                </div>
            </div>

            {/* Bottom Action Button */}
            {seller._id && (
                <div className="mt-5 flex justify-stretch border-t border-slate-100 pt-4 sm:mt-6 sm:justify-end">
                    <motion.button
                        type="button"
                        whileHover={{ y: -1.5 }}
                        whileTap={{ scale: 0.98 }}
                        transition={{ type: 'spring', stiffness: 420, damping: 22 }}
                        onClick={() => navigate(`/seller/${seller._id}`)}
                        className="group flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#0B1E3D] px-5 py-3 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[#142F5C] sm:w-auto sm:min-w-[210px] sm:text-sm"
                    >
                        <span>View Seller Profile</span>
                        <ArrowUpRight
                            size={15}
                            className="text-[#D97706] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        />
                    </motion.button>
                </div>
            )}
        </motion.div>
    );
}

export default SellerInfo;