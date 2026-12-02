
import React from 'react';
import { motion } from 'framer-motion';
import Breadcrumbs from '../../SharedComponents/Breadcrumbs';

function FormPageHeader({
    title,
    breadcrumbItems,
    onBack,
    backLabel = 'Back',
    backLabelOnMob,
}) {
    const mobileBackText = backLabelOnMob ?? backLabel;

    return (
        <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 280, damping: 24 }}
            className="flex w-full min-w-0 flex-col gap-3.5 pb-5 sm:gap-4 sm:pb-6 md:flex-row md:items-center md:justify-between"
        >
            <div className="min-w-0">
                <h1 className="truncate text-lg font-bold tracking-tight text-slate-900 sm:text-xl md:text-2xl">
                    {title}
                </h1>
                <div className="mt-1.5 min-w-0">
                    <Breadcrumbs items={breadcrumbItems} />
                </div>
            </div>

            <motion.button
                type="button"
                onClick={onBack}
                whileHover="hover"
                whileTap={{ scale: 0.96 }}
                variants={{
                    hover: {
                        y: -1.5,
                        transition: { type: 'spring', stiffness: 380, damping: 20 },
                    },
                }}
                className="flex w-full shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-600 shadow-2xs transition-colors hover:border-slate-300 hover:bg-slate-50 sm:w-auto sm:px-4 sm:text-sm"
            >
                <motion.span
                    aria-hidden="true"
                    variants={{
                        hover: { x: -3 },
                    }}
                    transition={{ type: 'spring', stiffness: 420, damping: 18 }}
                    className="inline-flex shrink-0"
                >
                    ←
                </motion.span>
                <span className="truncate md:hidden">{mobileBackText}</span>
                <span className="hidden truncate md:inline">{backLabel}</span>
            </motion.button>
        </motion.div>
    );
}

export default FormPageHeader;