
import React, { useState } from 'react';
import RegistrationNavbar from '../Components/BuyerRegistration/RegistrationNavbar';
import RegistrationStepper from '../Components/BuyerRegistration/RegistrationStepper';

import Step1_CreateAccount from '../Components/BuyerRegistration/Steps/Step1_CreateAccount';
import Step2_VerifyContact from '../Components/BuyerRegistration/Steps/Step2_VerifyContact';
import Step3_PersonalInfo from '../Components/BuyerRegistration/Steps/Step3_PersonalInfo';
import Step4_KYCVerification from '../Components/BuyerRegistration/Steps/Step4_KYCVerification';
import Step5_PaymentDeposit from '../Components/BuyerRegistration/Steps/Step5_PaymentDeposit';
import Step6_ReviewSubmit from '../Components/BuyerRegistration/Steps/Step6_ReviewSubmit';

import Step1_SidePanel from '../Components/BuyerRegistration/SideContent/Step1_SidePanel';
import Step2_SidePanel from '../Components/BuyerRegistration/SideContent/Step2_SidePanel';
import Step3_SidePanel from '../Components/BuyerRegistration/SideContent/Step3_SidePanel';
import Step4_SidePanel from '../Components/BuyerRegistration/SideContent/Step4_SidePanel';
import Step5_SidePanel from '../Components/BuyerRegistration/SideContent/Step5_SidePanel';
import Step6_SidePanel from '../Components/BuyerRegistration/SideContent/Step6_SidePanel';

import { toast } from "react-toastify";
import { motion } from 'framer-motion';

import RegistrationSuccessModal from '../Components/BuyerRegistration/RegistrationSuccessModal';
import { useBuyerRegistration } from '../hook/useBuyer';
import useBuyerRegFormStore from '../store/useBuyerRegFormStore';
import { buildFormData } from '../utils/buildFormData';


const header = [
  { id: 1, heading: "Create Your Buyer Account", subHeading: "Join thousands of verified bidders and buy your dream car." },
  { id: 2, heading: "Verify Your Contact Information", subHeading: "Please verify your email address and mobile number to continue." },
  { id: 3, heading: "Personal Information", subHeading: "Please provide your personal details to continue." },
  { id: 4, heading: "KYC Verification", subHeading: "Please verify your identity to continue." },
  { id: 5, heading: "Payment Deposit", subHeading: "Add a refundable deposit to start bidding on our auctions." },
  { id: 6, heading: "Review & Submit", subHeading: "Please review your information carefully before submitting your registration." },
];

function BuyerRegistrationPage() {

  const currentStep = useBuyerRegFormStore((state) => state.currentStep);
  const nextStep = useBuyerRegFormStore((state) => state.nextStep);
  const prevStep = useBuyerRegFormStore((state) => state.prevStep);
  const goToStep = useBuyerRegFormStore((state) => state.goToStep);
  const formData = useBuyerRegFormStore((state) => state.formData);

  const { mutate: registerBuyer, isPending } = useBuyerRegistration();
  const [showSuccess, setShowSuccess] = useState(false);

  const currentHeader = header.find(h => h.id === currentStep);

  // submit
  const handleSubmit = () => {
    const data = buildFormData(formData);
    for (let [key, val] of data.entries()) console.log(key, val);
    registerBuyer(data, {
      onSuccess: () => setShowSuccess(true),
      onError: (err) => toast.error(err?.response?.data?.message || 'Registration failed'),
    });
  };

  const stepComponents = {
    1: { left: <Step1_CreateAccount onNext={nextStep} />, right: <Step1_SidePanel /> },
    2: { left: <Step2_VerifyContact onNext={nextStep} onBack={prevStep} />, right: <Step2_SidePanel /> },
    3: { left: <Step3_PersonalInfo onNext={nextStep} onBack={prevStep} />, right: <Step3_SidePanel /> },
    4: { left: <Step4_KYCVerification onNext={nextStep} onBack={prevStep} />, right: <Step4_SidePanel /> },
    5: { left: <Step5_PaymentDeposit onNext={nextStep} onBack={prevStep} />, right: <Step5_SidePanel /> },
    6: { left: <Step6_ReviewSubmit onBack={prevStep} onSubmit={handleSubmit} isPending={isPending} />, right: <Step6_SidePanel /> },
  };

  return (
    <>
      {/* ======= navbar ======== */}
      <RegistrationNavbar />

      {/* ======= heading ======== */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-4 sm:pt-8 sm:pb-5">
        <motion.div
          key={currentHeader.heading}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
          className="max-w-2xl"
        >
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-[#B45309] shadow-2xs mb-2.5">
            <span className="h-1.5 w-1.5 rounded-full bg-[#D97706]" />
            <span>Registration Step</span>
          </span>

          <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold tracking-tight text-[#0B1E3D] leading-snug">
            {currentHeader.heading}
          </h1>

          {currentHeader.subHeading && (
            <p className="mt-2 border-l-[3px] border-[#D97706] pl-3.5 text-xs sm:text-sm text-slate-600 leading-relaxed font-medium">
              {currentHeader.subHeading}
            </p>
          )}
        </motion.div>
      </div>

      {/* ======= stepper ======== */}
      <div className='max-w-6xl mx-auto px-4 sm:px-5 lg:px-6'>
        <RegistrationStepper currentStep={currentStep} onStepChange={goToStep} />
      </div>

      {/* ======= form/content ======== */}
      <motion.div
        key={currentStep}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
        className="max-w-6xl mx-auto px-4 sm:px-5 lg:px-6 grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 lg:gap-8 items-start"
      >
        <div className="col-span-1 lg:col-span-8 min-w-0">
          {stepComponents[currentStep].left}
        </div>
        <aside className="col-span-1 lg:col-span-4 min-w-0 lg:sticky lg:top-24">
          {stepComponents[currentStep].right}
        </aside>
      </motion.div>

      {/* ======= success modal ======== */}
      {showSuccess &&
        <RegistrationSuccessModal
          isOpen={showSuccess}
          onClose={() => setShowSuccess(false)} />
      }
    </>
  )
}

export default BuyerRegistrationPage;