
import React, { useEffect, useRef, useState } from 'react';
import SellerRegCarImg from '../../assets/Images/SellerRegCarImg.png'
import BidDriveLogo from '../../assets/Images/BidDriveLogoImage.png';
import { Link, useNavigate } from 'react-router-dom';
import { CarFront, ChartNoAxesColumnIncreasing, Headset, LockKeyhole, ShieldCheck, UserRound, Eye, EyeOff, ArrowRight, ArrowLeft, Check, Building, Building2, MapPinned, Landmark, Info, FileCheck2, FileImage, Upload, Phone, Mail, ClipboardCheck, MailCheck, X, Clock3 } from 'lucide-react';
import confetti from "canvas-confetti";
import FormInputFields from './FormInputFields';
import { toast } from "react-toastify";
import { motion, AnimatePresence } from 'framer-motion';

import {
    useSellerRegistrationStep1, useSellerRegistrationStep2, useSellerRegistrationStep3, useSellerRegistrationStep4,
    useSellerRegistrationStep5, useSellerRegistrationStep7, useSendSellerOTP, useVerifySellerOTP
} from '../../hook/useSeller';

const steps = [
    { label: "Basic Information", },
    { label: "Business Information", },
    { label: "Address Information", },
    { label: "Bank Details", },
    { label: "Documents Upload", },
    { label: "Verification", },
    { label: "Review & Submit", },
];

const documentList = [
    {
        key: "tradeLicense",
        title: "Trade License",
        description: "Upload your valid trade license.",
        required: true,
    },
    {
        key: "emiratesId",
        title: "Emirates ID / Passport",
        description: "Upload owner's Emirates ID or Passport.",
        required: true,
    },
    {
        key: "bankStatement",
        title: "Bank Statement",
        description: "Upload recent bank statement (within 3 months).",
        required: true,
    },
    {
        key: "vatCertificate",
        title: "VAT Certificate",
        description: "Upload your VAT certificate.",
        required: false,
    },
];

const displayLabel = (value) => {
    if (!value) return "-";

    return value
        .replace(/_/g, " ")
        .replace(/\b\w/g, (char) => char.toUpperCase());
};

function SellerRegistration() {

    const stepRefs = useRef([]);
    const navigate = useNavigate();
    const [currentStep, setCurrentStep] = useState(1);
    const [sellerId, setSellerId] = useState(null);
    const [otpRequested, setOtpRequested] = useState(false);
    const [logoError, setLogoError] = useState(false);

    const { mutate: submitStep1, isPending: step1Pending } = useSellerRegistrationStep1();
    const { mutate: submitStep2, isPending: step2Pending } = useSellerRegistrationStep2();
    const { mutate: submitStep3, isPending: step3Pending } = useSellerRegistrationStep3();
    const { mutate: submitStep4, isPending: step4Pending } = useSellerRegistrationStep4();
    const { mutate: submitStep5, isPending: step5Pending } = useSellerRegistrationStep5();
    const { mutate: sendOTP, isPending: sendOtpPending } = useSendSellerOTP();
    const { mutate: verifyOTP, isPending: otpPending } = useVerifySellerOTP();
    const { mutate: submitStep7, isPending: step7Pending } = useSellerRegistrationStep7();

    const [otpData, setOtpData] = useState({
        otp: ["", "", "", "", "", ""],
    });

    const [savedDocuments, setSavedDocuments] = useState({
        tradeLicense: "",
        emiratesId: "",
        bankStatement: "",
        vatCertificate: ""
    });

    const [formData, setFormData] = useState({
        fullName: "",
        email: "",
        countryCode: "+971",
        phone: "",
        password: "",
        confirmPassword: "",
        profileImage: null,
        businessName: "",
        businessType: "",
        licenseNumber: "",
        vatNumber: "",
        website: "",
        businessDescription: "",
        businessYear: "",
        employees: "",
        country: "",
        emirate: "",
        streetAddress: "",
        building: "",
        city: "",
        area: "",
        poBox: "",
        zipCode: "",
        accountHolderName: "",
        bankName: "",
        ibanNumber: "",
        accountNumber: "",
        swiftCode: "",
        currency: "",
        tradeLicense: null,
        emiratesId: null,
        bankStatement: null,
        vatCertificate: null,
        isEmailVerified: false,
        isPhoneVerified: false,
    });

    const [showSuccessModal, setShowSuccessModal] = useState(false);

    const verificationList = [
        {
            key: "otp",
            title: "Email Verification",
            description: "Enter the OTP sent to your email address",
            value: formData.email,
            icon: Mail,
        },
    ];

    const alreadyVerified =
        formData.isEmailVerified &&
        formData.isPhoneVerified;

    const handleSendOtp = () => {
        sendOTP({ email: formData.email }, {
            onSuccess: () => {
                setOtpRequested(true);
                toast.success("OTP sent to your email");
            },
            onError: (err) => {
                toast.error(err?.response?.data?.message || "Failed to send OTP");
            }
        });
    };

    // btns control
    const handleBack = () => {
        if (currentStep > 1) {
            setCurrentStep((prev) => prev - 1);
        } else {
            navigate('/');
        }
    };

    const handleNext = () => {
        if (currentStep === 1) {

            if (formData.password !== formData.confirmPassword) {
                return toast.error("Passwords do not match");
            }

            const payload = new FormData();
            payload.append('fullName', formData.fullName);
            payload.append('email', formData.email);
            payload.append('phone', '+971' + formData.phone);
            payload.append('password', formData.password);
            payload.append('confirmPassword', formData.confirmPassword);

            if (formData.profileImage) {
                payload.append('profileImage', formData.profileImage);
            }

            submitStep1(payload, {
                // onSuccess: (data) => {
                //     setSellerId(data.sellerId);
                //     // setCurrentStep((prev) => prev + 1);
                //     setCurrentStep(data.registrationStep + 1);
                // },
                onSuccess: (data) => {
                    setSellerId(data.sellerId);

                    if (data.draft) {
                        const draft = data.draft;

                        setFormData((prev) => ({
                            ...prev,

                            fullName: draft.fullName || "",
                            email: draft.email || "",

                            // Backend mein phone "+971..." format mein saved hai.
                            countryCode: "+971",
                            phone: (draft.phone || "").replace(/^\+971/, ""),

                            businessName: draft.businessName || "",
                            businessType: draft.businessType || "",
                            licenseNumber: draft.licenseNumber || "",
                            vatNumber: draft.vatNumber || "",
                            businessYear: draft.businessYear || "",
                            employees: draft.employees || "",
                            website: draft.website || "",
                            businessDescription: draft.businessDescription || "",

                            country: draft.country || "",
                            emirate: draft.emirate || "",
                            city: draft.city || "",
                            area: draft.area || "",
                            streetAddress: draft.streetAddress || "",
                            building: draft.building || "",
                            poBox: draft.poBox || "",
                            zipCode: draft.zipCode || "",

                            accountHolderName: draft.accountHolderName || "",
                            bankName: draft.bankName || "",
                            ibanNumber: draft.ibanNumber || "",
                            accountNumber: draft.accountNumber || "",
                            swiftCode: draft.swiftCode || "",
                            currency: draft.currency || "",
                        }));

                        setSavedDocuments(draft.documents);
                    }

                    setCurrentStep(data.registrationStep + 1);
                },
                onError: (err) => {
                    console.error(err);
                    toast.error(err?.response?.data?.message || "Step 1 failed");
                }
            });
            return;
        }

        if (currentStep === 2) {
            if (!formData.businessName || !formData.businessType || !formData.licenseNumber || !formData.businessYear || !formData.employees) {
                return toast.error("Please fill all required fields");
            }

            submitStep2({
                sellerId,
                sellerData: {
                    businessName: formData.businessName,
                    businessType: formData.businessType,
                    licenseNumber: formData.licenseNumber,
                    vatNumber: formData.vatNumber,
                    businessYear: formData.businessYear,
                    employees: formData.employees,
                    website: formData.website,
                    businessDescription: formData.businessDescription,
                }
            }, {
                onSuccess: (data) => {
                    setCurrentStep(data.registrationStep + 1);
                },
                onError: (err) => {
                    console.error(err);
                    toast.error(err?.response?.data?.message || "Step 2 failed");
                }
            });
            return;
        }

        if (currentStep === 3) {
            if (!formData.country || !formData.emirate || !formData.city || !formData.area || !formData.streetAddress) {
                return toast.error("Please fill all required fields");
            }

            submitStep3({
                sellerId,
                sellerData: {
                    country: formData.country,
                    emirate: formData.emirate,
                    city: formData.city,
                    area: formData.area,
                    streetAddress: formData.streetAddress,
                    building: formData.building,
                    poBox: formData.poBox,
                    zipCode: formData.zipCode,
                }
            }, {
                onSuccess: (data) => {
                    setCurrentStep(data.registrationStep + 1);
                },
                onError: (err) => {
                    console.error(err);
                    toast.error(err?.response?.data?.message || "Step 3 failed");
                }
            });
            return;
        }

        if (currentStep === 4) {
            if (!formData.accountHolderName || !formData.bankName || !formData.ibanNumber || !formData.accountNumber || !formData.swiftCode || !formData.currency) {
                return toast.error("Please fill all required fields");
            }

            submitStep4({
                sellerId,
                sellerData: {
                    accountHolderName: formData.accountHolderName,
                    bankName: formData.bankName,
                    ibanNumber: formData.ibanNumber,
                    accountNumber: formData.accountNumber,
                    swiftCode: formData.swiftCode,
                    currency: formData.currency,
                }
            }, {
                onSuccess: (data) => {
                    setCurrentStep(data.registrationStep + 1);
                },
                onError: (err) => {
                    console.error(err);
                    toast.error(err?.response?.data?.message || "Step 4 failed");
                }
            });
            return;
        }

        if (currentStep === 5) {
            const hasTradeLicense =
                formData.tradeLicense || savedDocuments.tradeLicense;

            const hasEmiratesId =
                formData.emiratesId || savedDocuments.emiratesId;

            const hasBankStatement =
                formData.bankStatement || savedDocuments.bankStatement;

            if (!hasTradeLicense || !hasEmiratesId || !hasBankStatement) {
                return toast.error("Please upload all required documents");
            }

            const payload = new FormData();

            if (formData.tradeLicense) {
                payload.append('tradeLicense', formData.tradeLicense);
            }

            if (formData.emiratesId) {
                payload.append('emiratesId', formData.emiratesId);
            }

            if (formData.bankStatement) {
                payload.append('bankStatement', formData.bankStatement);
            }

            if (formData.vatCertificate) {
                payload.append('vatCertificate', formData.vatCertificate);
            }

            submitStep5({
                sellerId,
                sellerData: payload
            }, {
                onSuccess: (data) => {
                    setSavedDocuments(data.documents);
                    setCurrentStep(data.registrationStep + 1);
                },
                onError: (err) => {
                    console.error(err);
                    toast.error(err?.response?.data?.message || "Step 5 failed");
                }
            });
            return;
        }

        if (currentStep === 6) {
            if (alreadyVerified) {
                setCurrentStep(7);
                return;
            }

            const enteredOtp = otpData.otp.join('');

            if (enteredOtp.length !== 6) {
                return toast.error("Please enter the complete OTP");
            }

            verifyOTP({ sellerId, otp: enteredOtp }, {
                onSuccess: (data) => {
                    setFormData((prev) => ({
                        ...prev,
                        isEmailVerified: true,
                        isPhoneVerified: true,
                    }));

                    setCurrentStep(data.registrationStep + 1);
                },
                onError: (err) => {
                    console.error(err);
                    toast.error(err?.response?.data?.message || "Invalid OTP");
                }
            });

            return;
        }

        if (currentStep < steps.length) {
            setCurrentStep((prev) => prev + 1);
        }
    };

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

    // profile image
    const handleProfileImage = (e) => {
        const file = e.target.files[0];

        if (!file) return;

        if (!file.type.startsWith("image/")) {
            alert("Please upload a valid image.");
            return;
        }

        if (file.size > 2 * 1024 * 1024) {
            alert("Maximum image size is 2MB.");
            return;
        }

        setFormData((prev) => ({
            ...prev,
            profileImage: file,
        }));
    };

    // i/p handler
    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    // file upload handler
    const handleFileUpload = (field, file) => {
        if (!file) return;

        setFormData((prev) => ({
            ...prev,
            [field]: file,
        }));
    };

    // otp handler
    const handleOtpChange = (type, index, value) => {
        if (!/^\d?$/.test(value)) return;

        const updatedOtp = [...otpData[type]];
        updatedOtp[index] = value;

        setOtpData((prev) => ({
            ...prev,
            [type]: updatedOtp,
        }));

        // Auto focus next input
        if (value && index < 5) {
            const nextInput = document.getElementById(`${type}-${index + 1}`);
            nextInput?.focus();
        }
    };

    // review step
    const SummaryCard = ({ title, icon, iconBg, children, step }) => (
        <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ y: -2 }}
            transition={{ type: "spring", stiffness: 280, damping: 24 }}
            className="rounded-2xl bg-slate-50/85 hover:bg-slate-50 p-4 sm:p-6 shadow-2xs hover:shadow-[0_12px_28px_-12px_rgba(11,30,61,0.12)] transition-all duration-200"
        >
            <div className="mb-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                    <div
                        className={`h-9 w-9 sm:h-10 sm:w-10 rounded-xl ${iconBg} flex items-center justify-center shrink-0 shadow-2xs`}
                    >
                        {icon}
                    </div>
                    <h3 className="text-xs sm:text-sm font-extrabold text-[#0B1E3D] tracking-tight truncate">
                        {title}
                    </h3>
                </div>

                <button
                    type="button"
                    onClick={() => setCurrentStep(step)}
                    className="inline-flex items-center gap-1 rounded-xl bg-white hover:bg-amber-50 px-3 py-1.5 text-xs font-bold text-[#D97706] hover:text-[#B45309] shadow-2xs transition-colors duration-200 cursor-pointer shrink-0"
                >
                    <span>Edit</span>
                </button>
            </div>

            <div className="space-y-2.5 bg-white/85 rounded-xl p-3.5 sm:p-4">
                {children}
            </div>
        </motion.div>
    );

    const SummaryRow = ({ label, value, success = false }) => (
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-xs sm:text-sm py-0.5">
            <p className="text-slate-500 font-medium">{label}</p>
            <p
                className={`font-bold text-right wrap-break-word ${success ? "text-emerald-600" : "text-[#0B1E3D]"
                    }`}
            >
                {value || "-"}
            </p>
        </div>
    );

    // confetti
    useEffect(() => {
        if (!showSuccessModal) return;

        confetti({
            particleCount: 140,
            spread: 80,
            origin: {
                x: 0.5,
                y: 0.3,
            },
        });
    }, [showSuccessModal]);

    // empty state
    const resetRegistrationForm = () => {
        setCurrentStep(1);
        setSellerId(null);
        setOtpRequested(false);

        setOtpData({
            otp: ["", "", "", "", "", ""],
        });

        setSavedDocuments({
            tradeLicense: "",
            emiratesId: "",
            bankStatement: "",
            vatCertificate: ""
        });

        setFormData({
            fullName: "",
            email: "",
            countryCode: "+971",
            phone: "",
            password: "",
            confirmPassword: "",
            profileImage: null,

            businessName: "",
            businessType: "",
            licenseNumber: "",
            vatNumber: "",
            website: "",
            businessDescription: "",
            businessYear: "",
            employees: "",

            country: "",
            emirate: "",
            streetAddress: "",
            building: "",
            city: "",
            area: "",
            poBox: "",
            zipCode: "",

            accountHolderName: "",
            bankName: "",
            ibanNumber: "",
            accountNumber: "",
            swiftCode: "",
            currency: "",

            tradeLicense: null,
            emiratesId: null,
            bankStatement: null,
            vatCertificate: null,

            isEmailVerified: false,
            isPhoneVerified: false,
        });
    };

    // submit
    const handleSubmit = () => {

        submitStep7({ sellerId }, {
            onSuccess: () => {
                resetRegistrationForm();
                setShowSuccessModal(true);
            },
            onError: (err) => {
                console.log(err);
                toast.error(err?.response?.data?.message || "Failed to submit");
            }
        });
    };

    const isContinuePending =
        (currentStep === 1 && step1Pending) ||
        (currentStep === 2 && step2Pending) ||
        (currentStep === 3 && step3Pending) ||
        (currentStep === 4 && step4Pending) ||
        (currentStep === 5 && step5Pending) ||
        (currentStep === 6 && otpPending);

    return (
        <>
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

            <div className='max-w-6xl mx-auto px-4 sm:px-5 lg:px-6'>

                {/* main container */}
                <div className='flex justify-between gap-6'>

                    {/* ================== left section ============== */}
                    <motion.div
                        initial="hidden"
                        animate="visible"
                        variants={{
                            hidden: { opacity: 0 },
                            visible: {
                                opacity: 1,
                                transition: { staggerChildren: 0.08, delayChildren: 0.05 },
                            },
                        }}
                        className="hidden lg:flex w-[35%] flex-col justify-between bg-linear-to-b from-white via-[#FCFCFD] to-slate-50/90 shadow-[12px_0_38px_-14px_rgba(11,30,61,0.09)] relative overflow-hidden"
                    >
                        {/* Subtle Ambient Glow */}
                        <div className="pointer-events-none absolute -top-24 -left-24 h-64 w-64 rounded-full bg-amber-500/5 blur-3xl" />

                        <div>
                            {/* Content */}
                            <div className="px-10 xl:px-12 pt-10 pb-6">
                                <motion.div
                                    variants={{
                                        hidden: { opacity: 0, y: 14 },
                                        visible: {
                                            opacity: 1,
                                            y: 0,
                                            transition: { type: "spring", stiffness: 260, damping: 24 },
                                        },
                                    }}
                                >
                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#B45309] shadow-2xs mb-4">
                                        <span className="h-1.5 w-1.5 rounded-full bg-[#D97706]" />
                                        <span>Seller Portal</span>
                                    </span>

                                    <h2 className="text-[32px] xl:text-[35px] font-extrabold leading-[1.15] tracking-tight text-[#0B1E3D]">
                                        Welcome to <br />
                                        <span>
                                            Bid<span className="text-[#D97706]">Drive!</span>
                                        </span>
                                    </h2>

                                    <p className="mt-4 max-w-85 text-xs xl:text-[13px] leading-6 text-slate-500">
                                        Create your seller account and start listing vehicles in our premium auction platform.
                                    </p>
                                </motion.div>

                                {/* Features */}
                                <div className="mt-8 space-y-3">
                                    {[
                                        {
                                            icon: CarFront,
                                            title: "Unlimited Listings",
                                            desc: "Add and manage vehicles without limits.",
                                        },
                                        {
                                            icon: ShieldCheck,
                                            title: "Verified Buyers",
                                            desc: "Reach genuine buyers across the marketplace.",
                                        },
                                        {
                                            icon: LockKeyhole,
                                            title: "Secure Transactions",
                                            desc: "Protected payments with complete transparency.",
                                        },
                                        {
                                            icon: ChartNoAxesColumnIncreasing,
                                            title: "Better Returns",
                                            desc: "Maximize your vehicle's selling value.",
                                        },
                                    ].map(({ icon: Icon, title, desc }) => (
                                        <motion.div
                                            key={title}
                                            variants={{
                                                hidden: { opacity: 0, x: -12 },
                                                visible: {
                                                    opacity: 1,
                                                    x: 0,
                                                    transition: { type: "spring", stiffness: 260, damping: 24 },
                                                },
                                            }}
                                            whileHover={{ x: 4 }}
                                            className="group flex items-center gap-3.5 rounded-2xl px-3 py-2.5 transition-all duration-200 hover:bg-white hover:shadow-[0_10px_24px_-10px_rgba(11,30,61,0.12)]"
                                        >
                                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-slate-50 group-hover:bg-[#0B1E3D] shadow-2xs transition-colors duration-200">
                                                <Icon
                                                    size={18}
                                                    className="text-[#0B1E3D] group-hover:text-[#F59E0B] transition-colors duration-200"
                                                />
                                            </div>
                                            <div className="min-w-0">
                                                <p className="text-xs xl:text-sm font-bold text-[#0B1E3D]">
                                                    {title}
                                                </p>
                                                <p className="text-xs text-slate-500 mt-0.5 leading-snug">
                                                    {desc}
                                                </p>
                                            </div>
                                        </motion.div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Bottom */}
                        <motion.div
                            variants={{
                                hidden: { opacity: 0, y: 16 },
                                visible: {
                                    opacity: 1,
                                    y: 0,
                                    transition: { type: "spring", stiffness: 240, damping: 24, delay: 0.15 },
                                },
                            }}
                            className="px-8 xl:px-10 pb-8"
                        >
                            <div className="relative mt-6 flex flex-col items-center justify-center py-4">
                                <div className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-56 w-56 rounded-full bg-linear-to-tr from-[#0B1E3D]/10 via-amber-500/15 to-transparent blur-2xl" />
                                <div className="pointer-events-none absolute bottom-3 h-52 w-52 xl:h-56 xl:w-56 rounded-full bg-linear-to-b from-[#0B1E3D]/6 via-slate-100/80 to-transparent" />

                                {/* Floating Top-Left Pill */}
                                <motion.div
                                    initial={{ opacity: 0, y: 8 }}
                                    animate={{ opacity: 1, y: [0, -4, 0] }}
                                    transition={{
                                        opacity: { duration: 0.4, delay: 0.2 },
                                        y: { duration: 4, repeat: Infinity, ease: "easeInOut" },
                                    }}
                                    className="absolute top-1 left-1 xl:left-2 z-20 flex items-center gap-2 rounded-2xl bg-white/95 backdrop-blur-md px-3 py-1.5 shadow-[0_10px_24px_-8px_rgba(11,30,61,0.16)]"
                                >
                                    <span className="flex h-2 w-2 rounded-full bg-emerald-500" />
                                    <span className="text-[11px] font-extrabold text-[#0B1E3D] tracking-tight">
                                        0% Listing Fee
                                    </span>
                                </motion.div>

                                {/* Floating Bottom-Right Pill */}
                                <motion.div
                                    initial={{ opacity: 0, y: -8 }}
                                    animate={{ opacity: 1, y: [0, 4, 0] }}
                                    transition={{
                                        opacity: { duration: 0.4, delay: 0.3 },
                                        y: { duration: 4.5, repeat: Infinity, ease: "easeInOut" },
                                    }}
                                    className="absolute bottom-5 right-1 xl:right-2 z-20 flex items-center gap-1.5 rounded-2xl bg-[#0B1E3D] px-3 py-1.5 shadow-[0_10px_24px_-8px_rgba(11,30,61,0.3)]"
                                >
                                    <span className="text-[11px] font-bold text-[#F59E0B]">★ Fast Payouts</span>
                                </motion.div>

                                {/* Car Image */}
                                <motion.img
                                    whileHover={{ scale: 1.04, y: -4 }}
                                    transition={{ type: "spring", stiffness: 260, damping: 20 }}
                                    src={SellerRegCarImg}
                                    alt="Car"
                                    className="relative z-10 w-80 xl:w-92 object-contain drop-shadow-[0_18px_22px_rgba(11,30,61,0.18)] cursor-pointer"
                                />

                                <div className="relative z-0 -mt-3 h-3 w-56 rounded-full bg-[#0B1E3D]/15 blur-md" />
                            </div>

                            <p className="mt-6 text-center text-xs xl:text-sm text-slate-500">
                                Already have an account?{" "}
                                <Link
                                    to="/login"
                                    className="font-bold text-[#D97706] transition-colors duration-200 hover:text-[#B45309] underline-offset-4 hover:underline"
                                >
                                    Sign in
                                </Link>
                            </p>
                        </motion.div>
                    </motion.div>

                    {/* ================== right section ============== */}
                    <motion.div
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ type: "spring", stiffness: 260, damping: 24 }}
                        className="w-full lg:w-[65%]"
                    >

                        {/* stepper / form */}
                        <div className="bg-white rounded-2xl sm:rounded-3xl px-4 sm:px-6 lg:px-8 py-5 sm:py-6 shadow-[0_14px_38px_-12px_rgba(11,30,61,0.12)]">
                            <div className="py-2 sm:py-3 flex flex-wrap items-center justify-between gap-3">
                                <div>
                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-[#B45309] shadow-2xs mb-1.5">
                                        <span className="h-1.5 w-1.5 rounded-full bg-[#D97706]" />
                                        <span>Step {currentStep} of {steps.length}</span>
                                    </span>
                                    <h1 className="text-lg sm:text-xl font-extrabold text-[#0B1E3D] tracking-tight">
                                        Seller <span className="text-[#D97706]">Registration</span>
                                    </h1>
                                </div>
                            </div>

                            {/* stepper */}
                            <div className="w-full overflow-x-auto no-scrollbar mt-3 rounded-2xl bg-slate-50/85 px-2 sm:px-3 py-3.5 shadow-2xs">
                                <div className="min-w-248 px-2 py-1">
                                    <div className="flex items-start">
                                        {steps.map((step, index) => {
                                            const stepNumber = index + 1;
                                            const isActive = stepNumber === currentStep;
                                            const isCompleted = stepNumber < currentStep;

                                            return (
                                                <div
                                                    key={stepNumber}
                                                    ref={(el) => (stepRefs.current[index] = el)}
                                                    onClick={() => isCompleted && onStepChange(stepNumber)}
                                                    className={`flex flex-1 items-start group ${isCompleted ? "cursor-pointer" : "cursor-default"
                                                        }`}
                                                >
                                                    {/* Step */}
                                                    <div className="flex flex-col items-center min-w-27.5">
                                                        {/* Circle */}
                                                        <motion.div
                                                            animate={{ scale: isActive ? 1.08 : 1 }}
                                                            whileHover={isCompleted ? { scale: 1.06 } : undefined}
                                                            transition={{ type: "spring", stiffness: 320, damping: 22 }}
                                                            className={`h-9 w-9 rounded-full flex items-center justify-center text-xs sm:text-sm font-extrabold transition-all duration-300 ${isCompleted
                                                                ? "bg-emerald-500 text-white shadow-md shadow-emerald-500/20"
                                                                : isActive
                                                                    ? "bg-linear-to-tr from-[#D97706] to-[#F59E0B] text-white shadow-lg shadow-[#D97706]/30 ring-4 ring-amber-500/15"
                                                                    : "bg-white text-slate-400 shadow-2xs"
                                                                }`}
                                                        >
                                                            {isCompleted ? (
                                                                <Check size={16} strokeWidth={3} />
                                                            ) : (
                                                                stepNumber
                                                            )}
                                                        </motion.div>

                                                        {/* Label */}
                                                        <p
                                                            className={`mt-2.5 text-center text-xs font-bold leading-5 transition-colors duration-200 ${isActive
                                                                ? "text-[#D97706]"
                                                                : isCompleted
                                                                    ? "text-[#0B1E3D] group-hover:text-[#D97706]"
                                                                    : "text-slate-400"
                                                                }`}
                                                        >
                                                            {step.label}
                                                        </p>
                                                    </div>

                                                    {/* Line */}
                                                    {index !== steps.length - 1 && (
                                                        <div className="flex-1 pt-4 px-2">
                                                            <div className="h-0.5 w-full rounded-full bg-slate-200/80 overflow-hidden">
                                                                <motion.div
                                                                    initial={false}
                                                                    animate={{ scaleX: isCompleted ? 1 : 0 }}
                                                                    transition={{ duration: 0.35, ease: "easeOut" }}
                                                                    style={{ transformOrigin: "left" }}
                                                                    className="h-full w-full bg-linear-to-r from-emerald-500 to-[#D97706]"
                                                                />
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            </div>

                            {/* form */}
                            {currentStep === 1 && (
                                <motion.div
                                    key="seller-step-1"
                                    initial={{ opacity: 0, y: 12 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -8 }}
                                    transition={{ type: "spring", stiffness: 260, damping: 24 }}
                                >
                                    {/* Step Header */}
                                    <div className="my-6 sm:my-8">
                                        <div className="flex items-start gap-3.5 sm:gap-4">
                                            <div className="flex h-11 w-11 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-2xl bg-purple-50 text-purple-600 shadow-2xs">
                                                <UserRound className="h-5 w-5" strokeWidth={2.2} />
                                            </div>
                                            <div>
                                                <h2 className="text-base sm:text-lg font-extrabold text-[#0B1E3D] tracking-tight">
                                                    Basic Information
                                                </h2>
                                                <p className="text-xs sm:text-sm leading-6 text-slate-500">
                                                    Provide your personal details to create your seller account.
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="space-y-5 sm:space-y-6 px-1 sm:px-3">

                                        {/* Profile Photo */}
                                        <div className="space-y-2.5">
                                            <label className="block text-[11px] font-bold text-[#0B1E3D] uppercase tracking-wider">
                                                Profile Photo{" "}
                                                <span className="ml-1 text-slate-400 font-medium normal-case tracking-normal">
                                                    (Optional)
                                                </span>
                                            </label>

                                            <div className="flex flex-col sm:flex-row sm:items-center justify-between rounded-2xl bg-slate-50/90 p-4 sm:p-5 gap-4 shadow-2xs">
                                                {/* Left: Image & Info */}
                                                <div className="flex items-center gap-4 min-w-0">
                                                    <div className="relative h-16 w-16 sm:h-20 sm:w-20 shrink-0 overflow-hidden rounded-2xl bg-white shadow-[0_8px_20px_-8px_rgba(11,30,61,0.16)]">
                                                        {formData.profileImage ? (
                                                            <img
                                                                src={URL.createObjectURL(formData.profileImage)}
                                                                alt="Profile"
                                                                className="h-full w-full object-cover"
                                                            />
                                                        ) : (
                                                            <div className="flex h-full w-full items-center justify-center bg-slate-50/70">
                                                                <UserRound size={28} className="text-slate-400" />
                                                            </div>
                                                        )}
                                                    </div>

                                                    <div className="min-w-0">
                                                        <h4 className="text-xs sm:text-sm font-bold text-[#0B1E3D]">
                                                            Seller Profile Photo
                                                        </h4>
                                                        <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
                                                            Upload a clear profile picture.
                                                            <br />
                                                            JPG, PNG • Max 2 MB
                                                        </p>
                                                    </div>
                                                </div>

                                                {/* Right: Actions */}
                                                <div className="flex items-center gap-2.5 shrink-0 self-end sm:self-center">
                                                    <label className="cursor-pointer rounded-xl bg-amber-50 hover:bg-amber-100/80 px-3.5 py-2 text-xs font-bold text-[#D97706] hover:text-[#B45309] shadow-2xs transition-colors duration-200">
                                                        Upload Photo
                                                        <input
                                                            type="file"
                                                            accept="image/*"
                                                            hidden
                                                            onChange={handleProfileImage}
                                                        />
                                                    </label>

                                                    {formData.profileImage && (
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                setFormData((prev) => ({
                                                                    ...prev,
                                                                    profileImage: null,
                                                                }))
                                                            }
                                                            className="cursor-pointer rounded-xl bg-rose-50 hover:bg-rose-100/80 px-3 py-2 text-xs font-bold text-rose-600 transition-colors duration-200"
                                                        >
                                                            Remove
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                        </div>

                                        {/* Full Name & Email Grid */}
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                                            <FormInputFields
                                                label="Full Name"
                                                name="fullName"
                                                value={formData.fullName}
                                                onChange={handleChange}
                                                required
                                            />

                                            <FormInputFields
                                                label="Email Address"
                                                name="email"
                                                value={formData.email}
                                                onChange={handleChange}
                                                required
                                            />
                                        </div>

                                        {/* Phone */}
                                        <div className="space-y-1.5">
                                            <label className="block text-[11px] font-bold text-[#0B1E3D] uppercase tracking-wider">
                                                Phone Number <span className="text-[#D97706]">*</span>
                                            </label>

                                            <div className="flex items-stretch gap-2">
                                                <div className="flex py-3 px-3.5 sm:w-20 items-center justify-center rounded-xl bg-slate-100/90 text-xs sm:text-sm font-extrabold text-[#0B1E3D] shrink-0 shadow-2xs">
                                                    +971
                                                </div>
                                                <input
                                                    type="tel"
                                                    name="phone"
                                                    value={formData.phone}
                                                    onChange={handleChange}
                                                    placeholder="50 123 4567"
                                                    maxLength={9}
                                                    className="py-3 flex-1 min-w-0 rounded-xl bg-slate-50/90 focus:bg-white px-4 text-xs sm:text-sm font-medium text-[#0B1E3D] placeholder:text-slate-400 outline-none shadow-2xs transition-all focus:ring-1 focus:ring-[#D97706]"
                                                />
                                            </div>
                                        </div>

                                        {/* Password & Confirm Password Grid */}
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                                            <FormInputFields
                                                label="Password"
                                                type="password"
                                                name="password"
                                                value={formData.password}
                                                onChange={handleChange}
                                                required
                                            />

                                            <FormInputFields
                                                label="Confirm Password"
                                                type="password"
                                                name="confirmPassword"
                                                value={formData.confirmPassword}
                                                onChange={handleChange}
                                                required
                                            />
                                        </div>
                                    </div>
                                </motion.div>
                            )}

                            {currentStep === 2 && (
                                <motion.div
                                    key="seller-step-2"
                                    initial={{ opacity: 0, y: 12 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -8 }}
                                    transition={{ type: "spring", stiffness: 260, damping: 24 }}
                                >
                                    {/* Step Header */}
                                    <div className="my-6 sm:my-8">
                                        <div className="flex items-start gap-3.5 sm:gap-4">
                                            <div className="flex h-11 w-11 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-2xl bg-orange-50 text-orange-600 shadow-2xs">
                                                <Building2 className="h-5 w-5" strokeWidth={2.2} />
                                            </div>
                                            <div>
                                                <h2 className="text-base sm:text-lg font-extrabold text-[#0B1E3D] tracking-tight">
                                                    Business Information
                                                </h2>
                                                <p className="text-xs sm:text-sm leading-6 text-slate-500">
                                                    Tell us about your business.
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 px-1 sm:px-3">
                                        {/* Business Name */}
                                        <FormInputFields
                                            label="Business Name"
                                            name="businessName"
                                            value={formData.businessName}
                                            onChange={handleChange}
                                            required
                                        />

                                        {/* Business Type */}
                                        <FormInputFields
                                            label="Business Type"
                                            type="select"
                                            name="businessType"
                                            value={formData.businessType}
                                            onChange={handleChange}
                                            required
                                            options={[
                                                { label: "Car Dealership", value: "car_dealership" },
                                                { label: "Individual Seller", value: "individual_seller" },
                                                { label: "Vehicle Importer", value: "vehicle_importer" },
                                                { label: "Fleet Company", value: "fleet_company" },
                                                { label: "Rental Company", value: "rental_company" },
                                                { label: "Auction House", value: "auction_house" },
                                                { label: "Other", value: "other" },
                                            ]}
                                        />

                                        {/* Trade License Number */}
                                        <FormInputFields
                                            label="Trade License Number"
                                            name="licenseNumber"
                                            value={formData.licenseNumber}
                                            onChange={handleChange}
                                            required
                                        />

                                        {/* VAT Number */}
                                        <FormInputFields
                                            label="VAT Number (Optional)"
                                            name="vatNumber"
                                            value={formData.vatNumber}
                                            onChange={handleChange}
                                        />

                                        {/* Years in Business */}
                                        <FormInputFields
                                            label="Years in Business"
                                            type="select"
                                            name="businessYear"
                                            value={formData.businessYear}
                                            onChange={handleChange}
                                            required
                                            options={[
                                                { label: "Select Business Experience", value: "" },
                                                { label: "Less than 1 Year", value: "less_than_1" },
                                                { label: "1+ Year", value: "1_plus" },
                                                { label: "2+ Years", value: "2_plus" },
                                                { label: "3+ Years", value: "3_plus" },
                                                { label: "5+ Years", value: "5_plus" },
                                                { label: "10+ Years", value: "10_plus" },
                                                { label: "15+ Years", value: "15_plus" },
                                                { label: "20+ Years", value: "20_plus" },
                                            ]}
                                        />

                                        {/* Number of Employees */}
                                        <FormInputFields
                                            label="Number of Employees"
                                            type="select"
                                            name="employees"
                                            value={formData.employees}
                                            onChange={handleChange}
                                            required
                                            options={[
                                                { label: "1 - 10", value: "1-10" },
                                                { label: "11 - 20", value: "11-20" },
                                                { label: "21 - 50", value: "21-50" },
                                                { label: "51 - 100", value: "51-100" },
                                                { label: "101 - 250", value: "101-250" },
                                                { label: "250+", value: "250_plus" },
                                            ]}
                                        />

                                        {/* Website */}
                                        <FormInputFields
                                            label="Website (Optional)"
                                            name="website"
                                            value={formData.website}
                                            onChange={handleChange}
                                        />

                                        {/* Business Description */}
                                        <FormInputFields
                                            label="Short Business Description (Optional)"
                                            type="textarea"
                                            name="businessDescription"
                                            rows={3}
                                            value={formData.businessDescription}
                                            onChange={handleChange}
                                        />
                                    </div>
                                </motion.div>
                            )}

                            {currentStep === 3 && (
                                <motion.div
                                    key="seller-step-3"
                                    initial={{ opacity: 0, y: 12 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -8 }}
                                    transition={{ type: "spring", stiffness: 260, damping: 24 }}
                                >
                                    {/* Step Header */}
                                    <div className="my-6 sm:my-8">
                                        <div className="flex items-start gap-3.5 sm:gap-4">
                                            <div className="flex h-11 w-11 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 shadow-2xs">
                                                <MapPinned className="h-5 w-5" strokeWidth={2.2} />
                                            </div>
                                            <div>
                                                <h2 className="text-base sm:text-lg font-extrabold text-[#0B1E3D] tracking-tight">
                                                    Address Information
                                                </h2>
                                                <p className="text-xs sm:text-sm leading-6 text-slate-500">
                                                    Provide your business address details.
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 px-1 sm:px-3">
                                        {/* Country */}
                                        <FormInputFields
                                            label="Country"
                                            type="select"
                                            name="country"
                                            value={formData.country}
                                            onChange={handleChange}
                                            required
                                            options={[
                                                { label: "United Arab Emirates", value: "united_arab_emirates" },
                                            ]}
                                        />

                                        {/* Emirate */}
                                        <FormInputFields
                                            label="Emirate"
                                            type="select"
                                            name="emirate"
                                            value={formData.emirate}
                                            onChange={handleChange}
                                            required
                                            options={[
                                                { label: "Abu Dhabi", value: "abu_dhabi" },
                                                { label: "Dubai", value: "dubai" },
                                                { label: "Sharjah", value: "sharjah" },
                                                { label: "Ajman", value: "ajman" },
                                                { label: "Umm Al Quwain", value: "umm_al_quwain" },
                                                { label: "Ras Al Khaimah", value: "ras_al_khaimah" },
                                                { label: "Fujairah", value: "fujairah" },
                                            ]}
                                        />

                                        {/* City */}
                                        <FormInputFields
                                            label="City"
                                            name="city"
                                            value={formData.city}
                                            onChange={handleChange}
                                            required
                                        />

                                        {/* Area */}
                                        <FormInputFields
                                            label="Area / District"
                                            name="area"
                                            value={formData.area}
                                            onChange={handleChange}
                                            required
                                        />

                                        {/* Street Address */}
                                        <FormInputFields
                                            label="Street Address"
                                            name="streetAddress"
                                            value={formData.streetAddress}
                                            onChange={handleChange}
                                            required
                                        />

                                        {/* Building */}
                                        <FormInputFields
                                            label="Building / Office (Optional)"
                                            name="building"
                                            value={formData.building}
                                            onChange={handleChange}
                                        />

                                        {/* P.O. Box */}
                                        <FormInputFields
                                            label="P.O. Box (Optional)"
                                            name="poBox"
                                            value={formData.poBox}
                                            onChange={handleChange}
                                        />

                                        {/* Zip Code */}
                                        <FormInputFields
                                            label="Zip / Postal Code"
                                            name="zipCode"
                                            value={formData.zipCode}
                                            onChange={handleChange}
                                        />
                                    </div>
                                </motion.div>
                            )}

                            {currentStep === 4 && (
                                <motion.div
                                    key="seller-step-4"
                                    initial={{ opacity: 0, y: 12 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -8 }}
                                    transition={{ type: "spring", stiffness: 260, damping: 24 }}
                                >
                                    {/* Step Header */}
                                    <div className="my-6 sm:my-8">
                                        <div className="flex items-start gap-3.5 sm:gap-4">
                                            <div className="flex h-11 w-11 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-2xl bg-sky-50 text-sky-600 shadow-2xs">
                                                <Landmark className="h-5 w-5" strokeWidth={2.2} />
                                            </div>
                                            <div>
                                                <h2 className="text-base sm:text-lg font-extrabold text-[#0B1E3D] tracking-tight">
                                                    Bank Details
                                                </h2>
                                                <p className="text-xs sm:text-sm leading-6 text-slate-500">
                                                    Provide your bank account details for payouts.
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 px-1 sm:px-3">
                                        {/* Account Holder Name */}
                                        <FormInputFields
                                            label="Account Holder Name"
                                            name="accountHolderName"
                                            value={formData.accountHolderName}
                                            onChange={handleChange}
                                            required
                                        />

                                        {/* Bank Name */}
                                        <FormInputFields
                                            label="Bank Name"
                                            name="bankName"
                                            value={formData.bankName}
                                            onChange={handleChange}
                                            required
                                        />

                                        {/* IBAN Number */}
                                        <FormInputFields
                                            label="IBAN Number"
                                            name="ibanNumber"
                                            value={formData.ibanNumber}
                                            onChange={handleChange}
                                            required
                                        />

                                        {/* Account Number */}
                                        <FormInputFields
                                            label="Account Number"
                                            name="accountNumber"
                                            value={formData.accountNumber}
                                            onChange={handleChange}
                                            required
                                        />

                                        {/* Swift Code */}
                                        <FormInputFields
                                            label="Swift Code"
                                            name="swiftCode"
                                            value={formData.swiftCode}
                                            onChange={handleChange}
                                            required
                                        />

                                        {/* Currency */}
                                        <FormInputFields
                                            label="Currency"
                                            type="select"
                                            name="currency"
                                            value={formData.currency}
                                            onChange={handleChange}
                                            required
                                            options={[
                                                { label: "AED - UAE Dirham", value: "aed_uae_dirham" },
                                            ]}
                                        />
                                    </div>
                                </motion.div>
                            )}

                            {currentStep === 5 && (
                                <motion.div
                                    key="seller-step-5"
                                    initial={{ opacity: 0, y: 12 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -8 }}
                                    transition={{ type: "spring", stiffness: 260, damping: 24 }}
                                >
                                    {/* Step Header */}
                                    <div className="my-6 sm:my-8">
                                        <div className="flex items-start gap-3.5 sm:gap-4">
                                            <div className="flex h-11 w-11 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 shadow-2xs">
                                                <FileCheck2 className="h-5 w-5" strokeWidth={2.2} />
                                            </div>
                                            <div>
                                                <h2 className="text-base sm:text-lg font-extrabold text-[#0B1E3D] tracking-tight">
                                                    Documents Upload
                                                </h2>
                                                <p className="text-xs sm:text-sm leading-6 text-slate-500">
                                                    Upload required documents to verify your business.
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="space-y-4 px-1 sm:px-3">
                                        {documentList.map((doc) => {
                                            const selectedFile = formData[doc.key];
                                            const savedFileUrl = savedDocuments?.[doc.key];
                                            const isUploaded = Boolean(selectedFile || savedFileUrl);

                                            return (
                                                <motion.div
                                                    key={doc.key}
                                                    whileHover={{ y: -2 }}
                                                    transition={{ type: "spring", stiffness: 300, damping: 24 }}
                                                    className={`flex flex-col md:flex-row md:items-center justify-between gap-4 rounded-2xl p-4 sm:p-5 transition-all duration-200 ${isUploaded
                                                        ? "bg-emerald-50/30 shadow-[0_10px_24px_-12px_rgba(16,185,129,0.22)]"
                                                        : "bg-slate-50/90 hover:bg-slate-50 shadow-2xs hover:shadow-[0_10px_24px_-12px_rgba(11,30,61,0.12)]"
                                                        }`}
                                                >
                                                    <div className="flex items-start gap-3.5 sm:gap-4 min-w-0">
                                                        <div
                                                            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl shadow-2xs transition-colors ${isUploaded
                                                                ? "bg-emerald-50 text-emerald-600 border border-emerald-100"
                                                                : "bg-white text-[#0B1E3D]"
                                                                }`}
                                                        >
                                                            <FileImage className="h-5 w-5" strokeWidth={2} />
                                                        </div>

                                                        <div className="min-w-0">
                                                            <div className="flex flex-wrap items-center gap-2">
                                                                <h4 className="text-xs sm:text-sm font-bold text-[#0B1E3D]">
                                                                    {doc.title}
                                                                    {doc.required && (
                                                                        <span className="ml-1 text-[#D97706]">*</span>
                                                                    )}
                                                                </h4>
                                                                {isUploaded && (
                                                                    <span className="inline-flex items-center rounded-full bg-emerald-100/90 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700">
                                                                        Uploaded
                                                                    </span>
                                                                )}
                                                            </div>

                                                            <p className="mt-1 text-xs leading-relaxed text-slate-500">
                                                                {doc.description}
                                                            </p>

                                                            {isUploaded && (
                                                                <p className="mt-2 text-xs font-bold text-emerald-700 break-all">
                                                                    ✓ {selectedFile?.name || "Already uploaded"}
                                                                </p>
                                                            )}
                                                        </div>
                                                    </div>

                                                    <div className="flex flex-wrap sm:flex-nowrap items-center justify-between md:justify-end gap-3 shrink-0 pt-1 md:pt-0">
                                                        <span className="text-[11px] font-medium text-slate-400 whitespace-nowrap">
                                                            JPG, PNG, PDF (Max 5MB)
                                                        </span>

                                                        <label className="cursor-pointer shrink-0">
                                                            <input
                                                                type="file"
                                                                accept=".jpg,.jpeg,.png,.pdf"
                                                                hidden
                                                                onChange={(e) => handleFileUpload(doc.key, e.target.files[0])}
                                                            />

                                                            <motion.div
                                                                whileHover={{ scale: 1.02 }}
                                                                whileTap={{ scale: 0.98 }}
                                                                className={`flex py-2.5 px-4 items-center justify-center gap-2 rounded-xl text-xs font-bold transition-all duration-200 shadow-2xs ${isUploaded
                                                                    ? "bg-white hover:bg-amber-50 text-[#0B1E3D] hover:text-[#D97706]"
                                                                    : "bg-linear-to-r from-[#D97706] to-[#B45309] hover:from-[#c26805] hover:to-[#9a4407] text-white shadow-md shadow-[#D97706]/20"
                                                                    }`}
                                                            >
                                                                <Upload size={14} strokeWidth={2.4} />
                                                                <span>{isUploaded ? "Replace File" : "Upload File"}</span>
                                                            </motion.div>
                                                        </label>
                                                    </div>
                                                </motion.div>
                                            );
                                        })}
                                    </div>
                                </motion.div>
                            )}

                            {currentStep === 6 && (
                                <motion.div
                                    key="seller-step-6"
                                    initial={{ opacity: 0, y: 12 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -8 }}
                                    transition={{ type: "spring", stiffness: 260, damping: 24 }}
                                >
                                    {/* Step Header */}
                                    <div className="my-6 sm:my-8">
                                        <div className="flex items-start gap-3.5 sm:gap-4">
                                            <div className="flex h-11 w-11 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-2xl bg-green-50 text-green-600 shadow-2xs">
                                                <ShieldCheck className="h-5 w-5" strokeWidth={2.2} />
                                            </div>
                                            <div>
                                                <h2 className="text-base sm:text-lg font-extrabold text-[#0B1E3D] tracking-tight">
                                                    Verification
                                                </h2>
                                                <p className="text-xs sm:text-sm leading-6 text-slate-500">
                                                    Verify your phone number and email address to continue.
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="px-1 sm:px-3">
                                        {alreadyVerified ? (
                                            <div className="rounded-2xl bg-emerald-50/85 p-5 sm:p-6 text-center shadow-[0_12px_28px_-12px_rgba(16,185,129,0.2)]">
                                                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100/90 px-3 py-1 text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-emerald-800 mb-2">
                                                    <span>✓ Verified</span>
                                                </span>
                                                <p className="text-xs sm:text-sm font-extrabold text-emerald-900">
                                                    Email and phone already verified
                                                </p>
                                                <p className="mt-1 text-xs sm:text-sm text-emerald-700/90">
                                                    You can continue to review and submit your registration.
                                                </p>
                                            </div>
                                        ) : !otpRequested ? (
                                            <div className="rounded-2xl bg-slate-50/90 py-10 px-5 text-center shadow-2xs">
                                                <p className="text-xs sm:text-sm font-bold text-[#0B1E3D] mb-1">
                                                    Ready to verify your contact details?
                                                </p>
                                                <p className="text-xs text-slate-500 max-w-md mx-auto mb-5 leading-relaxed">
                                                    We&apos;ll send one-time verification codes to your registered email address and UAE phone number.
                                                </p>
                                                <motion.button
                                                    type="button"
                                                    whileHover={{ scale: 1.02, y: -1 }}
                                                    whileTap={{ scale: 0.98 }}
                                                    onClick={handleSendOtp}
                                                    disabled={sendOtpPending}
                                                    className="inline-flex items-center justify-center rounded-xl bg-linear-to-r from-[#D97706] to-[#B45309] hover:from-[#c26805] hover:to-[#9a4407] disabled:opacity-60 px-6 py-3 text-xs sm:text-sm font-bold text-white shadow-lg shadow-[#D97706]/20 transition-all duration-200 cursor-pointer disabled:cursor-not-allowed"
                                                >
                                                    {sendOtpPending ? "Sending..." : "Send OTP"}
                                                </motion.button>
                                            </div>
                                        ) : (
                                            <div className="space-y-4 sm:space-y-5">
                                                {verificationList.map((item) => {
                                                    const Icon = item.icon;

                                                    return (
                                                        <motion.div
                                                            key={item.key}
                                                            whileHover={{ y: -2 }}
                                                            transition={{ type: "spring", stiffness: 300, damping: 24 }}
                                                            className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 rounded-2xl bg-slate-50/90 p-4 sm:p-5 shadow-2xs hover:shadow-[0_12px_28px_-12px_rgba(11,30,61,0.12)] transition-all duration-200"
                                                        >
                                                            <div className="flex items-start gap-3.5 sm:gap-4 min-w-0">
                                                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-[#D97706] shadow-2xs">
                                                                    <Icon size={18} strokeWidth={2.2} />
                                                                </div>

                                                                <div className="min-w-0">
                                                                    <h4 className="text-xs sm:text-sm font-extrabold text-[#0B1E3D]">
                                                                        {item.title}
                                                                    </h4>

                                                                    <p className="mt-1 text-xs text-slate-500 leading-relaxed">
                                                                        {item.description}
                                                                    </p>

                                                                    <div className="mt-2.5 flex flex-wrap items-center gap-2.5">
                                                                        <span className="rounded-lg bg-white px-2.5 py-1 text-xs font-bold text-[#0B1E3D] shadow-2xs break-all">
                                                                            {item.value}
                                                                        </span>

                                                                        <button
                                                                            type="button"
                                                                            onClick={() => setCurrentStep(1)}
                                                                            className="text-xs font-bold text-[#D97706] hover:text-[#B45309] hover:underline cursor-pointer"
                                                                        >
                                                                            Edit
                                                                        </button>
                                                                    </div>
                                                                </div>
                                                            </div>

                                                            <div className="flex flex-col items-start lg:items-end shrink-0">
                                                                <span className="mb-2 text-[11px] font-bold uppercase tracking-wider text-[#0B1E3D]">
                                                                    Enter OTP <span className="text-[#D97706]">*</span>
                                                                </span>

                                                                <div className="flex flex-wrap gap-1.5 sm:gap-2">
                                                                    {otpData[item.key].map((digit, index) => (
                                                                        <input
                                                                            key={index}
                                                                            id={`${item.key}-${index}`}
                                                                            type="text"
                                                                            inputMode="numeric"
                                                                            maxLength={1}
                                                                            value={digit}
                                                                            onChange={(e) =>
                                                                                handleOtpChange(
                                                                                    item.key,
                                                                                    index,
                                                                                    e.target.value
                                                                                )
                                                                            }
                                                                            className="h-10 w-9 sm:h-11 sm:w-11 rounded-xl bg-white focus:bg-amber-50/40 border border-amber-200 text-center text-sm sm:text-base font-extrabold text-[#0B1E3D] shadow-2xs outline-none transition-all"
                                                                        />
                                                                    ))}
                                                                </div>
                                                            </div>
                                                        </motion.div>
                                                    );
                                                })}
                                            </div>
                                        )}
                                    </div>
                                </motion.div>
                            )}

                            {currentStep === 7 && (
                                <motion.div
                                    key="seller-step-7"
                                    initial={{ opacity: 0, y: 12 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -8 }}
                                    transition={{ type: "spring", stiffness: 260, damping: 24 }}
                                >
                                    {/* Step Header */}
                                    <div className="my-6 sm:my-8">
                                        <div className="flex items-start gap-3.5 sm:gap-4">
                                            <div className="flex h-11 w-11 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-2xl bg-[#D97706]/10 text-[#D97706] shadow-2xs">
                                                <ClipboardCheck className="h-5 w-5" strokeWidth={2.2} />
                                            </div>
                                            <div>
                                                <h2 className="text-base sm:text-lg font-extrabold text-[#0B1E3D] tracking-tight">
                                                    Review & Submit
                                                </h2>
                                                <p className="text-xs sm:text-sm leading-6 text-slate-500">
                                                    Please review your details before submitting your registration
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Summary Cards */}
                                    <motion.div
                                        initial="hidden"
                                        animate="visible"
                                        variants={{
                                            hidden: { opacity: 0 },
                                            visible: {
                                                opacity: 1,
                                                transition: { staggerChildren: 0.06, delayChildren: 0.04 },
                                            },
                                        }}
                                        className="grid grid-cols-1 xl:grid-cols-2 gap-4 sm:gap-5 px-1 sm:px-3"
                                    >
                                        {/* Basic Information */}
                                        <SummaryCard
                                            step={1}
                                            icon={<UserRound size={18} className="text-[#8B5CF6]" />}
                                            iconBg="bg-violet-50"
                                            title="Basic Information"
                                        >
                                            <SummaryRow label="Full Name" value={formData.fullName} />
                                            <SummaryRow label="Email" value={formData.email} />
                                            <SummaryRow
                                                label="Phone"
                                                value={`${formData.countryCode} ${formData.phone}`}
                                            />
                                        </SummaryCard>

                                        {/* Business */}
                                        <SummaryCard
                                            step={2}
                                            icon={<Building2 size={18} className="text-[#F97316]" />}
                                            iconBg="bg-orange-50"
                                            title="Business Information"
                                        >
                                            <SummaryRow label="Business Name" value={formData.businessName} />
                                            <SummaryRow label="Business Type" value={displayLabel(formData.businessType)} />
                                            <SummaryRow label="Trade License No." value={formData.licenseNumber} />
                                            <SummaryRow label="Years in Business" value={displayLabel(formData.businessYear)} />
                                        </SummaryCard>

                                        {/* Address */}
                                        <SummaryCard
                                            step={3}
                                            icon={<MapPinned size={18} className="text-green-600" />}
                                            iconBg="bg-green-50"
                                            title="Address Information"
                                        >
                                            <SummaryRow label="Country" value={displayLabel(formData.country)} />
                                            <SummaryRow label="Emirate" value={displayLabel(formData.emirate)} />
                                            <SummaryRow label="City" value={formData.city} />
                                            <SummaryRow label="Address" value={formData.streetAddress} />
                                        </SummaryCard>

                                        {/* Bank */}
                                        <SummaryCard
                                            step={4}
                                            icon={<Landmark size={18} className="text-sky-600" />}
                                            iconBg="bg-sky-50"
                                            title="Bank Details"
                                        >
                                            <SummaryRow label="Bank Name" value={formData.bankName} />
                                            <SummaryRow label="Account Number" value={formData.accountNumber} />
                                            <SummaryRow label="IBAN" value={formData.ibanNumber} />
                                            <SummaryRow label="Currency" value={displayLabel(formData.currency)} />
                                        </SummaryCard>

                                        {/* Documents */}
                                        <SummaryCard
                                            step={5}
                                            icon={<FileCheck2 size={18} className="text-amber-600" />}
                                            iconBg="bg-amber-50"
                                            title="Documents Upload"
                                        >
                                            <SummaryRow
                                                label="Trade License"
                                                value={
                                                    formData.tradeLicense || savedDocuments.tradeLicense
                                                        ? "Uploaded"
                                                        : "Pending"
                                                }
                                                success={!!formData.tradeLicense}
                                            />

                                            <SummaryRow
                                                label="Emirates ID / Passport"
                                                value={
                                                    formData.emiratesId || savedDocuments.emiratesId
                                                        ? "Uploaded"
                                                        : "Pending"
                                                }
                                                success={!!formData.emiratesId}
                                            />

                                            <SummaryRow
                                                label="Bank Statement"
                                                value={
                                                    formData.bankStatement || savedDocuments.bankStatement
                                                        ? "Uploaded"
                                                        : "Pending"
                                                }
                                                success={!!formData.bankStatement}
                                            />

                                            <SummaryRow
                                                label="VAT Certificate"
                                                value={
                                                    formData.vatCertificate || savedDocuments.vatCertificate
                                                        ? "Uploaded"
                                                        : "Pending"
                                                }
                                                success={!!formData.vatCertificate}
                                            />
                                        </SummaryCard>

                                        {/* Verification */}
                                        <SummaryCard
                                            step={6}
                                            icon={<ShieldCheck size={18} className="text-indigo-600" />}
                                            iconBg="bg-indigo-50"
                                            title="Verification"
                                        >
                                            <SummaryRow
                                                label="Phone"
                                                value={`Verified (${formData.countryCode} ${formData.phone})`}
                                                success
                                            />

                                            <SummaryRow
                                                label="Email"
                                                value={`Verified (${formData.email})`}
                                                success
                                            />
                                        </SummaryCard>
                                    </motion.div>
                                </motion.div>
                            )}

                            {/* extra alerts */}
                            <div className="px-1 sm:px-3 mt-6 sm:mt-8">
                                <AnimatePresence mode="wait">
                                    {currentStep === 4 && (
                                        <motion.div
                                            key="alert-step-4"
                                            initial={{ opacity: 0, y: 8 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: -6 }}
                                            transition={{ duration: 0.2, ease: "easeOut" }}
                                            className="flex items-start sm:items-center gap-3 px-4 py-3 bg-slate-50/95 rounded-2xl text-slate-600 text-xs shadow-2xs"
                                        >
                                            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-[#D97706]">
                                                <Info className="w-4 h-4" />
                                            </div>
                                            <p className="leading-relaxed font-medium">
                                                Ensure your bank details are correct. Incorrect details may cause delays in payouts.
                                            </p>
                                        </motion.div>
                                    )}

                                    {currentStep === 5 && (
                                        <motion.div
                                            key="alert-step-5"
                                            initial={{ opacity: 0, y: 8 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: -6 }}
                                            transition={{ duration: 0.2, ease: "easeOut" }}
                                            className="flex items-start sm:items-center gap-3 px-4 py-3 bg-slate-50/95 rounded-2xl text-slate-600 text-xs shadow-2xs"
                                        >
                                            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-[#D97706]">
                                                <Info className="w-4 h-4" />
                                            </div>
                                            <p className="leading-relaxed font-medium">
                                                Accepted formats: JPG, PNG, PDF (Max file size: 5MB per document), Ensure all documents are clear and valid.
                                            </p>
                                        </motion.div>
                                    )}

                                    {currentStep === 6 && (
                                        <motion.div
                                            key="alert-step-6"
                                            initial={{ opacity: 0, y: 8 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: -6 }}
                                            transition={{ duration: 0.2, ease: "easeOut" }}
                                            className="flex items-start sm:items-center gap-3 px-4 py-3 bg-slate-50/95 rounded-2xl text-slate-600 text-xs shadow-2xs"
                                        >
                                            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-[#D97706]">
                                                <Info className="w-4 h-4" />
                                            </div>
                                            <p className="leading-relaxed font-medium">
                                                Once verified, you can review your details and submit your registration.
                                            </p>
                                        </motion.div>
                                    )}

                                    {currentStep === 7 && (
                                        <motion.div
                                            key="alert-step-7"
                                            initial={{ opacity: 0, y: 8 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: -6 }}
                                            transition={{ duration: 0.2, ease: "easeOut" }}
                                            className="flex items-start sm:items-center gap-3 px-4 py-3 bg-slate-50/95 rounded-2xl text-slate-600 text-xs shadow-2xs"
                                        >
                                            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-[#D97706]">
                                                <Info className="w-4 h-4" />
                                            </div>
                                            <p className="leading-relaxed font-medium">
                                                By submitting, you agree to our{" "}
                                                <span className="font-bold text-[#D97706] hover:underline cursor-pointer">
                                                    Terms &amp; Conditions
                                                </span>{" "}
                                                and{" "}
                                                <span className="font-bold text-[#D97706] hover:underline cursor-pointer">
                                                    Privacy Policy
                                                </span>
                                                .
                                            </p>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>

                            {/* footer btns */}
                            <div className="mt-8 sm:mt-10 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-4 sm:pt-6 px-1 sm:px-3">
                                <motion.button
                                    type="button"
                                    whileHover={{ x: -2 }}
                                    whileTap={{ scale: 0.98 }}
                                    onClick={handleBack}
                                    className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-slate-100/90 hover:bg-slate-200/75 px-6 text-xs sm:text-sm font-bold text-[#0B1E3D] shadow-2xs transition-all duration-200 cursor-pointer"
                                >
                                    <ArrowLeft size={16} strokeWidth={2.2} />
                                    <span>Back</span>
                                </motion.button>

                                {(currentStep === 1 ||
                                    currentStep === 2 ||
                                    currentStep === 3 ||
                                    currentStep === 4 ||
                                    currentStep === 5 ||
                                    currentStep === 6) && (
                                        <motion.button
                                            type="button"
                                            whileHover={{ scale: isContinuePending ? 1 : 1.02, y: isContinuePending ? 0 : -1 }}
                                            whileTap={{ scale: isContinuePending ? 1 : 0.98 }}
                                            onClick={handleNext}
                                            disabled={isContinuePending}
                                            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-linear-to-r from-[#D97706] to-[#B45309] hover:from-[#c26805] hover:to-[#9a4407] px-7 sm:px-8 text-xs sm:text-sm font-bold text-white shadow-lg shadow-[#D97706]/20 transition-all duration-200 cursor-pointer disabled:cursor-not-allowed disabled:opacity-60"
                                        >
                                            {isContinuePending ? (
                                                <>
                                                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                                                    <span>Processing...</span>
                                                </>
                                            ) : (
                                                <>
                                                    <span>Continue</span>
                                                    <ArrowRight size={16} strokeWidth={2.2} />
                                                </>
                                            )}
                                        </motion.button>
                                    )}

                                {currentStep === 7 && (
                                    <motion.button
                                        type="button"
                                        whileHover={{ scale: step7Pending ? 1 : 1.02, y: step7Pending ? 0 : -1 }}
                                        whileTap={{ scale: step7Pending ? 1 : 0.98 }}
                                        onClick={handleSubmit}
                                        disabled={step7Pending}
                                        className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-linear-to-r from-[#D97706] to-[#B45309] hover:from-[#c26805] hover:to-[#9a4407] px-7 sm:px-8 text-xs sm:text-sm font-bold text-white shadow-lg shadow-[#D97706]/20 transition-all duration-200 cursor-pointer disabled:cursor-not-allowed disabled:opacity-60"
                                    >
                                        {step7Pending ? (
                                            <>
                                                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                                                <span>Submitting...</span>
                                            </>
                                        ) : (
                                            <>
                                                <span>Submit Registration</span>
                                                <ArrowRight size={16} strokeWidth={2.2} />
                                            </>
                                        )}
                                    </motion.button>
                                )}
                            </div>
                        </div>

                    </motion.div>
                </div>
            </div >

            {/* success modal */}
            <AnimatePresence>
                {showSuccessModal && (
                    <motion.div
                        key="seller-success-modal-backdrop"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        onClick={() => setShowSuccessModal(false)}
                        className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1E3D]/45 backdrop-blur-sm p-4"
                    >
                        <motion.div
                            key="seller-success-modal-card"
                            initial={{ opacity: 0, scale: 0.94, y: 16 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.96, y: 12 }}
                            transition={{ type: "spring", stiffness: 300, damping: 24 }}
                            onClick={(e) => e.stopPropagation()}
                            className="relative w-full max-w-md max-h-[90vh] overflow-y-auto rounded-3xl bg-white shadow-[0_24px_60px_-15px_rgba(11,30,61,0.3)]"
                        >
                            {/* Close */}
                            <button
                                type="button"
                                onClick={() => setShowSuccessModal(false)}
                                className="absolute right-4 top-4 z-10 flex h-8 w-8 items-center justify-center rounded-xl bg-slate-100/80 text-slate-500 transition hover:bg-slate-200/70 hover:text-[#0B1E3D] cursor-pointer"
                            >
                                <X size={16} strokeWidth={2.2} />
                            </button>

                            <div className="px-6 py-6 text-center">
                                {/* Success Icon */}
                                <div className="relative mx-auto mb-3.5 flex h-16 w-16 items-center justify-center">
                                    <motion.div
                                        animate={{ scale: [1, 1.12, 1], opacity: [0.65, 0.95, 0.65] }}
                                        transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
                                        className="absolute inset-0 rounded-full bg-emerald-100/90"
                                    />
                                    <motion.div
                                        initial={{ scale: 0.6, opacity: 0 }}
                                        animate={{ scale: 1, opacity: 1 }}
                                        transition={{ type: "spring", stiffness: 360, damping: 20, delay: 0.08 }}
                                        className="relative flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500 shadow-lg shadow-emerald-500/30"
                                    >
                                        <Check size={24} strokeWidth={3} className="text-white" />
                                    </motion.div>
                                </div>

                                {/* Heading */}
                                <h2 className="text-lg font-extrabold text-[#0B1E3D] tracking-tight">
                                    Application Submitted Successfully
                                </h2>

                                <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
                                    Thank you for registering with{" "}
                                    <span className="font-bold text-[#0B1E3D]">BidDrive</span>.
                                    Your seller application has been submitted successfully.
                                </p>

                                {/* Approval Card */}
                                <div className="mt-4 rounded-2xl bg-amber-50/85 p-3.5 text-left shadow-2xs">
                                    <div className="flex items-start gap-3">
                                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-[#D97706] shadow-2xs">
                                            <Clock3 size={16} strokeWidth={2.2} />
                                        </div>

                                        <div className="flex-1 min-w-0">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <h4 className="text-xs font-bold text-[#0B1E3D]">
                                                    Pending Admin Approval
                                                </h4>

                                                <span className="rounded-full bg-amber-100/90 px-2.5 py-0.5 text-[10px] font-bold text-[#B45309]">
                                                    Pending
                                                </span>
                                            </div>

                                            <p className="mt-1 text-[11px] leading-relaxed text-slate-600">
                                                Our team will review your business information, uploaded documents and bank details.
                                            </p>

                                            <p className="mt-1 text-[11px] leading-relaxed text-slate-600">
                                                Once approved, you&apos;ll receive an email notification and can access your Seller Dashboard.
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                {/* Timeline */}
                                <div className="mt-3 rounded-2xl bg-slate-50/90 px-3.5 py-2.5 shadow-2xs">
                                    <div className="flex items-center justify-center gap-2">
                                        <Clock3 size={14} className="text-[#D97706] shrink-0" />
                                        <p className="text-xs text-slate-600">
                                            Estimated review time:
                                            <span className="ml-1 font-bold text-[#0B1E3D]">
                                                1–2 Business Days
                                            </span>
                                        </p>
                                    </div>
                                </div>

                                {/* Buttons */}
                                <div className="mt-4 space-y-2">
                                    <motion.button
                                        type="button"
                                        whileHover={{ scale: 1.015, y: -1 }}
                                        whileTap={{ scale: 0.985 }}
                                        onClick={() => navigate("/")}
                                        className="w-full rounded-xl bg-linear-to-r from-[#D97706] to-[#B45309] hover:from-[#c26805] hover:to-[#9a4407] py-2.5 text-xs font-bold text-white shadow-lg shadow-[#D97706]/20 transition-all duration-200 cursor-pointer"
                                    >
                                        Back to Home
                                    </motion.button>

                                    <button
                                        type="button"
                                        onClick={() => {
                                            setShowSuccessModal(false);
                                            setCurrentStep(1);
                                        }}
                                        className="w-full rounded-xl bg-slate-100/90 hover:bg-slate-200/75 py-2.5 text-xs font-bold text-[#0B1E3D] shadow-2xs transition-colors duration-200 cursor-pointer"
                                    >
                                        Close
                                    </button>
                                </div>

                                {/* Footer */}
                                <p className="mt-4 text-[11px] text-slate-500">
                                    Need assistance?
                                    <button
                                        type="button"
                                        className="ml-1 font-bold text-[#D97706] hover:text-[#B45309] hover:underline cursor-pointer"
                                    >
                                        Contact Support
                                    </button>
                                </p>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    )
}

export default SellerRegistration;