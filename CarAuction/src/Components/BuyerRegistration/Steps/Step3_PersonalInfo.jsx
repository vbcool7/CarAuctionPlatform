
import React, { useState } from 'react';
import DatePicker from 'react-datepicker';
import "react-datepicker/dist/react-datepicker.css";
import { toast } from "react-toastify";
import { Calendar, User, Building2, Briefcase, ArrowLeft, ArrowRight, ChevronDown, Lock } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

import useBuyerRegFormStore from '../../../store/useBuyerRegFormStore';

function Step3_PersonalInfo({ onBack, onNext }) {

  const { formData, setField } = useBuyerRegFormStore();
  const [isOpen, setIsOpen] = useState(false);
  const [isEmirateOpen, setIsEmirateOpen] = useState(false);
  const [isCountryOpen, setIsCountryOpen] = useState(false);

  const emirates = [
    { label: "Abu Dhabi", value: "abu_dhabi" },
    { label: "Dubai", value: "dubai" },
    { label: "Sharjah", value: "sharjah" },
    { label: "Ajman", value: "ajman" },
    { label: "Umm Al Quwain", value: "umm_al_quwain" },
    { label: "Ras Al Khaimah", value: "ras_al_khaimah" },
    { label: "Fujairah", value: "fujairah" }
  ];

  const nationalityOptions = ["Emirati"];
  const countries = [
    { label: "United Arab Emirates", value: "united_arab_emirates" }
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setField(name, value);
  };

  const handleDateChange = (date) => {
    if (date) {
      setField("dob", date);
    }
  };
  // submit
  const handleSubmit = (e) => {
    e.preventDefault();

    if (!formData.dob) return toast.error("Date Of Birth is required");
    const age = Math.floor((new Date() - new Date(formData.dob)) / (365.25 * 24 * 60 * 60 * 1000));
    if (age < 18) return toast.error("You must be at least 18 years old to register");

    if (!formData.country) return toast.error("Please select country");

    if (!formData.emirate) {
      return toast.error("Please select emirate");
    }

    if (!formData.city) return toast.error("City is required");
    if (!formData.address) return toast.error("Address is required");

    if (['dealer', 'business'].includes(formData.buyerType)) {
      if (!formData.companyName) return toast.error("Company Name is required");
      if (!formData.registrationNumber) return toast.error("Registration Number is required");
    }

    onNext();
  };

  return (
    <section className="w-full py-6 sm:py-10">
    <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 260, damping: 24 }}
        className="bg-white p-5 sm:p-8 lg:p-10 rounded-2xl sm:rounded-3xl shadow-[0_14px_38px_-12px_rgba(11,30,61,0.12)]"
    >
        {/* Basic Details Heading */}
        <div className="mb-5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-[#B45309] shadow-2xs mb-2">
                <span className="h-1.5 w-1.5 rounded-full bg-[#D97706]" />
                <span>Profile &amp; Location</span>
            </span>
            <h2 className="text-lg sm:text-xl font-extrabold text-[#0B1E3D] tracking-tight">
                Basic <span className="text-[#D97706]">Details</span>
            </h2>
        </div>

        {/* Basic Details Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 mb-6">

            {/* Date of Birth */}
            <div>
                <label className="block text-[11px] font-bold text-[#0B1E3D] uppercase tracking-wider mb-1.5">
                    Date of Birth <span className="text-[#D97706]">*</span>
                </label>
                <div className="relative group">
                    <Calendar
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-[#D97706] transition-colors pointer-events-none z-10"
                        size={17}
                    />
                    <DatePicker
                        selected={formData.dob ? new Date(formData.dob) : null}
                        onChange={(date) => handleDateChange(date)}
                        maxDate={new Date()}
                        placeholderText="dd/mm/yyyy"
                        wrapperClassName="w-full"
                        className="w-full pl-10 pr-4 py-3 bg-slate-50/90 rounded-xl outline-none focus:bg-white focus:ring-4 focus:ring-amber-500/15 shadow-2xs transition-all duration-200 text-xs sm:text-sm text-[#0B1E3D] placeholder-slate-400 font-medium"
                        calendarClassName="shadow-xl border-none rounded-2xl"
                    />
                </div>
            </div>

            {/* Nationality */}
            <div className="relative w-full">
                <label className="block text-[11px] font-bold text-[#0B1E3D] uppercase tracking-wider mb-1.5">
                    Nationality
                </label>

                <button
                    type="button"
                    onClick={() => setIsOpen(!isOpen)}
                    className={`w-full flex items-center justify-between px-4 py-3 rounded-xl cursor-pointer transition-all duration-200 text-left text-xs sm:text-sm font-medium shadow-2xs ${
                        isOpen
                            ? "bg-white ring-4 ring-amber-500/15 text-[#0B1E3D]"
                            : "bg-slate-50/90 hover:bg-slate-100/80 text-[#0B1E3D]"
                    }`}
                >
                    <span className={!formData.nationality ? "text-slate-400" : "text-[#0B1E3D]"}>
                        {formData.nationality || "Select Nationality"}
                    </span>
                    <ChevronDown
                        size={17}
                        className={`text-slate-400 shrink-0 transition-transform duration-200 ${
                            isOpen ? "rotate-180 text-[#D97706]" : ""
                        }`}
                    />
                </button>

                <AnimatePresence>
                    {isOpen && (
                        <motion.div
                            initial={{ opacity: 0, y: 6, scale: 0.98 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 4, scale: 0.98 }}
                            transition={{ duration: 0.16 }}
                            className="absolute z-20 w-full mt-2 bg-white rounded-2xl shadow-[0_18px_40px_-10px_rgba(11,30,61,0.18)] overflow-hidden py-1 max-h-60 overflow-y-auto"
                        >
                            {nationalityOptions.map((option) => (
                                <button
                                    key={option}
                                    type="button"
                                    onClick={() => {
                                        setField("nationality", option);
                                        setIsOpen(false);
                                    }}
                                    className="w-full text-left px-4 py-2.5 text-xs sm:text-sm font-medium text-slate-700 hover:bg-amber-50 hover:text-[#D97706] cursor-pointer transition-colors"
                                >
                                    {option}
                                </button>
                            ))}
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Country */}
            <div className="relative w-full">
                <label className="block text-[11px] font-bold text-[#0B1E3D] uppercase tracking-wider mb-1.5">
                    Country <span className="text-[#D97706]">*</span>
                </label>

                <button
                    type="button"
                    onClick={() => setIsCountryOpen(!isCountryOpen)}
                    className={`w-full flex items-center justify-between px-4 py-3 rounded-xl cursor-pointer transition-all duration-200 text-left text-xs sm:text-sm font-medium shadow-2xs ${
                        isCountryOpen
                            ? "bg-white ring-4 ring-amber-500/15 text-[#0B1E3D]"
                            : "bg-slate-50/90 hover:bg-slate-100/80 text-[#0B1E3D]"
                    }`}
                >
                    <span className={!formData.country ? "text-slate-400" : "text-[#0B1E3D]"}>
                        {formData.country === "united_arab_emirates"
                            ? "United Arab Emirates"
                            : "Select Country"}
                    </span>
                    <ChevronDown
                        size={17}
                        className={`text-slate-400 shrink-0 transition-transform duration-200 ${
                            isCountryOpen ? "rotate-180 text-[#D97706]" : ""
                        }`}
                    />
                </button>

                <AnimatePresence>
                    {isCountryOpen && (
                        <motion.div
                            initial={{ opacity: 0, y: 6, scale: 0.98 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 4, scale: 0.98 }}
                            transition={{ duration: 0.16 }}
                            className="absolute z-20 w-full mt-2 bg-white rounded-2xl shadow-[0_18px_40px_-10px_rgba(11,30,61,0.18)] overflow-hidden py-1 max-h-60 overflow-y-auto"
                        >
                            {countries.map((option) => (
                                <button
                                    key={option.value}
                                    type="button"
                                    onClick={() => {
                                        setField("country", option.value);
                                        setIsCountryOpen(false);
                                    }}
                                    className="w-full text-left px-4 py-2.5 text-xs sm:text-sm font-medium text-slate-700 hover:bg-amber-50 hover:text-[#D97706] cursor-pointer transition-colors"
                                >
                                    {option.label}
                                </button>
                            ))}
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Emirate */}
            <div className="relative w-full">
                <label className="block text-[11px] font-bold text-[#0B1E3D] uppercase tracking-wider mb-1.5">
                    Emirate <span className="text-[#D97706]">*</span>
                </label>

                <button
                    type="button"
                    onClick={() => setIsEmirateOpen(!isEmirateOpen)}
                    className={`w-full flex items-center justify-between px-4 py-3 rounded-xl cursor-pointer transition-all duration-200 text-left text-xs sm:text-sm font-medium shadow-2xs ${
                        isEmirateOpen
                            ? "bg-white ring-4 ring-amber-500/15 text-[#0B1E3D]"
                            : "bg-slate-50/90 hover:bg-slate-100/80 text-[#0B1E3D]"
                    }`}
                >
                    <span className={!formData.emirate ? "text-slate-400" : "text-[#0B1E3D]"}>
                        {formData.emirate
                            ? emirates.find((item) => item.value === formData.emirate)?.label
                            : "Select Emirate"}
                    </span>
                    <ChevronDown
                        size={17}
                        className={`text-slate-400 shrink-0 transition-transform duration-200 ${
                            isEmirateOpen ? "rotate-180 text-[#D97706]" : ""
                        }`}
                    />
                </button>

                <AnimatePresence>
                    {isEmirateOpen && (
                        <motion.div
                            initial={{ opacity: 0, y: 6, scale: 0.98 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 4, scale: 0.98 }}
                            transition={{ duration: 0.16 }}
                            className="absolute z-20 w-full mt-2 bg-white rounded-2xl shadow-[0_18px_40px_-10px_rgba(11,30,61,0.18)] overflow-hidden py-1 max-h-60 overflow-y-auto"
                        >
                            {emirates.map((option) => (
                                <button
                                    key={option.value}
                                    type="button"
                                    onClick={() => {
                                        setField("emirate", option.value);
                                        setIsEmirateOpen(false);
                                    }}
                                    className="w-full text-left px-4 py-2.5 text-xs sm:text-sm font-medium text-slate-700 hover:bg-amber-50 hover:text-[#D97706] cursor-pointer transition-colors"
                                >
                                    {option.label}
                                </button>
                            ))}
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* City */}
            <div>
                <label className="block text-[11px] font-bold text-[#0B1E3D] uppercase tracking-wider mb-1.5">
                    City <span className="text-[#D97706]">*</span>
                </label>
                <input
                    type="text"
                    name="city"
                    value={formData.city}
                    onChange={handleChange}
                    placeholder="Enter your city"
                    className="w-full px-4 py-3 bg-slate-50/90 rounded-xl focus:bg-white focus:ring-4 focus:ring-amber-500/15 shadow-2xs outline-none transition-all duration-200 text-xs sm:text-sm text-[#0B1E3D] placeholder-slate-400 font-medium"
                />
            </div>

            {/* Address */}
            <div>
                <label className="block text-[11px] font-bold text-[#0B1E3D] uppercase tracking-wider mb-1.5">
                    Address <span className="text-[#D97706]">*</span>
                </label>
                <input
                    type="text"
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    placeholder="Enter your full address"
                    className="w-full px-4 py-3 bg-slate-50/90 rounded-xl focus:bg-white focus:ring-4 focus:ring-amber-500/15 shadow-2xs outline-none transition-all duration-200 text-xs sm:text-sm text-[#0B1E3D] placeholder-slate-400 font-medium"
                />
            </div>

            {/* Postal Code */}
            <div>
                <label className="block text-[11px] font-bold text-[#0B1E3D] uppercase tracking-wider mb-1.5">
                    Postal Code
                </label>
                <input
                    type="text"
                    name="pincode"
                    value={formData.pincode}
                    onChange={handleChange}
                    placeholder="Enter postal code"
                    className="w-full px-4 py-3 bg-slate-50/90 rounded-xl focus:bg-white focus:ring-4 focus:ring-amber-500/15 shadow-2xs outline-none transition-all duration-200 text-xs sm:text-sm text-[#0B1E3D] placeholder-slate-400 font-medium"
                />
            </div>
        </div>

        {/* Buyer Type Section */}
        <div className="pt-2 mb-7">
            <div className="mb-4">
                <h3 className="text-sm sm:text-base font-extrabold text-[#0B1E3D] tracking-tight">
                    Buyer Type
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                    Select the type of account you want to create
                </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 sm:gap-4">
                {[
                    { id: "individual", label: "Individual", icon: User, desc: "I am buying as an individual." },
                    { id: "dealer", label: "Dealer", icon: Briefcase, desc: "I am a registered car dealer." },
                    { id: "business", label: "Business", icon: Building2, desc: "I represent a business." },
                ].map((type) => {
                    const isSelected = formData.buyerType === type.id;
                    return (
                        <motion.div
                            key={type.id}
                            whileHover={{ y: -2 }}
                            whileTap={{ scale: 0.99 }}
                            onClick={() => setField("buyerType", type.id)}
                            className={`p-4 rounded-2xl cursor-pointer transition-all duration-200 ${
                                isSelected
                                    ? "bg-amber-50/85 ring-2 ring-[#D97706] shadow-md shadow-[#D97706]/10"
                                    : "bg-slate-50/80 hover:bg-slate-50 shadow-2xs"
                            }`}
                        >
                            <div className="flex items-center gap-2.5 mb-1.5">
                                <input
                                    type="radio"
                                    checked={isSelected}
                                    onChange={() => setField("buyerType", type.id)}
                                    className="accent-[#D97706] cursor-pointer"
                                />
                                <type.icon
                                    size={17}
                                    className={isSelected ? "text-[#D97706]" : "text-slate-400"}
                                />
                                <span className="text-xs sm:text-sm font-bold text-[#0B1E3D]">
                                    {type.label}
                                </span>
                            </div>
                            <p className="text-xs text-slate-500 pl-7 leading-relaxed">
                                {type.desc}
                            </p>
                        </motion.div>
                    );
                })}
            </div>
        </div>

        {/* Conditional Business Information */}
        <AnimatePresence initial={false}>
            {(formData.buyerType === "dealer" || formData.buyerType === "business") && (
                <motion.div
                    key="business-info-panel"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.25, ease: "easeOut" }}
                    className="p-5 sm:p-6 bg-slate-50/90 rounded-2xl mb-7 shadow-2xs"
                >
                    <div className="flex items-center gap-2 mb-4 text-[#0B1E3D] font-extrabold text-xs sm:text-sm uppercase tracking-wider">
                        <span className="w-8 h-8 rounded-xl bg-amber-50 flex items-center justify-center text-[#D97706] shrink-0">
                            <Building2 size={17} />
                        </span>
                        <span>Business Information</span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
                        {/* Company Name */}
                        <div>
                            <label className="block text-[11px] font-bold text-[#0B1E3D] uppercase tracking-wider mb-1.5">
                                Company Name <span className="text-[#D97706]">*</span>
                            </label>
                            <input
                                type="text"
                                name="companyName"
                                value={formData.companyName}
                                onChange={handleChange}
                                placeholder="Enter company name"
                                className="w-full px-4 py-3 bg-white rounded-xl focus:ring-4 focus:ring-amber-500/15 shadow-2xs outline-none transition-all duration-200 text-xs sm:text-sm text-[#0B1E3D] placeholder-slate-400 font-medium"
                            />
                        </div>

                        {/* Business Registration Number */}
                        <div>
                            <label className="block text-[11px] font-bold text-[#0B1E3D] uppercase tracking-wider mb-1.5">
                                Registration Number <span className="text-[#D97706]">*</span>
                            </label>
                            <input
                                type="text"
                                name="registrationNumber"
                                value={formData.registrationNumber}
                                onChange={handleChange}
                                placeholder="Enter registration number"
                                className="w-full px-4 py-3 bg-white rounded-xl focus:ring-4 focus:ring-amber-500/15 shadow-2xs outline-none transition-all duration-200 text-xs sm:text-sm text-[#0B1E3D] placeholder-slate-400 font-medium truncate"
                            />
                        </div>

                        {/* VAT Number */}
                        <div>
                            <label className="block text-[11px] font-bold text-[#0B1E3D] uppercase tracking-wider mb-1.5">
                                VAT Number{" "}
                                <span className="text-slate-400 font-semibold normal-case">
                                    (Optional)
                                </span>
                            </label>
                            <input
                                type="text"
                                name="vatNumber"
                                value={formData.vatNumber}
                                onChange={handleChange}
                                placeholder="Enter VAT number"
                                className="w-full px-4 py-3 bg-white rounded-xl focus:ring-4 focus:ring-amber-500/15 shadow-2xs outline-none transition-all duration-200 text-xs sm:text-sm text-[#0B1E3D] placeholder-slate-400 font-medium"
                            />
                        </div>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>

        {/* Security Line */}
        <div className="flex items-center gap-2 text-slate-500 pt-1">
            <Lock size={14} className="text-[#D97706] shrink-0" />
            <p className="text-xs font-medium">
                All information is kept secure and confidential.
            </p>
        </div>
    </motion.div>

    {/* Navigation Buttons */}
    <div className="mt-6 sm:mt-8 flex items-center justify-between gap-4">
        <button
            type="button"
            onClick={onBack}
            className="flex items-center gap-2 rounded-xl bg-white hover:bg-slate-50 px-4 py-2.5 text-xs sm:text-sm font-bold text-slate-600 hover:text-[#0B1E3D] shadow-2xs active:scale-95 transition-all duration-200 cursor-pointer"
        >
            <ArrowLeft size={16} />
            <span>Back</span>
        </button>

        <motion.button
            type="button"
            whileHover={{ scale: 1.02, y: -1 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleSubmit}
            className="flex items-center gap-2 bg-linear-to-r from-[#D97706] to-[#B45309] hover:from-[#c26805] hover:to-[#9a4407] text-white font-bold py-2.5 px-6 sm:px-7 rounded-xl text-xs sm:text-sm tracking-wide shadow-lg shadow-[#D97706]/20 transition-all duration-200 cursor-pointer"
        >
            <span>Continue</span>
            <ArrowRight size={16} />
        </motion.button>
    </div>
</section>
  );
}

export default Step3_PersonalInfo;