
import React, { useEffect, useState } from 'react';
import Loader from './Loader';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Clock, CalendarDays, User, Link2, Check } from 'lucide-react';
import { motion } from 'framer-motion';

import { useGetPublicBlogBySlug } from '../hook/useBlog';

const fmtDate = (d) =>
    d ? new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : '';

function BlogDetail() {

    const { slug } = useParams();
    const { data, isLoading, isError, error } = useGetPublicBlogBySlug(slug);
    const [copied, setCopied] = useState(false);

    const blog = data?.blog;
    const related = data?.related ?? [];

    // title of browser tab
    useEffect(() => {
        if (!blog?.title) return;
        const prev = document.title;
        document.title = blog.title;
        return () => { document.title = prev; };
    }, [blog?.title]);

    const copyLink = async () => {
        try {
            await navigator.clipboard.writeText(window.location.href);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch (err) {
            // clipboard block ho to chup raho
        }
    };

    if (isLoading) {
        return <Loader />
    }

    if (isError || !blog) {
        const notFound = error?.response?.status === 404;
        return (
            <div className="mx-auto max-w-xl px-4 py-24 text-center">
                <h1 className="text-2xl font-bold text-[#0B1E3D]">
                    {notFound ? 'Blog not found' : 'Something went wrong'}
                </h1>
                <p className="mt-2 text-sm text-slate-500">
                    {notFound
                        ? 'This post may have been removed or is not published yet.'
                        : 'Could not load this blog. Please try again later.'}
                </p>
                <Link
                    to="/blog"
                    className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#D97706] px-5 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-amber-700"
                >
                    <ArrowLeft size={16} /> Back to Blog
                </Link>
            </div>
        );
    }

    return (
        <article className="w-full bg-white">
            <div className="mx-auto max-w-4xl px-4 sm:px-6 pb-12 pt-8 sm:pt-10 lg:pb-16">

                {/* Top Navigation & Category Pill */}
                <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35, ease: "easeOut" }}
                    className="flex items-center justify-between gap-3"
                >
                    <Link
                        to="/blog"
                        className="inline-flex items-center gap-2 rounded-xl bg-slate-100/90 px-3.5 py-2 text-xs font-semibold text-[#0B1E3D] shadow-2xs transition-colors duration-200 hover:bg-[#D97706] hover:text-white"
                    >
                        <ArrowLeft size={14} />
                        <span>All Blogs</span>
                    </Link>

                    {blog.category && (
                        <Link
                            to={`/blog?category=${blog.categorySlug}`}
                            className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3.5 py-1.5 text-[11px] sm:text-xs font-bold text-[#B45309] shadow-2xs transition-colors duration-200 hover:bg-amber-100/80"
                        >
                            <span className="h-1.5 w-1.5 rounded-full bg-[#D97706]" />
                            <span>{blog.category}</span>
                        </Link>
                    )}
                </motion.div>

                {/* Header */}
                <motion.header
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.45, delay: 0.06, ease: "easeOut" }}
                    className="mt-6"
                >
                    <h1 className="text-2xl sm:text-3xl lg:text-[42px] font-extrabold tracking-tight text-[#0B1E3D] leading-[1.15]">
                        {blog.title}
                    </h1>

                    {/* Author & Meta Info Bar */}
                    <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-slate-50/80 px-4 py-3.5 text-xs text-slate-500">
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                            <span className="flex items-center gap-1.5 font-semibold text-[#0B1E3D]">
                                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-[#0B1E3D] shadow-2xs">
                                    <User size={13} className="text-[#D97706]" />
                                </span>
                                <span>{blog.author}</span>
                            </span>
                            <span className="flex items-center gap-1.5 text-slate-500">
                                <CalendarDays size={14} className="text-[#D97706]" />
                                <span>{fmtDate(blog.publishedAt)}</span>
                            </span>
                            <span className="flex items-center gap-1.5 text-slate-500">
                                <Clock size={14} className="text-[#D97706]" />
                                <span>{blog.readingTime} min read</span>
                            </span>
                        </div>

                        <motion.button
                            type="button"
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.97 }}
                            onClick={copyLink}
                            className="flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-[#0B1E3D] shadow-2xs transition-colors duration-200 hover:bg-amber-50 hover:text-[#D97706] cursor-pointer"
                        >
                            {copied ? (
                                <>
                                    <Check size={13} className="text-emerald-600" />
                                    <span>Copied link</span>
                                </>
                            ) : (
                                <>
                                    <Link2 size={13} className="text-[#D97706]" />
                                    <span>Copy link</span>
                                </>
                            )}
                        </motion.button>
                    </div>
                </motion.header>

                {/* Cover Image */}
                {blog.coverImage && (
                    <motion.div
                        initial={{ opacity: 0, y: 18 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.55, delay: 0.12, ease: "easeOut" }}
                        className="mt-7 sm:mt-8 overflow-hidden rounded-2xl bg-slate-100 shadow-[0_14px_34px_-12px_rgba(11,30,61,0.14)]"
                    >
                        <img
                            src={blog.coverImage}
                            alt={blog.title}
                            className="aspect-video w-full object-cover"
                        />
                    </motion.div>
                )}

                {/* Content: server par sanitize hua HTML */}
                <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.18, ease: "easeOut" }}
                    className="ck-content mt-8 sm:mt-10 text-xs sm:text-sm md:text-[15px] leading-relaxed text-slate-600 wrap-break-word space-y-4"
                    dangerouslySetInnerHTML={{ __html: blog.content }}
                />

                {/* Tags */}
                {blog.tags?.length > 0 && (
                    <div className="mt-10 sm:mt-12 flex flex-wrap items-center gap-2 pt-4">
                        <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mr-1">
                            Tags:
                        </span>
                        {blog.tags.map((t) => (
                            <span
                                key={t}
                                className="rounded-full bg-slate-100/90 px-3 py-1 text-xs font-medium text-slate-600 transition-colors duration-200 hover:bg-amber-50 hover:text-[#D97706]"
                            >
                                #{t}
                            </span>
                        ))}
                    </div>
                )}
            </div>

            {/* Related Articles */}
            {related.length > 0 && (
                <section className="w-full bg-slate-50/80 px-4 py-12 sm:px-6 sm:py-16">
                    <div className="max-w-6xl mx-auto">
                        {/* Section Header */}
                        <motion.div
                            initial={{ opacity: 0, y: 14 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, amount: 0.25 }}
                            transition={{ duration: 0.4, ease: "easeOut" }}
                            className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-2"
                        >
                            <div>
                                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#B45309] bg-amber-50 px-3 py-1 rounded-full shadow-2xs">
                                    <span className="h-1.5 w-1.5 rounded-full bg-[#D97706]" />
                                    Related Articles
                                </span>
                                <h2 className="text-xl sm:text-2xl lg:text-3xl font-extrabold tracking-tight text-[#0B1E3D] mt-2">
                                    More in <span className="text-[#D97706]">{blog.category}</span>
                                </h2>
                            </div>
                            <Link
                                to={`/blog?category=${blog.categorySlug}`}
                                className="text-xs sm:text-sm font-bold text-[#0B1E3D] hover:text-[#D97706] transition-colors self-start sm:self-auto"
                            >
                                View all in {blog.category} &rarr;
                            </Link>
                        </motion.div>

                        {/* Cards Grid */}
                        <motion.div
                            initial="hidden"
                            whileInView="visible"
                            viewport={{ once: true, amount: 0.15 }}
                            variants={{
                                hidden: { opacity: 0 },
                                visible: {
                                    opacity: 1,
                                    transition: { staggerChildren: 0.08, delayChildren: 0.05 },
                                },
                            }}
                            className="mt-7 sm:mt-8 grid gap-5 sm:gap-6 sm:grid-cols-2 lg:grid-cols-3"
                        >
                            {related.map((r) => (
                                <motion.div
                                    key={r.blogId}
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
                                    <Link
                                        to={`/blog/${r.slug}`}
                                        className="group flex h-full flex-col overflow-hidden rounded-2xl bg-white shadow-[0_10px_28px_-12px_rgba(11,30,61,0.1)] hover:shadow-[0_18px_38px_-12px_rgba(11,30,61,0.18)] transition-shadow duration-300"
                                    >
                                        <div className="aspect-video overflow-hidden bg-slate-100 relative">
                                            {r.coverImage && (
                                                <img
                                                    src={typeof r.coverImage === "string" ? r.coverImage : r.coverImage.url}
                                                    alt={r.title}
                                                    loading="lazy"
                                                    className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                                                />
                                            )}
                                        </div>
                                        <div className="flex flex-1 flex-col p-4 sm:p-5">
                                            <h3 className="line-clamp-2 text-sm sm:text-base font-bold leading-snug text-[#0B1E3D] transition-colors duration-200 group-hover:text-[#D97706]">
                                                {r.title}
                                            </h3>
                                            <p className="mt-auto pt-4 text-[11px] sm:text-xs font-medium text-slate-400 flex items-center gap-1.5">
                                                <span>{fmtDate(r.publishedAt)}</span>
                                                <span>·</span>
                                                <span>{r.readingTime} min read</span>
                                            </p>
                                        </div>
                                    </Link>
                                </motion.div>
                            ))}
                        </motion.div>
                    </div>
                </section>
            )}
        </article>
    );
}

export default BlogDetail;