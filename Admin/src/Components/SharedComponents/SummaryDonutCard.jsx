
import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { motion } from 'framer-motion';

const legendListVariants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: {
            delayChildren: 0.1,
            staggerChildren: 0.06,
        },
    },
};

const legendItemVariants = {
    hidden: { opacity: 0, x: 10 },
    visible: {
        opacity: 1,
        x: 0,
        transition: {
            duration: 0.24,
            ease: [0.22, 1, 0.36, 1],
        },
    },
};

function SummaryDonutCard({
    title,
    segments,
    centerLabel,
    showPercentage,
    prefix = ""
}) {
    const total = segments.reduce((acc, s) => acc + s.value, 0);

    const formattedTotal = total.toLocaleString();

    const centerValueSize = formattedTotal.length > 9
        ? "text-[11px] sm:text-sm"
        : formattedTotal.length > 6
            ? "text-sm sm:text-base"
            : "text-lg sm:text-xl";

    return (
        <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ type: "spring", stiffness: 240, damping: 20 }}
            whileHover={{
                y: -4,
                transition: { type: "spring", stiffness: 320, damping: 22 },
            }}
            className="w-full min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition-shadow duration-300 hover:border-emerald-200/80 hover:shadow-lg md:p-5"
        >
            <h3 className="mb-4 text-sm font-bold text-slate-900 sm:text-base md:mb-6">
                {title}
            </h3>

            <div className="flex flex-col items-center gap-3 sm:flex-row sm:items-center">
                {/* Donut Chart */}
                <div className="relative h-30 w-30 shrink-0 md:h-32 md:w-32">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={segments}
                                innerRadius={45}
                                outerRadius={60}
                                paddingAngle={0}
                                dataKey="value"
                                stroke="none"
                                isAnimationActive={true}
                                animationDuration={750}
                                animationEasing="ease-out"
                            >
                                {segments.map((entry, index) => (
                                    <Cell
                                        key={`cell-${index}`}
                                        fill={entry.color}
                                    />
                                ))}
                            </Pie>
                        </PieChart>
                    </ResponsiveContainer>

                    {/* Center text */}
                    <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                        <motion.span
                            key={formattedTotal}
                            initial={{ scale: 0.85, opacity: 0.6 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                            className={`${centerValueSize} px-1 text-center leading-tight font-bold text-slate-900`}
                        >
                            {prefix}{formattedTotal}
                        </motion.span>

                        <span className="text-[7px] font-bold tracking-wider text-green-600 uppercase sm:text-[8px]">
                            {centerLabel}
                        </span>
                    </div>
                </div>

                {/* Legend */}
                <motion.div
                    variants={legendListVariants}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, amount: "some" }}
                    className="w-full min-w-0 flex-1 space-y-2.5 sm:space-y-3"
                >
                    {segments.map((item) => (
                        <motion.div
                            key={item.name}
                            variants={legendItemVariants}
                            whileHover={{ x: 2 }}
                            transition={{ duration: 0.15 }}
                            className="flex items-center justify-between gap-2 rounded-md px-1 py-0.5 transition-colors hover:bg-slate-50"
                        >
                            <div className="flex min-w-0 items-center gap-2">
                                <span
                                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                                    style={{ backgroundColor: item.color }}
                                />

                                <span className="truncate text-xs font-medium text-slate-600 sm:text-sm">
                                    {item.name}
                                </span>
                            </div>

                            <span className="text-xs font-semibold whitespace-nowrap text-slate-900 sm:text-sm">
                                {prefix}
                                {item.value.toLocaleString()}

                                {showPercentage &&
                                    ` (${total > 0
                                        ? Math.round((item.value / total) * 100)
                                        : 0
                                    }%)`
                                }
                            </span>
                        </motion.div>
                    ))}
                </motion.div>
            </div>
        </motion.div>
    );
}

export default SummaryDonutCard;