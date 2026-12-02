
import React from 'react';
import { FaFacebook, FaInstagram, FaTwitter, FaLinkedin } from 'react-icons/fa';
import InputField from './Shared/InputField';
import { motion } from "framer-motion";

function SellerOverviewTab({ data, isEditing, updateField }) {

  const contactInfoFields = [
    { label: "Name", name: "email", value: data.fullName },
    { label: "Email Address", name: "email", value: data.email },
    { label: "Phone Number", name: "phone", value: data.phone },
  ];

  const addressInfoFields = [
    { label: "Country", name: "country", value: data.country },
    { label: "Emirate", name: "country", value: data.emirate },
    { label: "City", name: "city", value: data.city },
    { label: "Area / District", name: "area", value: data.area },
    { label: "Street Address", name: "street", value: data.streetAddress },
    { label: "Building", name: "building", value: data.building },
    { label: "P.O Box", name: "poBox", value: data.poBox },
    { label: "Zip / Postal Code", name: "zip", value: data.zip },
  ];

  const bankInfoFields = [
    { label: "Account Holder Name", name: "accountHolderName", value: data.accountHolderName },
    { label: "Bank Name", name: "bankName", value: data.bankName },
    { label: "IBAN", name: "iban", value: data.ibanNumber },
    { label: "Account Number", name: "accountNumber", value: data.accountNumber },
    { label: "SWIFT Code", name: "swiftCode", value: data.swiftCode },
    { label: "Currency", name: "currency", value: data.currency },
  ];

  const socialMediaFields = [
    { label: "Facebook", name: "socialMedia.facebook", value: data.socialMedia?.facebook, icon: FaFacebook, color: "text-blue-600" },
    { label: "Instagram", name: "socialMedia.instagram", value: data.socialMedia?.instagram, icon: FaInstagram, color: "text-pink-600" },
    { label: "Twitter", name: "socialMedia.twitter", value: data.socialMedia?.twitter, icon: FaTwitter, color: "text-sky-600" },
    { label: "LinkedIn", name: "socialMedia.linkedin", value: data.socialMedia?.linkedin, icon: FaLinkedin, color: "text-blue-600" },
  ];

  const formatEnumValue = (value) => {
    if (!value) return "--";

    return value
      .replace(/_/g, " ")
      .replace(/\b\w/g, (char) => char.toUpperCase());
  };

  const sectionVariants = {
    hidden: { opacity: 0, y: 12 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        type: "spring",
        stiffness: 300,
        damping: 24,
      },
    },
  };

  return (
    <div className="">
      {/* basic Information */}
      <motion.div
        variants={sectionVariants}
        initial="hidden"
        animate="visible"
        className="mb-6 w-full min-w-0 md:mb-8"
      >
        <h3 className="mb-4 text-sm font-bold text-slate-900 sm:text-base">
          Basic Information
        </h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
          {contactInfoFields.map((item, i) => (
            <div key={item.name || item.label || i} className="min-w-0">
              {isEditing ? (
                <InputField
                  label={item.label}
                  name={item.name}
                  value={item.value || ""}
                  onChange={updateField}
                />
              ) : (
                <>
                  <p className="text-xs uppercase text-slate-500">{item.label}</p>
                  <div className="mt-1 flex min-w-0 flex-wrap items-center gap-2">
                    <p className="min-w-0 wrap-break-word text-xs font-semibold text-slate-700 sm:text-sm">
                      {formatEnumValue(item.value) || "---"}
                    </p>
                    {item.badge && (
                      <span className="shrink-0 rounded bg-green-50 px-1.5 py-0.5 text-[10px] font-semibold text-green-600">
                        {item.badge}
                      </span>
                    )}
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      </motion.div>

      <hr className="my-4 border-slate-100 md:my-6" />

      {/* address Information */}
      <motion.div
        variants={sectionVariants}
        initial="hidden"
        animate="visible"
        transition={{ delay: 0.04 }}
        className="mb-6 w-full min-w-0 md:mb-8"
      >
        <h3 className="mb-4 text-sm font-bold text-slate-900 sm:text-base">
          Address Information
        </h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
          {addressInfoFields.map((item, i) => (
            <div key={item.name || item.label || i} className="min-w-0">
              {isEditing ? (
                <InputField
                  label={item.label}
                  name={item.name}
                  value={item.value || ""}
                  onChange={updateField}
                />
              ) : (
                <>
                  <p className="text-xs uppercase text-slate-500">{item.label}</p>
                  <div className="mt-1 flex min-w-0 flex-wrap items-center gap-2">
                    <p className="min-w-0 wrap-break-word text-xs font-semibold text-slate-700 sm:text-sm">
                      {formatEnumValue(item.value) || "---"}
                    </p>
                    {item.badge && (
                      <span className="shrink-0 rounded bg-green-50 px-1.5 py-0.5 text-[10px] font-semibold text-green-600">
                        {item.badge}
                      </span>
                    )}
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      </motion.div>

      <hr className="my-4 border-slate-100 md:my-6" />

      {/* bank and pay info */}
      <motion.div
        variants={sectionVariants}
        initial="hidden"
        animate="visible"
        transition={{ delay: 0.08 }}
        className="mb-6 w-full min-w-0 md:mb-8"
      >
        <h3 className="mb-4 text-sm font-bold text-slate-900 sm:text-base">
          Bank &amp; Payment Information
        </h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
          {bankInfoFields.map((item, i) => (
            <div key={item.name || item.label || i} className="min-w-0">
              {isEditing ? (
                <InputField
                  label={item.label}
                  name={item.name}
                  value={item.value || ""}
                  onChange={updateField}
                />
              ) : (
                <div className="min-w-0">
                  <p className="text-xs uppercase text-slate-500">{item.label}</p>
                  <p className="mt-1 break-all text-xs font-semibold text-slate-700 sm:text-sm">
                    {formatEnumValue(item.value) || "---"}
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>
      </motion.div>

      <hr className="my-4 border-slate-100 md:my-6" />

      {/* Social Media */}
      <motion.div
        variants={sectionVariants}
        initial="hidden"
        animate="visible"
        transition={{ delay: 0.12 }}
        className="w-full min-w-0 md:mb-8"
      >
        <h3 className="mb-4 text-sm font-bold text-slate-900 sm:text-base">
          Social Media
        </h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6">
          {socialMediaFields.map((item, i) => {
            const Icon = item.icon;
            return (
              <div key={item.name || item.label || i} className="min-w-0">
                {isEditing ? (
                  <InputField
                    label={item.label}
                    name={item.name}
                    value={item.value || ""}
                    onChange={updateField}
                  />
                ) : (
                  <motion.div
                    whileHover={{ x: 2 }}
                    transition={{ type: "spring", stiffness: 400, damping: 22 }}
                    className="flex min-w-0 items-center gap-2.5"
                  >
                    {Icon && (
                      <Icon className={`h-4 w-4 shrink-0 ${item.color || ""}`} />
                    )}
                    <p className="min-w-0 wrap-break-word text-xs font-semibold text-slate-700 sm:text-sm">
                      {item.value || "Not Applicable"}
                    </p>
                  </motion.div>
                )}
              </div>
            );
          })}
        </div>
      </motion.div>
    </div>
  )
}

export default SellerOverviewTab;