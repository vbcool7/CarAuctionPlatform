
import { useEffect, useRef } from 'react';
import { User, Mail, IdCard, ShieldCheck, CreditCard, ClipboardCheck, Check, ChevronRight } from 'lucide-react';
import { motion } from 'framer-motion';

const steps = [
    { icon: User, label: "Create Account", sub: "Basic Information" },
    { icon: Mail, label: "Verify Contact", sub: "Email & Mobile" },
    { icon: IdCard, label: "Personal Info", sub: "Your Details" },
    { icon: ShieldCheck, label: "KYC Verification", sub: "Verify Identity" },
    { icon: CreditCard, label: "Payment Deposit", sub: "Secure Your Bidding" },
    { icon: ClipboardCheck, label: "Review & Submit", sub: "Confirm Details" },
];

function RegistrationStepper({ currentStep, onStepChange }) {

    const stepRefs = useRef([]);

    useEffect(() => {
        const element = stepRefs.current[currentStep - 1];
        if (element) {
            element.scrollIntoView({
                behavior: "smooth",
                inline: "center",
                block: "nearest"
            });
        }
    }, [currentStep]);

    return (
        <div className="w-full overflow-x-auto no-scrollbar py-1">
            <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, ease: "easeOut" }}
                className="min-w-max bg-white rounded-2xl px-3 sm:px-4 py-3 shadow-[0_10px_28px_-12px_rgba(11,30,61,0.1)]"
            >
                <div className="flex items-center">
                    {steps.map((step, index) => {
                        const stepNumber = index + 1;
                        const isActive = stepNumber === currentStep;
                        const isCompleted = stepNumber < currentStep;
                        const Icon = step.icon;

                        return (
                            <div
                                key={stepNumber}
                                ref={(el) => (stepRefs.current[index] = el)}
                                onClick={() => isCompleted && onStepChange(stepNumber)}
                                className={`flex items-center ${isCompleted ? "cursor-pointer group" : "cursor-default"
                                    }`}
                            >
                                {/* Step Pill */}
                                <motion.div
                                    whileHover={isCompleted ? { y: -1 } : undefined}
                                    whileTap={isCompleted ? { scale: 0.98 } : undefined}
                                    className={`relative flex items-center gap-3 px-3.5 sm:px-4 py-2.5 rounded-xl transition-all duration-200 min-w-44 ${isActive
                                            ? "bg-amber-50/75 shadow-2xs"
                                            : isCompleted
                                                ? "hover:bg-slate-50"
                                                : ""
                                        }`}
                                >
                                    {/* Icon Circle */}
                                    <div className="relative shrink-0">
                                        <div
                                            className={`w-10 h-10 sm:w-11 sm:h-11 rounded-full flex items-center justify-center transition-all duration-200 ${isActive
                                                    ? "bg-[#D97706] text-white shadow-md shadow-[#D97706]/25"
                                                    : isCompleted
                                                        ? "bg-emerald-600 text-white shadow-2xs"
                                                        : "bg-slate-100 text-slate-400"
                                                }`}
                                        >
                                            {isCompleted ? (
                                                <Check size={17} strokeWidth={3} />
                                            ) : (
                                                <Icon size={18} />
                                            )}
                                        </div>

                                        {/* Step Number Badge */}
                                        {isActive && (
                                            <motion.div
                                                initial={{ scale: 0.6, opacity: 0 }}
                                                animate={{ scale: 1, opacity: 1 }}
                                                transition={{ type: "spring", stiffness: 320, damping: 20 }}
                                                className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-[#0B1E3D] text-white text-[10px] font-extrabold flex items-center justify-center shadow-2xs"
                                            >
                                                {stepNumber}
                                            </motion.div>
                                        )}
                                    </div>

                                    {/* Text */}
                                    <div className="min-w-0">
                                        <h4
                                            className={`text-xs sm:text-sm font-bold whitespace-nowrap transition-colors duration-200 ${isActive
                                                    ? "text-[#D97706]"
                                                    : isCompleted
                                                        ? "text-[#0B1E3D] group-hover:text-[#D97706]"
                                                        : "text-slate-500"
                                                }`}
                                        >
                                            {step.label}
                                        </h4>

                                        <p className="text-[11px] sm:text-xs text-slate-400 whitespace-nowrap mt-0.5 font-medium">
                                            {step.sub}
                                        </p>
                                    </div>
                                </motion.div>

                                {/* Connector Chevron */}
                                {index !== steps.length - 1 && (
                                    <div className="mx-1.5 sm:mx-2 shrink-0">
                                        <ChevronRight
                                            size={16}
                                            className={`transition-colors duration-200 ${isCompleted ? "text-emerald-500" : "text-slate-300"
                                                }`}
                                        />
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            </motion.div>
        </div>
    );
}

export default RegistrationStepper;