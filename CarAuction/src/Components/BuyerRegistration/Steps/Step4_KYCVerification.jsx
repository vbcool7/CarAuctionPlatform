
import React, { useState } from 'react';
import { UploadCloud, ShieldCheck, FileText, CheckCircle2, X, ArrowLeft, ArrowRight, ChevronDown, Upload } from 'lucide-react';
import { toast } from "react-toastify";
import { motion, AnimatePresence } from 'framer-motion';

import useBuyerRegFormStore from '../../../store/useBuyerRegFormStore';

const identityOptions = [
  { value: 'passport', label: 'Passport' },
  { value: 'national_id', label: 'National ID ' },
  { value: 'driving_license', label: 'Driver’s License' }
];

const addressOptions = [
  { value: 'utility_bill', label: 'Utility Bill (Electricity/Water)' },
  { value: 'bank_statement', label: 'Bank Statement' },
  { value: 'rental_agreement', label: 'Rental Agreement' }
];

const docConfigs = {
  passport: { fields: [{ key: 'frontImage', label: 'Front Side' }, { key: 'backImage', label: 'Back Side' }] },
  national_id: { fields: [{ key: 'frontImage', label: 'Front Side' }, { key: 'backImage', label: 'Back Side' }] },
  driving_license: { fields: [{ key: 'frontImage', label: 'Front Side' }] }
};

const addrConfigs = {
  utility_bill: { fields: [{ key: 'documentFile', label: 'Utility Bill' }] },
  bank_statement: { fields: [{ key: 'documentFile', label: 'Bank Statement' }] },
  rental_agreement: {
    fields: [
      { key: 'documentFile', label: 'Rental Agreement' },
      { key: 'landlordIdFile', label: 'Landlord ID' }
    ]
  },
};

// Helper for Upload Card
const UploadCard = ({ title, file, onUpload, onRemove }) => {
  if (file) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.98, y: 6 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 24 }}
        className="bg-slate-50/90 hover:bg-white rounded-2xl py-3.5 px-3.5 sm:px-4 flex items-center justify-between gap-3 w-full overflow-hidden shadow-[0_8px_24px_-10px_rgba(11,30,61,0.12)] transition-all duration-200"
      >
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center text-[#D97706] shrink-0 shadow-2xs">
            <FileText size={19} strokeWidth={2} />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs sm:text-sm font-bold text-[#0B1E3D] truncate">
              {file.name}
            </p>
            <p className="text-[11px] text-slate-500 font-medium mt-0.5">
              {(file.size / 1024 / 1024).toFixed(2)} MB
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="w-7 h-7 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-600">
            <CheckCircle2 size={16} strokeWidth={2.5} />
          </span>
          <button
            type="button"
            onClick={onRemove}
            aria-label="Remove uploaded file"
            className="w-7 h-7 rounded-full bg-white hover:bg-rose-50 text-slate-400 hover:text-rose-600 flex items-center justify-center shadow-2xs transition-colors duration-200 cursor-pointer"
          >
            <X size={15} strokeWidth={2.2} />
          </button>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.label
      whileHover={{ y: -2, scale: 1.005 }}
      whileTap={{ scale: 0.99 }}
      transition={{ type: "spring", stiffness: 320, damping: 24 }}
      className="group bg-slate-50/85 hover:bg-amber-50/60 rounded-2xl p-5 sm:p-6 flex flex-col items-center justify-center text-center shadow-[0_8px_24px_-12px_rgba(11,30,61,0.1)] hover:shadow-[0_14px_30px_-10px_rgba(217,119,6,0.18)] ring-2 ring-transparent hover:ring-amber-500/20 transition-all duration-200 cursor-pointer"
    >
      <div className="w-12 h-12 rounded-2xl bg-amber-50 group-hover:bg-[#0B1E3D] text-[#D97706] group-hover:text-amber-400 flex items-center justify-center mb-3 transition-colors duration-200 shadow-2xs">
        <UploadCloud size={22} strokeWidth={2} />
      </div>

      <span className="text-xs sm:text-sm font-bold text-[#0B1E3D] group-hover:text-[#B45309] transition-colors">
        {title}
      </span>
      <span className="text-[11px] text-slate-400 font-medium mt-1">
        PNG, JPG or PDF up to 5MB
      </span>

      <input
        type="file"
        className="hidden"
        accept="image/*,.pdf"
        onChange={(e) => {
          const selected = e.target.files?.[0];
          if (selected) {
            if (selected.size > 5 * 1024 * 1024) {
              toast.error("File must be under 5MB");
              e.target.value = "";
              return;
            }
            onUpload(selected);
            e.target.value = "";
          }
        }}
      />
    </motion.label>
  );
};

function Step4_KYCVerification({ onBack, onNext }) {

  const { formData, setField } = useBuyerRegFormStore();

  const [isOpen, setIsOpen] = useState(false);
  const [isAddrOpen, setIsAddrOpen] = useState(false);

  const docType = formData.identityDocType;
  const addrType = formData.addressDocType;

  const handleContinue = () => {

    if (!docType) return toast.error("Please select an identity document type");

    const requiredIdentityFields = docConfigs[docType]?.fields || [];
    for (const f of requiredIdentityFields) {
      if (!formData[f.key]) return toast.error(`${f.label} is required`);
    }
    if (!formData.selfieImage) return toast.error("Selfie is required");

    if (!addrType) return toast.error("Please select an address document type");

    const requiredAddrFields = addrConfigs[addrType]?.fields || [];
    for (const f of requiredAddrFields) {
      if (!formData[f.key]) return toast.error(`${f.label} is required`);
    }

    onNext();
  }

  return (
    <section className="w-full py-6 sm:py-10">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 260, damping: 24 }}
        className="bg-white p-5 sm:p-8 lg:p-10 rounded-2xl sm:rounded-3xl shadow-[0_14px_38px_-12px_rgba(11,30,61,0.12)]"
      >
        {/* 1. Identity Verification */}
        <div className="mb-8 sm:mb-10">
          <div className="flex items-start gap-3 mb-5">
            <span className="w-7 h-7 rounded-xl bg-[#0B1E3D] text-[#F59E0B] text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5 shadow-2xs">
              1
            </span>
            <div>
              <h2 className="text-base sm:text-lg font-extrabold text-[#0B1E3D] tracking-tight">
                Identity <span className="text-[#D97706]">Verification</span>
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                Upload a clear, valid government issued document.
              </p>
            </div>
          </div>

          {/* Identity Document Type Dropdown */}
          <div
            className="relative w-full sm:w-2/3 lg:w-1/2 mb-6 outline-none"
            tabIndex={0}
            onBlur={() => setTimeout(() => setIsOpen(false), 200)}
          >
            <label className="block text-[11px] font-bold text-[#0B1E3D] uppercase tracking-wider mb-1.5">
              Document Type <span className="text-[#D97706]">*</span>
            </label>

            <button
              type="button"
              onClick={() => setIsOpen(!isOpen)}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-xl cursor-pointer transition-all duration-200 text-left shadow-2xs ${isOpen
                  ? "bg-white ring-4 ring-amber-500/15"
                  : "bg-slate-50/90 hover:bg-slate-100/80"
                }`}
            >
              <div className="flex items-center gap-2.5 text-[#0B1E3D] font-semibold text-xs sm:text-sm min-w-0">
                <FileText size={17} className="text-[#D97706] shrink-0" />
                <span className="truncate">
                  {identityOptions.find((o) => o.value === docType)?.label || "Select Document"}
                </span>
              </div>
              <ChevronDown
                size={17}
                className={`text-slate-400 shrink-0 transition-transform duration-200 ${isOpen ? "rotate-180 text-[#D97706]" : ""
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
                  className="absolute z-20 w-full mt-2 bg-white rounded-2xl shadow-[0_18px_40px_-10px_rgba(11,30,61,0.18)] overflow-hidden py-1"
                >
                  {identityOptions.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => {
                        setField("identityDocType", opt.value);
                        setField("frontImage", null);
                        setField("backImage", null);
                        setIsOpen(false);
                      }}
                      className={`w-full text-left px-4 py-2.5 cursor-pointer text-xs sm:text-sm font-medium transition-colors ${docType === opt.value
                          ? "bg-amber-50/80 text-[#D97706] font-bold"
                          : "text-slate-700 hover:bg-amber-50/50 hover:text-[#D97706]"
                        }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Dynamic Identity & Selfie Upload Fields */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {(docConfigs[docType]?.fields || []).map((field) => (
              <div key={field.key} className="space-y-2.5 min-w-0">
                <p className="text-xs sm:text-sm font-bold text-[#0B1E3D]">
                  {field.label}
                </p>
                <UploadCard
                  title={`Upload ${field.label}`}
                  file={formData[field.key]}
                  onUpload={(f) => setField(field.key, f)}
                  onRemove={() => setField(field.key, null)}
                />
              </div>
            ))}

            {/* Always Visible Selfie Verification */}
            <div className="space-y-2.5 min-w-0">
              <p className="text-xs sm:text-sm font-bold text-[#0B1E3D]">
                Selfie Verification
              </p>
              <UploadCard
                title="Take a selfie or upload"
                file={formData.selfieImage}
                onUpload={(f) => setField("selfieImage", f)}
                onRemove={() => setField("selfieImage", null)}
              />
            </div>
          </div>
        </div>

        {/* 2. Address Verification */}
        <div className="mb-8">
          <div className="flex items-start gap-3 mb-5">
            <span className="w-7 h-7 rounded-xl bg-[#0B1E3D] text-[#F59E0B] text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5 shadow-2xs">
              2
            </span>
            <div>
              <h2 className="text-base sm:text-lg font-extrabold text-[#0B1E3D] tracking-tight">
                Address <span className="text-[#D97706]">Verification</span>
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                Upload any document that shows your current address.
              </p>
            </div>
          </div>

          {/* Address Document Type Dropdown */}
          <div
            className="relative w-full sm:w-2/3 lg:w-1/2 mb-6 outline-none"
            tabIndex={0}
            onBlur={() => setTimeout(() => setIsAddrOpen(false), 200)}
          >
            <label className="block text-[11px] font-bold text-[#0B1E3D] uppercase tracking-wider mb-1.5">
              Document Type <span className="text-[#D97706]">*</span>
            </label>

            <button
              type="button"
              onClick={() => setIsAddrOpen(!isAddrOpen)}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-xl cursor-pointer transition-all duration-200 text-left shadow-2xs ${isAddrOpen
                  ? "bg-white ring-4 ring-amber-500/15"
                  : "bg-slate-50/90 hover:bg-slate-100/80"
                }`}
            >
              <div className="flex items-center gap-2.5 text-[#0B1E3D] font-semibold text-xs sm:text-sm min-w-0">
                <FileText size={17} className="text-[#D97706] shrink-0" />
                <span className="truncate">
                  {addressOptions.find((o) => o.value === addrType)?.label || "Select Document"}
                </span>
              </div>
              <ChevronDown
                size={17}
                className={`text-slate-400 shrink-0 transition-transform duration-200 ${isAddrOpen ? "rotate-180 text-[#D97706]" : ""
                  }`}
              />
            </button>

            <AnimatePresence>
              {isAddrOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 6, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 4, scale: 0.98 }}
                  transition={{ duration: 0.16 }}
                  className="absolute z-20 w-full mt-2 bg-white rounded-2xl shadow-[0_18px_40px_-10px_rgba(11,30,61,0.18)] overflow-hidden py-1"
                >
                  {addressOptions.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => {
                        setField("addressDocType", opt.value);
                        setField("documentFile", null);
                        setField("landlordIdFile", null);
                        setIsAddrOpen(false);
                      }}
                      className={`w-full text-left px-4 py-2.5 cursor-pointer text-xs sm:text-sm font-medium transition-colors ${addrType === opt.value
                          ? "bg-amber-50/80 text-[#D97706] font-bold"
                          : "text-slate-700 hover:bg-amber-50/50 hover:text-[#D97706]"
                        }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Dynamic Address Upload Fields */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {(addrConfigs[addrType]?.fields || []).map((field) => (
              <div key={field.key} className="space-y-2.5 min-w-0">
                <p className="text-xs sm:text-sm font-bold text-[#0B1E3D]">
                  {field.label}
                </p>
                <UploadCard
                  title="Click to upload"
                  file={formData[field.key]}
                  onUpload={(f) => setField(field.key, f)}
                  onRemove={() => setField(field.key, null)}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Security Box */}
        <div className="flex items-center gap-3.5 p-4 bg-slate-50/90 rounded-2xl mt-8">
          <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center text-[#D97706] shrink-0">
            <ShieldCheck size={20} />
          </div>
          <div className="min-w-0">
            <p className="text-xs sm:text-sm font-bold text-[#0B1E3D]">
              Your information is secure
            </p>
            <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5">
              We use industry-standard encryption to protect your data and documents.
            </p>
          </div>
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
          onClick={handleContinue}
          className="flex items-center gap-2 bg-linear-to-r from-[#D97706] to-[#B45309] hover:from-[#c26805] hover:to-[#9a4407] text-white font-bold py-2.5 px-6 sm:px-7 rounded-xl text-xs sm:text-sm tracking-wide shadow-lg shadow-[#D97706]/20 transition-all duration-200 cursor-pointer"
        >
          <span>Continue</span>
          <ArrowRight size={16} />
        </motion.button>
      </div>
    </section>
  );
}

export default Step4_KYCVerification;