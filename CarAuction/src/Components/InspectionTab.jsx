
import { makeLabel } from "../utils/makeLabels";
import { motion } from "framer-motion";
import {
    Activity, Car, CircleCheck, CircleAlert, Cog, Palette, ShieldCheck, Sparkles, StickyNote
} from "lucide-react";

const formatLabel = (value) => {
    if (!value) return "—";

    return String(value)
        .replace(/_/g, " ")
        .replace(/([a-z])([A-Z])/g, "$1 $2")
        .replace(/\b\w/g, (char) => char.toUpperCase());
};

const getConditionStyle = (value) => {
    const normalized = String(value || "").toLowerCase();

    switch (normalized) {
        case "excellent":
            return {
                bg: "bg-emerald-50/70",
                text: "text-emerald-700",
                border: "border-emerald-200/80",
                badgeBg: "bg-emerald-100/80",
                icon: CircleCheck,
            };

        case "good":
            return {
                bg: "bg-green-50/70",
                text: "text-green-700",
                border: "border-green-200/80",
                badgeBg: "bg-green-100/80",
                icon: CircleCheck,
            };

        case "fair":
            return {
                bg: "bg-amber-50/75",
                text: "text-[#B45309]",
                border: "border-amber-200/85",
                badgeBg: "bg-amber-100/85",
                icon: CircleAlert,
            };

        case "poor":
            return {
                bg: "bg-rose-50/70",
                text: "text-rose-700",
                border: "border-rose-200/80",
                badgeBg: "bg-rose-100/80",
                icon: CircleAlert,
            };

        default:
            return {
                bg: "bg-slate-50/65",
                text: "text-slate-600",
                border: "border-slate-200/75",
                badgeBg: "bg-slate-100",
                icon: Activity,
            };
    }
};

const SectionHeader = ({ icon: Icon, title, count }) => (
    <div className="mb-3 flex items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
        <div className="flex min-w-0 items-center gap-2">
            <Icon size={16} className="shrink-0 text-[#D97706]" />
            <h3 className="truncate text-xs font-bold tracking-wider text-[#0B1E3D] uppercase sm:text-sm">
                {title}
            </h3>
        </div>

        {count != null && (
            <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-500">
                {count}
            </span>
        )}
    </div>
);

const ConditionCard = ({ label, value, icon: Icon, index = 0 }) => {
    const style = getConditionStyle(value);
    const StatusIcon = style.icon;

    return (
        <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.985 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: "some" }}
            transition={{
                type: "spring",
                stiffness: 320,
                damping: 24,
                delay: index * 0.045,
            }}
            whileHover={{ y: -2 }}
            className={`group min-w-0 rounded-2xl border ${style.border} ${style.bg} p-3.5 transition-all duration-200 hover:bg-white hover:shadow-xs sm:p-4`}
        >
            <div className="flex min-w-0 items-center gap-3">
                <motion.div
                    whileHover={{ scale: 1.08, rotate: 4 }}
                    transition={{ type: "spring", stiffness: 420, damping: 18 }}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200/70 bg-white shadow-2xs sm:h-10 sm:w-10"
                >
                    <Icon size={17} className="text-[#D97706]" />
                </motion.div>

                <div className="min-w-0 flex-1">
                    <p className="truncate text-[10px] font-bold tracking-wider text-slate-400 uppercase sm:text-[11px]">
                        {label}
                    </p>

                    <div className="mt-1 flex min-w-0 items-center gap-1.5">
                        <span
                            className={`inline-flex min-w-0 items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold sm:text-sm ${style.badgeBg} ${style.text}`}
                        >
                            <StatusIcon size={13} className="shrink-0" />
                            <span className="truncate">{formatLabel(value)}</span>
                        </span>
                    </div>
                </div>
            </div>
        </motion.div>
    );
};

const InfoItem = ({ label, value, index = 0 }) => (
    <motion.div
        initial={{ opacity: 0, x: -6 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true, amount: "some" }}
        transition={{
            type: "spring",
            stiffness: 330,
            damping: 26,
            delay: Math.min(index * 0.03, 0.2),
        }}
        className="flex min-w-0 items-start justify-between gap-3 border-b border-slate-100 py-2.5 text-xs last:border-b-0 sm:gap-4 sm:text-sm"
    >
        <span className="shrink-0 font-medium text-slate-500">{label}</span>

        <span className="min-w-0 max-w-[60%] text-right font-semibold text-[#0B1E3D] break-words sm:max-w-[58%]">
            {formatLabel(value)}
        </span>
    </motion.div>
);

function InspectionTab({ vehicle }) {

    const isBike = vehicle?.vehicleType === "motorcycle";

    const conditionCards = [
        {
            icon: Car,
            label: "Overall Condition",
            value: vehicle?.overallCondition,
        },
        {
            icon: Cog,
            label: "Mechanical Condition",
            value: vehicle?.mechanicalCondition,
        },
        {
            icon: Sparkles,
            label: "Exterior Condition",
            value: vehicle?.exteriorCondition,
        },
        ...(isBike ? [] : [
            {
                icon: Activity,
                label: "Interior Condition",
                value: vehicle?.interiorCondition,
            },
        ]),
    ];

    const historyLeft = [
        { label: "Accident History", value: vehicle?.accidentHistory },
        { label: "Title Status", value: vehicle?.titleStatus },
        { label: "Paint Type", value: vehicle?.paintType },
    ];

    const historyRight = isBike ? [] : [
        { label: "Glass Condition", value: vehicle?.glassCondition },
        { label: "Smoke Odor", value: vehicle?.smokeOdor },
        { label: "Pet Friendly", value: vehicle?.petFriendly },
    ];

    const interiorExteriorChecks = isBike ? [] : [
        { label: "Sunroof", value: vehicle?.sunroof },
        { label: "AC / Heater", value: vehicle?.acHeater },
        { label: "Audio System", value: vehicle?.audioSystem },
        { label: "Navigation", value: vehicle?.navigation },
        { label: "Power Windows", value: vehicle?.powerWindows },
        { label: "Power Locks", value: vehicle?.powerLocks },
    ];

    return (
        <div className="min-w-0 space-y-6 sm:space-y-7">

            {/* Condition Overview */}
            <motion.section
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: "some" }}
                transition={{ type: "spring", stiffness: 290, damping: 24 }}
                className="min-w-0"
            >
                <SectionHeader
                    icon={ShieldCheck}
                    title="Condition Overview"
                    count={conditionCards.length}
                />

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-3.5 xl:grid-cols-4">
                    {conditionCards.map((card, idx) => (
                        <ConditionCard key={card.label} {...card} index={idx} />
                    ))}
                </div>
            </motion.section>

            {/* Vehicle History */}
            <motion.section
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: "some" }}
                transition={{ type: "spring", stiffness: 290, damping: 24 }}
                className="min-w-0"
            >
                <SectionHeader
                    icon={ShieldCheck}
                    title="Vehicle History"
                    count={historyLeft.length + historyRight.length}
                />

                <div className={`grid min-w-0 grid-cols-1 gap-x-8 gap-y-1 rounded-2xl border border-slate-200/75 bg-slate-50/55 px-3.5 py-1.5 sm:px-5 sm:py-2 ${historyRight.length ? "sm:grid-cols-2" : ""}`}>
                    <div className="min-w-0">
                        {historyLeft.map((item, idx) => (
                            <InfoItem key={item.label} {...item} index={idx} />
                        ))}
                    </div>

                    {historyRight.length > 0 && (
                        <div className="min-w-0 border-t border-slate-100 sm:border-t-0">
                            {historyRight.map((item, idx) => (
                                <InfoItem key={item.label} {...item} index={idx + 3} />
                            ))}
                        </div>
                    )}
                </div>
            </motion.section>

            {/* Exterior & Interior Checks */}
            {interiorExteriorChecks.length > 0 && (
                <motion.section
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: "some" }}
                    transition={{ type: "spring", stiffness: 290, damping: 24 }}
                    className="min-w-0"
                >
                    <SectionHeader
                        icon={Palette}
                        title="Exterior & Interior Checks"
                        count={interiorExteriorChecks.length}
                    />

                    <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                        {interiorExteriorChecks.map((item, idx) => (
                            <div
                                key={item.label}
                                className="min-w-0 rounded-xl border border-slate-200/70 bg-slate-50/55 px-3.5 transition-colors hover:bg-white"
                            >
                                <InfoItem {...item} index={idx} />
                            </div>
                        ))}
                    </div>
                </motion.section>
            )}

            {/* Additional Features */}
            {vehicle?.additionalFeatures && (
                <motion.section
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: "some" }}
                    transition={{ type: "spring", stiffness: 290, damping: 24 }}
                    className="min-w-0"
                >
                    <SectionHeader icon={Sparkles} title="Additional Features" />

                    <div className="rounded-2xl border border-slate-200/75 bg-slate-50/60 p-4 sm:p-5">
                        <p className="text-xs leading-6 text-slate-600 break-words sm:text-sm">
                            {vehicle.additionalFeatures}
                        </p>
                    </div>
                </motion.section>
            )}

            {/* Additional Notes */}
            {vehicle?.additionalNotes && (
                <motion.section
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: "some" }}
                    transition={{ type: "spring", stiffness: 290, damping: 24 }}
                    className="min-w-0"
                >
                    <SectionHeader icon={StickyNote} title="Inspection Notes" />

                    <div className="rounded-2xl border border-slate-200/75 bg-amber-50/40 p-4 sm:p-5">
                        <p className="text-xs leading-6 text-slate-600 break-words sm:text-sm">
                            {vehicle.additionalNotes}
                        </p>
                    </div>
                </motion.section>
            )}
        </div>
    );
}

export default InspectionTab;