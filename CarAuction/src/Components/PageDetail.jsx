
import React, { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CalendarDays } from 'lucide-react';
import Loader from './Loader';
import { motion } from 'framer-motion';

import { useGetPublicPage } from '../hook/usePage';

const fmtDate = (d) =>
    d ? new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Dubai' }) : '';

function PageDetail() {

    const { slug } = useParams();
    const { data: page, isLoading, isError, error } = useGetPublicPage(slug);

    // title of browser tab
    useEffect(() => {
        if (!page?.title) return;
        const prev = document.title;
        document.title = page.title;
        return () => { document.title = prev; };
    }, [page?.title]);

    if (isLoading) return <Loader />;

    if (isError || !page) {
        const notFound = error?.response?.status === 404;
        return (
            <div className="mx-auto max-w-xl px-4 py-24 text-center">
                <h1 className="text-2xl font-bold text-[#0B1E3D]">
                    {notFound ? 'Page not found' : 'Something went wrong'}
                </h1>
                <p className="mt-2 text-sm text-slate-500">
                    {notFound
                        ? 'This page may have been removed or is not available yet.'
                        : 'Could not load this page. Please try again later.'}
                </p>
                <Link
                    to="/"
                    className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#D97706] px-5 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-amber-700"
                >
                    <ArrowLeft size={16} /> Back to Home
                </Link>
            </div>
        );
    }

    return (
        <article className="min-h-screen w-full bg-slate-50/80 pb-16 sm:pb-20">

            {/* Hero Banner */}
            <header className="relative overflow-hidden bg-linear-to-br from-slate-100 via-slate-50 to-amber-50/75 pt-10 pb-24 sm:pt-14 sm:pb-28">
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-20 -right-16 h-72 w-72 rounded-full bg-amber-200/30 blur-3xl"
                />
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-slate-200/60 blur-3xl"
                />

                <motion.div
                    initial="hidden"
                    animate="visible"
                    variants={{
                        hidden: { opacity: 0 },
                        visible: {
                            opacity: 1,
                            transition: { staggerChildren: 0.09, delayChildren: 0.05 },
                        },
                    }}
                    className="relative z-10 mx-auto max-w-4xl px-4 sm:px-6 lg:px-8"
                >
                    <motion.div
                        variants={{
                            hidden: { opacity: 0, y: 12 },
                            visible: { opacity: 1, y: 0, transition: { duration: 0.4 } },
                        }}
                    >
                        <span className="inline-flex items-center gap-2 rounded-full bg-amber-50/95 px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[#B45309] shadow-2xs backdrop-blur-xs">
                            <span className="h-1.5 w-1.5 rounded-full bg-[#D97706]" />
                            <span>BidDrive Official</span>
                        </span>
                    </motion.div>

                    <motion.h1
                        variants={{
                            hidden: { opacity: 0, y: 16 },
                            visible: { opacity: 1, y: 0, transition: { duration: 0.45 } },
                        }}
                        className="mt-4 text-2xl sm:text-3xl lg:text-[42px] font-extrabold tracking-tight text-[#0B1E3D] leading-[1.15]"
                    >
                        {page.title}
                    </motion.h1>

                    <motion.div
                        variants={{
                            hidden: { opacity: 0, y: 14 },
                            visible: { opacity: 1, y: 0, transition: { duration: 0.45 } },
                        }}
                        className="mt-4 inline-flex items-center gap-2 rounded-xl bg-white/85 px-3.5 py-1.5 text-xs text-slate-600 shadow-2xs backdrop-blur-xs"
                    >
                        <CalendarDays size={14} className="text-[#D97706] shrink-0" />
                        <span>Last updated: <strong className="font-semibold text-[#0B1E3D]">{fmtDate(page.lastUpdatedAt)}</strong></span>
                    </motion.div>
                </motion.div>
            </header>

            {/* Overlapping Content Card */}
            <div className="relative z-10 mx-auto -mt-14 max-w-4xl px-4 sm:px-6 lg:px-8">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ type: "spring", stiffness: 260, damping: 24, delay: 0.14 }}
                    className="rounded-2xl sm:rounded-3xl bg-white p-5 sm:p-8 lg:p-10 shadow-[0_14px_36px_-12px_rgba(11,30,61,0.12)]"
                >
                    <div
                        className="ck-content text-xs sm:text-sm md:text-[15px] leading-relaxed text-slate-600 wrap-break-word space-y-4
                [&>h2]:mt-8 [&>h2]:mb-3 [&>h2]:border-l-[3px] [&>h2]:border-[#D97706] [&>h2]:pl-3.5 [&>h2]:text-lg [&>h2]:sm:text-xl [&>h2]:font-bold [&>h2]:text-[#0B1E3D] [&>h2:first-child]:mt-0
                [&>h3]:mt-6 [&>h3]:mb-2 [&>h3]:text-sm [&>h3]:sm:text-base [&>h3]:font-bold [&>h3]:text-[#0B1E3D]
                [&>p]:leading-relaxed
                [&>ul]:my-4 [&>ul]:list-disc [&>ul]:pl-5 [&>ul]:space-y-2 [&>ul>li::marker]:text-[#D97706]
                [&>ol]:my-4 [&>ol]:list-decimal [&>ol]:pl-5 [&>ol]:space-y-2 [&>ol>li::marker]:font-semibold [&>ol>li::marker]:text-[#0B1E3D]
                [&_strong]:font-semibold [&_strong]:text-[#0B1E3D]
                [&_a]:font-semibold [&_a]:text-[#D97706] [&_a]:underline [&_a]:underline-offset-2 hover:[&_a]:text-[#B45309]"
                        dangerouslySetInnerHTML={{ __html: page.content }}
                    />
                </motion.div>
            </div>
        </article>
    );
}

export default PageDetail;