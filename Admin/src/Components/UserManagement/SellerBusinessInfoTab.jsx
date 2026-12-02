
import React from 'react';
import InputField from './Shared/InputField';
import { motion } from "framer-motion";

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

function SellerBusinessInfoTab({ data, isEditing, updateField }) {

  const businessInformation = [
    { label: "Business / Company Name", name: "companyName", value: data.businessName },
    { label: "Business Type", name: "businessType", value: data.businessType },
    { label: "Company Registration Number", name: "regNumber", value: data.regNumber },
    { label: "Trade License Number", name: "tradeLicenseNumber", value: data.licenseNumber },
    { label: "Trade License Issue Date", name: "tradeLicenseIssueDate", value: data.tradeLicenseIssueDate },
    { label: "Trade License Expiry Date", name: "tradeLicenseExpiry", value: data.tradeLicenseExpiry },
    { label: "VAT Number", name: "vatNumber", value: data.vatNumber },
    { label: "Est. Year", name: "establishedYear", value: data.businessYear },
    { label: "Number of Employees", name: "numberOfEmployees", value: data.employees },
  ];

  const businessDescription = {
    label: "About Business", name: "aboutBusiness", value: data.businessDescription,
  };

  const formatEnumValue = (value) => {
    if (!value) return "--";

    return value
      .replace(/_/g, " ")
      .replace(/\b\w/g, (char) => char.toUpperCase());
  };

  return (
    <div>
      {/* business company detail */}
      <motion.div
        variants={sectionVariants}
        initial="hidden"
        animate="visible"
        className="mb-6 w-full min-w-0 md:mb-8"
      >
        <h3 className="mb-4 text-sm font-bold text-slate-900 sm:text-base">
          Business / Company Details
        </h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6">
          {businessInformation.map((item, i) => (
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
                  <div className="mt-1 flex min-w-0 items-center gap-2">
                    <p className="min-w-0 wrap-break-word text-xs font-semibold text-slate-700 sm:text-sm">
                      {formatEnumValue(item.value) || "---"}
                    </p>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </motion.div>

      <hr className="my-4 border-slate-100 md:my-6" />

      {/* business desc */}
      <motion.div
        variants={sectionVariants}
        initial="hidden"
        animate="visible"
        transition={{ delay: 0.05 }}
        className="w-full min-w-0 md:mb-8"
      >
        <h3 className="mb-4 text-sm font-bold text-slate-900 sm:text-base">
          Business Description
        </h3>
        <div className="w-full min-w-0">
          {isEditing ? (
            <InputField
              label={businessDescription.label}
              name={businessDescription.name}
              value={businessDescription.value || ""}
              onChange={updateField}
              type="textarea"
            />
          ) : (
            <div className="min-w-0">
              <p className="text-xs uppercase text-slate-500">
                {businessDescription.label}
              </p>
              <p className="mt-1 wrap-break-word text-xs font-semibold leading-relaxed text-slate-700 sm:text-sm">
                {businessDescription.value || "No Business Description Available"}
              </p>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  )
}

export default SellerBusinessInfoTab;