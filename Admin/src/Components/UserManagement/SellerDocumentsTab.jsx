
import React from 'react';
import { Eye, FileText, User, ShieldCheck, } from 'lucide-react';
import { motion } from "framer-motion";

const documentConfig = [
  { key: 'tradeLicense', type: 'Trade License', description: 'Company trade license copy', icon: <User className="text-indigo-500" /> },
  { key: 'emiratesId', type: 'Emirates ID', description: 'Identity proof document', icon: <ShieldCheck className="text-green-500" /> },
  { key: 'bankStatement', type: 'Bank Statement', description: 'Bank account statement', icon: <FileText className="text-blue-500" /> },
  { key: 'vatCertificate', type: 'VAT Certificate', description: 'VAT registration certificate (optional)', icon: <ShieldCheck className="text-slate-400" /> },
];

function SellerDocumentsTab({ data }) {

  const documents = documentConfig.map((cfg) => ({
    ...cfg,
    url: data?.[cfg.key]?.url,
    status: data?.[cfg.key]?.status || 'not_uploaded',
    rejectionReason: data?.[cfg.key]?.rejectionReason,
  }));

  const statusStyles = {
    approved: 'bg-green-100 text-green-700',
    pending: 'bg-amber-100 text-amber-700',
    rejected: 'bg-red-100 text-red-700',
    not_uploaded: 'bg-slate-100 text-slate-500',
  };

  return (
    <div className="">
      
      {/* header */}
      <div className="flex w-full min-w-0 flex-col gap-3 bg-white sm:gap-4 lg:flex-row lg:items-center lg:justify-between lg:gap-5">
        {/* Left Content */}
        <div className="min-w-0 max-w-3xl flex-1">
          <h2 className="text-base font-bold text-slate-900 sm:text-lg">
            Required Documents
          </h2>

          <p className="mt-1.5 wrap-break-word text-xs leading-5 text-slate-500 sm:mt-2 sm:text-sm sm:leading-6">
            All documents are required for seller verification. Ensure all documents are valid and up to date.
          </p>
        </div>
      </div>

      {/* Documents Table */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 280, damping: 24 }}
        className="mt-4 w-full min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm sm:mt-6"
      >
        <div className="w-full min-w-0 overflow-x-auto">
          <table className="w-full min-w-135 border-collapse">
            <thead className="sticky top-0 z-10 border-b border-slate-200 bg-slate-50">
              <tr className="text-xs text-slate-600 sm:text-sm">
                <th className="whitespace-nowrap px-4 py-3 text-left font-semibold sm:px-6 sm:py-4">
                  Document Type
                </th>
                <th className="whitespace-nowrap px-4 py-3 text-left font-semibold sm:px-6 sm:py-4">
                  Status
                </th>
                <th className="whitespace-nowrap px-4 py-3 text-center font-semibold sm:px-6 sm:py-4">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {documents.map((doc) => {
                const isDisabled = !doc.url;
                return (
                  <tr
                    key={doc.key}
                    className="transition-colors duration-200 hover:bg-slate-50"
                  >
                    <td className="px-4 py-4 align-top sm:px-6 sm:py-5">
                      <div className="flex min-w-0 items-start gap-3 sm:items-center">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-[#D97706]">
                          {doc.icon}
                        </div>
                        <div className="min-w-0">
                          <p className="wrap-break-word text-xs font-semibold text-slate-900 sm:text-sm">
                            {doc.type}
                          </p>
                          <p className="mt-0.5 max-w-xs wrap-break-word text-[11px] text-slate-500 sm:text-xs">
                            {doc.description}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-4 align-top sm:px-6 sm:py-5">
                      <span
                        className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold capitalize sm:px-3 ${statusStyles[doc.status] || ""
                          }`}
                      >
                        {doc.status?.replace("_", " ") || "--"}
                      </span>
                      {doc.status === "rejected" && doc.rejectionReason && (
                        <p className="mt-1 max-w-xs wrap-break-word text-xs text-red-500">
                          {doc.rejectionReason}
                        </p>
                      )}
                    </td>

                    <td className="px-4 py-4 align-middle sm:px-6 sm:py-5">
                      <div className="flex justify-center gap-2">
                        <motion.button
                          type="button"
                          disabled={isDisabled}
                          whileHover={isDisabled ? undefined : { y: -1.5, scale: 1.05 }}
                          whileTap={isDisabled ? undefined : { scale: 0.94 }}
                          transition={{ type: "spring", stiffness: 400, damping: 20 }}
                          onClick={() => doc.url && window.open(doc.url, "_blank")}
                          aria-label={`View ${doc.type}`}
                          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:border-[#D97706] hover:bg-amber-50 hover:text-[#D97706] disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <Eye size={16} className="sm:h-4.5 sm:w-4.5" />
                        </motion.button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
}

export default SellerDocumentsTab;