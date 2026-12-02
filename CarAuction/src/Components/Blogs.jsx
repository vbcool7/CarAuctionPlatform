
import React, { useEffect, useState } from 'react';
import ContactMainImg from '../assets/Images/ContactMainImg.png';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, Clock, ImageOff } from 'lucide-react';
import { motion } from 'framer-motion';

import { useGetPublicBlogs } from '../hook/useBlog';

const fmtDate = (d) =>
    d ? new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '';

function BlogCard({ blog }) {
    return (
        <motion.div
            whileHover={{ y: -4 }}
            transition={{ type: "spring", stiffness: 280, damping: 24 }}
            className="h-full"
        >
            <Link
                to={`/blog/${blog.slug}`}
                className="group flex h-full flex-col overflow-hidden rounded-2xl bg-white shadow-[0_10px_28px_-12px_rgba(11,30,61,0.1)] hover:shadow-[0_18px_38px_-12px_rgba(11,30,61,0.18)] transition-shadow duration-300"
            >
                <div className="relative aspect-video overflow-hidden bg-slate-100">
                    {blog.coverImage ? (
                        <img
                            src={blog.coverImage}
                            alt={blog.title}
                            loading="lazy"
                            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                        />
                    ) : (
                        <div className="flex h-full w-full items-center justify-center bg-slate-50">
                            <ImageOff className="text-slate-300" size={28} />
                        </div>
                    )}

                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-linear-to-b from-[#0B1E3D]/25 to-transparent"
                    />

                    {blog.category && (
                        <span className="absolute left-3 top-3 rounded-full bg-white/95 backdrop-blur-xs px-3 py-1 text-[11px] font-bold tracking-wide text-[#D97706] shadow-2xs">
                            {blog.category}
                        </span>
                    )}
                </div>

                <div className="flex flex-1 flex-col p-4 sm:p-5">
                    <h3 className="line-clamp-2 text-sm sm:text-base font-bold leading-snug text-[#0B1E3D] transition-colors duration-200 group-hover:text-[#D97706]">
                        {blog.title}
                    </h3>

                    {blog.excerpt && (
                        <p className="mt-2 line-clamp-3 text-xs sm:text-sm leading-relaxed text-slate-500">
                            {blog.excerpt}
                        </p>
                    )}

                    <div className="mt-auto flex items-center justify-between gap-3 pt-4 text-[11px] sm:text-xs text-slate-400">
                        <span className="truncate font-medium text-slate-500">
                            {blog.author} · {fmtDate(blog.publishedAt)}
                        </span>
                        <span className="flex shrink-0 items-center gap-1 font-medium text-slate-500">
                            <Clock size={13} className="text-[#D97706]" />
                            <span>{blog.readingTime} min read</span>
                        </span>
                    </div>
                </div>
            </Link>
        </motion.div>
    );
}

function CardSkeleton() {
    return (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <div className="aspect-video animate-pulse bg-slate-100" />
            <div className="space-y-3 p-5">
                <div className="h-5 w-4/5 animate-pulse rounded bg-slate-100" />
                <div className="h-3 w-full animate-pulse rounded bg-slate-100" />
                <div className="h-3 w-2/3 animate-pulse rounded bg-slate-100" />
            </div>
        </div>
    );
}

function Blogs() {

    const [params, setParams] = useSearchParams();
    const page = Math.max(parseInt(params.get('page')) || 1, 1);
    const category = params.get('category') || '';

    const [search, setSearch] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');

    const { data, isLoading, isError, isPlaceholderData } = useGetPublicBlogs({
        page,
        limit: 9,
        category,
        search: debouncedSearch,
    });

    const blogs = data?.blogs ?? [];
    const categories = data?.categories ?? [];
    const totalPages = data?.pagination?.totalPages || 1;

    useEffect(() => {
        const timer = setTimeout(() => setDebouncedSearch(search.trim()), 400);
        return () => clearTimeout(timer);
    }, [search]);

    useEffect(() => {
        if (page !== 1) {
            setParams((prev) => {
                const next = new URLSearchParams(prev);
                next.delete('page');
                return next;
            }, { replace: true });
        }
    }, [debouncedSearch]);

    const setCategory = (value) => {
        setParams((prev) => {
            const next = new URLSearchParams(prev);
            if (value) next.set('category', value); else next.delete('category');
            next.delete('page');
            return next;
        });
    };

    const goToPage = (n) => {
        setParams((prev) => {
            const next = new URLSearchParams(prev);
            if (n > 1) next.set('page', String(n)); else next.delete('page');
            return next;
        });
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const pillCls = (active) =>
        `whitespace-nowrap rounded-full border px-4 py-2 text-sm font-medium transition-colors ${active
            ? 'border-[#D97706] bg-[#D97706] text-white'
            : 'border-slate-200 bg-white text-slate-600 hover:border-[#D97706] hover:text-[#D97706]'}`;

    return (
        <div className="bg-slate-50">

            {/* hero */}
            <section className="relative w-full overflow-hidden bg-linear-to-br from-slate-50 via-white to-amber-50/75 xl:bg-white py-12 sm:py-16 lg:py-20">
                <div
                    aria-hidden="true"
                    className="xl:hidden pointer-events-none absolute -top-20 -right-16 w-72 h-72 rounded-full bg-amber-200/30 blur-3xl"
                />
                <div
                    aria-hidden="true"
                    className="xl:hidden pointer-events-none absolute -bottom-24 -left-16 w-72 h-72 rounded-full bg-slate-200/55 blur-3xl"
                />

                <div className="hidden lg:block absolute inset-0">
                    <motion.img
                        initial={{ scale: 1.05, opacity: 0.9 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ duration: 0.85, ease: "easeOut" }}
                        src={ContactMainImg}
                        alt="Our Blog Banner"
                        className="h-full w-full object-cover object-center"
                    />
                    <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-linear-to-r from-white via-white/30 to-white/25"
                    />
                </div>

                {/* Content Container */}
                <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-5 lg:px-6">
                    <motion.div
                        initial="hidden"
                        animate="visible"
                        variants={{
                            hidden: { opacity: 0 },
                            visible: {
                                opacity: 1,
                                transition: { staggerChildren: 0.1, delayChildren: 0.06 },
                            },
                        }}
                        className="max-w-lg text-left"
                    >
                        <motion.div
                            variants={{
                                hidden: { opacity: 0, y: 12 },
                                visible: { opacity: 1, y: 0, transition: { duration: 0.45 } },
                            }}
                            className="mb-3.5"
                        >
                            <span className="inline-flex items-center gap-2 rounded-full bg-amber-50/95 px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[#B45309] shadow-2xs backdrop-blur-xs">
                                <span className="h-1.5 w-1.5 rounded-full bg-[#D97706]" />
                                Insights &amp; Updates
                            </span>
                        </motion.div>

                        {/* Two-Tone Heading */}
                        <motion.h1
                            variants={{
                                hidden: { opacity: 0, y: 16 },
                                visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
                            }}
                            className="text-3xl sm:text-4xl lg:text-[44px] font-extrabold tracking-tight leading-[1.12] text-[#0B1E3D]"
                        >
                            Our <span className="text-[#D97706]">Blog</span>
                        </motion.h1>

                        {/* Left-Bordered Subcopy */}
                        <motion.div
                            variants={{
                                hidden: { opacity: 0, y: 16 },
                                visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
                            }}
                            className="mt-4 border-l-[3px] border-[#D97706] pl-4 max-w-xl"
                        >
                            <p className="text-xs sm:text-sm md:text-[15px] leading-relaxed text-slate-600 font-medium">
                                Tips, guides and news about buying and selling cars at auction in the <strong className="font-bold text-[#0B1E3D]">UAE</strong>.
                            </p>
                        </motion.div>
                    </motion.div>
                </div>
            </section>

            {/* blog list */}
            <section className="w-full bg-slate-50/60 py-10 sm:py-14 lg:py-16">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">

                    {/* Search + Categories */}
                    <motion.div
                        initial={{ opacity: 0, y: 14 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.2 }}
                        transition={{ duration: 0.4, ease: "easeOut" }}
                        className="mb-7 sm:mb-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between"
                    >
                        <div className="no-scrollbar -mx-4 flex items-center gap-2 overflow-x-auto px-4 pb-1 lg:mx-0 lg:px-0 lg:flex-1 lg:min-w-0">
                            <button
                                type="button"
                                onClick={() => setCategory("")}
                                className={`shrink-0 px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all duration-200 cursor-pointer ${!category
                                    ? "bg-[#0B1E3D] text-white shadow-md shadow-[#0B1E3D]/15"
                                    : "bg-white text-slate-600 hover:bg-amber-50/60 hover:text-[#0B1E3D] shadow-2xs"
                                    } ${pillCls(!category)}`}
                            >
                                All
                            </button>
                            {categories.map((c) => {
                                const active = category === c.value;
                                return (
                                    <button
                                        type="button"
                                        key={c.value}
                                        onClick={() => setCategory(c.value)}
                                        className={`shrink-0 px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all duration-200 cursor-pointer ${active
                                            ? "bg-[#0B1E3D] text-white shadow-md shadow-[#0B1E3D]/15"
                                            : "bg-white text-slate-600 hover:bg-amber-50/60 hover:text-[#0B1E3D] shadow-2xs"
                                            } ${pillCls(active)}`}
                                    >
                                        {c.label}
                                    </button>
                                );
                            })}
                        </div>

                        <div className="relative w-full lg:w-72 shrink-0">
                            <Search
                                size={16}
                                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                            />
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search blogs..."
                                className="w-full rounded-full bg-white py-2.5 pl-10 pr-4 text-xs sm:text-sm text-slate-700 shadow-[0_8px_24px_-10px_rgba(11,30,61,0.1)] outline-none transition-all duration-200 focus:ring-4 focus:ring-amber-500/15"
                            />
                        </div>
                    </motion.div>

                    {/* Grid */}
                    {isLoading ? (
                        <div className="grid gap-5 sm:gap-6 sm:grid-cols-2 lg:grid-cols-3">
                            {Array.from({ length: 6 }).map((_, i) => (
                                <CardSkeleton key={i} />
                            ))}
                        </div>
                    ) : isError ? (
                        <motion.div
                            initial={{ opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="py-14 sm:py-16 px-5 text-center bg-white rounded-2xl sm:rounded-3xl shadow-[0_10px_28px_-12px_rgba(11,30,61,0.1)]"
                        >
                            <p className="text-sm sm:text-base font-bold text-[#0B1E3D]">
                                Could not load blogs
                            </p>
                            <p className="mt-1 text-xs sm:text-sm text-slate-500">
                                Please try again later.
                            </p>
                        </motion.div>
                    ) : blogs.length === 0 ? (
                        <motion.div
                            initial={{ opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="py-14 sm:py-16 px-5 text-center bg-white rounded-2xl sm:rounded-3xl shadow-[0_10px_28px_-12px_rgba(11,30,61,0.1)]"
                        >
                            <p className="text-sm sm:text-base font-bold text-[#0B1E3D]">
                                No blogs found
                            </p>
                            <p className="mt-1 text-xs sm:text-sm text-slate-500">
                                {debouncedSearch || category
                                    ? "Try a different search or category."
                                    : "Check back soon for new posts."}
                            </p>
                        </motion.div>
                    ) : (
                        <motion.div
                            key={`${category}-${debouncedSearch}-${page}`}
                            initial="hidden"
                            animate="visible"
                            variants={{
                                hidden: { opacity: 0 },
                                visible: {
                                    opacity: 1,
                                    transition: { staggerChildren: 0.06 },
                                },
                            }}
                            className={`grid gap-5 sm:gap-6 sm:grid-cols-2 lg:grid-cols-3 transition-opacity duration-200 ${isPlaceholderData ? "opacity-55" : ""
                                }`}
                        >
                            {blogs.map((b) => (
                                <motion.div
                                    key={b.blogId}
                                    variants={{
                                        hidden: { opacity: 0, y: 16 },
                                        visible: {
                                            opacity: 1,
                                            y: 0,
                                            transition: { type: "spring", stiffness: 270, damping: 23 },
                                        },
                                    }}
                                    whileHover={{ y: -4 }}
                                    className="h-full"
                                >
                                    <BlogCard blog={b} />
                                </motion.div>
                            ))}
                        </motion.div>
                    )}

                    {/* Pagination */}
                    {totalPages > 1 && (
                        <motion.div
                            initial={{ opacity: 0, y: 12 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, amount: 0.3 }}
                            transition={{ duration: 0.35 }}
                            className="mt-10 flex flex-wrap items-center justify-center gap-3"
                        >
                            <motion.button
                                type="button"
                                disabled={page === 1}
                                whileHover={page === 1 ? undefined : { scale: 1.02 }}
                                whileTap={page === 1 ? undefined : { scale: 0.97 }}
                                onClick={() => goToPage(page - 1)}
                                className="rounded-xl bg-white hover:bg-[#0B1E3D] px-4 py-2 text-xs sm:text-sm font-semibold text-[#0B1E3D] hover:text-white shadow-[0_6px_18px_-8px_rgba(11,30,61,0.14)] transition-all duration-200 cursor-pointer disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-white disabled:hover:text-[#0B1E3D]"
                            >
                                Previous
                            </motion.button>

                            <span className="px-2 text-xs sm:text-sm text-slate-500">
                                Page <span className="font-bold text-[#0B1E3D]">{page}</span> of{" "}
                                <span className="font-bold text-[#D97706]">{totalPages}</span>
                            </span>

                            <motion.button
                                type="button"
                                disabled={page >= totalPages}
                                whileHover={page >= totalPages ? undefined : { scale: 1.02 }}
                                whileTap={page >= totalPages ? undefined : { scale: 0.97 }}
                                onClick={() => goToPage(page + 1)}
                                className="rounded-xl bg-white hover:bg-[#0B1E3D] px-4 py-2 text-xs sm:text-sm font-semibold text-[#0B1E3D] hover:text-white shadow-[0_6px_18px_-8px_rgba(11,30,61,0.14)] transition-all duration-200 cursor-pointer disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-white disabled:hover:text-[#0B1E3D]"
                            >
                                Next
                            </motion.button>
                        </motion.div>
                    )}
                </div>
            </section>
        </div>
    );
}

export default Blogs;