
import React, { useState } from 'react';
import { Eye } from 'lucide-react';
import { motion } from 'framer-motion';

import { useGetAllTransactions } from '../../hooks/useTransaction';
import { getPaginationRange } from '../utils/getPaginationRange';
import { formatPrice, fmtDate, fmtTime } from '../utils/formatter';

const STATUS = {
  completed: 'bg-green-50 text-green-700 border-green-200',
  pending: 'bg-amber-50 text-amber-600 border-amber-200',
  failed: 'bg-red-50 text-red-600 border-red-200',
};
const KIND = {
  payment: { label: 'Payment Received', sign: '+', cls: 'text-green-600', method: 'Card (Stripe)' },
  refund: { label: 'Refund to Buyer', sign: '-', cls: 'text-red-600', method: 'Card (Stripe)' },
  payout: { label: 'Seller Payout', sign: '-', cls: 'text-blue-600', method: 'Bank Transfer' },
};
const cap = (s) => String(s || '').replace(/^\w/, (c) => c.toUpperCase());

function SellerTransactionsTab({ sellerId, setSelectedTransactionId, setCurrentPage }) {

  const [page, setPage] = useState(1);
  const { data, isLoading, isError, error, isPlaceholderData } = useGetAllTransactions({ page, limit: 10, sellerId });

  if (isLoading) return <p className="p-10 text-center">Loading transactions....</p>;
  if (isError) {
    return (
      <p className="p-10 text-center text-red-500">
        {error?.response?.status === 403 ? 'You do not have access to payments.' : 'Failed to load transactions'}
      </p>
    );
  }

  const rows = data?.transactions ?? [];
  const totalPages = data?.pagination?.totalPages || 1;

  return (
    <div className="space-y-6">

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 280, damping: 24 }}
        className="w-full min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs sm:p-5"
      >
        <h2 className="text-base font-bold text-[#0B1E3D] sm:text-lg">
          All Transactions
        </h2>
        <p className="mt-0.5 wrap-break-word text-xs leading-relaxed text-slate-500 sm:text-sm">
          Payments, refunds and payouts for orders where this person is the seller. Their purchases as a buyer are not included.
        </p>
      </motion.div>

      {/* Table */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 280, damping: 24, delay: 0.04 }}
        className="w-full min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs"
      >
        <div className="w-full min-w-0 overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs sm:text-sm">
            <thead className="border-b border-slate-200 bg-slate-50">
              <tr className="text-xs uppercase tracking-wide text-slate-500">
                <th className="min-w-44 whitespace-nowrap px-4 py-3.5 sm:px-5 sm:py-4">
                  Transaction
                </th>
                <th className="min-w-36 whitespace-nowrap px-4 py-3.5 sm:min-w-44 sm:py-4">
                  Type
                </th>
                <th className="min-w-50 whitespace-nowrap px-4 py-3.5 sm:py-4">
                  Related To
                </th>
                <th className="min-w-36 whitespace-nowrap px-4 py-3.5 sm:py-4">
                  Date &amp; Time
                </th>
                <th className="min-w-36 whitespace-nowrap px-4 py-3.5 sm:py-4">
                  Amount
                </th>
                <th className="min-w-36 whitespace-nowrap px-4 py-3.5 sm:py-4">
                  Method
                </th>
                <th className="min-w-28 whitespace-nowrap px-4 py-3.5 text-center sm:py-4">
                  Status
                </th>
                <th className="min-w-20 whitespace-nowrap px-4 py-3.5 text-center sm:py-4">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody className={`divide-y divide-slate-100 transition-opacity ${isPlaceholderData ? 'pointer-events-none opacity-50' : ''}`}>
              {rows.length > 0 ? (
                rows.map((t) => {
                  const k = KIND[t.kind] || KIND.payment;
                  return (
                    <tr
                      key={t.key}
                      className="transition-colors hover:bg-slate-50"
                    >
                      <td className="px-4 py-3.5 sm:px-5 sm:py-4">
                        <div className="font-medium text-slate-900">
                          {t.kind === 'payout'
                            ? t.payoutCode || '---'
                            : t.orderId || '---'}
                        </div>
                        <div
                          className="mt-1 max-w-40 truncate text-xs text-slate-400"
                          title={t.reference || ''}
                        >
                          {t.reference || '---'}
                        </div>
                      </td>

                      <td className="whitespace-nowrap px-4 py-3.5 font-medium text-slate-800 sm:py-4">
                        {k.label}
                      </td>

                      <td className="px-4 py-3.5 text-slate-700 sm:py-4">
                        <div className="max-w-52 truncate font-medium text-slate-800">
                          {t.vehicle
                            ? `${t.vehicle.year || ''} ${cap(t.vehicle.make)} ${cap(
                              t.vehicle.model
                            )}`.trim()
                            : '--'}
                        </div>
                        <div className="mt-1 text-xs text-slate-400">
                          {t.listingId || '--'}
                        </div>
                      </td>

                      <td className="whitespace-nowrap px-4 py-3.5 text-slate-700 sm:py-4">
                        <div>{fmtDate(t.at)}</div>
                        <div className="mt-1 text-xs text-slate-500">
                          {fmtTime(t.at)}
                        </div>
                      </td>

                      <td className="whitespace-nowrap px-4 py-3.5 sm:py-4">
                        <span
                          className={`font-semibold ${t.status === 'failed'
                            ? 'text-slate-400 line-through'
                            : k.cls
                            }`}
                        >
                          {t.status === 'failed' ? '' : k.sign}
                          {formatPrice(t.amount)}
                        </span>
                      </td>

                      <td className="whitespace-nowrap px-4 py-3.5 text-slate-700 sm:py-4">
                        {k.method}
                      </td>

                      <td className="whitespace-nowrap px-4 py-3.5 text-center sm:py-4">
                        <span className={`inline-block rounded border px-2 py-1 text-[11px] font-medium ${STATUS[t.status] || STATUS.pending}`}>
                          {cap(t.status)}
                        </span>
                      </td>

                      <td className="whitespace-nowrap px-4 py-3.5 text-center sm:py-4">
                        <motion.button
                          type="button"
                          whileHover={{ y: -1.5, scale: 1.05 }}
                          whileTap={{ scale: 0.94 }}
                          transition={{
                            type: 'spring',
                            stiffness: 400,
                            damping: 20,
                          }}
                          onClick={() => {
                            setSelectedTransactionId(t.key);
                            setCurrentPage('transactions-detail');
                          }}
                          aria-label="View transaction details"
                          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition-colors hover:border-[#0B1E3D] hover:bg-slate-50 hover:text-[#0B1E3D] sm:h-9 sm:w-9"
                        >
                          <Eye size={16} />
                        </motion.button>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={8} className="px-5 py-10 text-center">
                    <p className="text-sm font-semibold text-slate-600">
                      No Data Found
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      No transactions for this seller yet.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </motion.div>

      {/* Pagination */}
      {totalPages > 1 && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 280, damping: 24 }}
          className="flex w-full min-w-0 items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-white px-3.5 py-3 shadow-2xs sm:px-6 sm:py-4"
        >
          <p className="hidden shrink-0 text-xs text-slate-500 sm:block">
            Page <span className="font-semibold text-[#0B1E3D]">{page}</span> of{' '}
            <span className="font-semibold text-[#0B1E3D]">{totalPages}</span>
          </p>

          <div className="flex w-full items-center justify-between gap-2 sm:hidden">
            <motion.button
              type="button"
              whileTap={page === 1 ? undefined : { scale: 0.94 }}
              transition={{ type: 'spring', stiffness: 400, damping: 20 }}
              onClick={() => setPage((p) => p - 1)}
              disabled={page === 1}
              className="cursor-pointer rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Previous
            </motion.button>

            <span className="text-xs text-slate-500">
              Page <span className="font-semibold text-[#0B1E3D]">{page}</span> /{' '}
              <span className="font-semibold text-[#0B1E3D]">{totalPages}</span>
            </span>

            <motion.button
              type="button"
              whileTap={page === totalPages ? undefined : { scale: 0.94 }}
              transition={{ type: 'spring', stiffness: 400, damping: 20 }}
              onClick={() => setPage((p) => p + 1)}
              disabled={page === totalPages}
              className="cursor-pointer rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
            </motion.button>
          </div>

          <div className="ml-auto hidden items-center gap-1.5 sm:flex">
            <motion.button
              type="button"
              whileHover={page === 1 ? undefined : { y: -1.5 }}
              whileTap={page === 1 ? undefined : { scale: 0.94 }}
              transition={{ type: 'spring', stiffness: 400, damping: 20 }}
              onClick={() => setPage((p) => p - 1)}
              disabled={page === 1}
              className="cursor-pointer rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-600 transition-colors hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Previous
            </motion.button>

            {getPaginationRange(page, totalPages).map((num, idx) =>
              num === '...' ? (
                <span
                  key={`d${idx}`}
                  className="px-1.5 py-1.5 text-xs font-medium text-slate-400 select-none"
                >
                  ...
                </span>
              ) : (
                <motion.button
                  type="button"
                  key={num}
                  whileHover={{ y: -1.5 }}
                  whileTap={{ scale: 0.92 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 22 }}
                  onClick={() => setPage(num)}
                  className={`relative h-8 min-w-8 cursor-pointer rounded-lg border px-2 text-xs font-semibold transition-colors ${page === num
                    ? 'border-[#0B1E3D] text-white shadow-2xs'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50 hover:text-[#0B1E3D]'
                    }`}
                >
                  {page === num && (
                    <motion.span
                      layoutId="sellerTransactionsPaginationPill"
                      transition={{ type: 'spring', stiffness: 380, damping: 28 }}
                      className="absolute inset-0 -z-0 rounded-lg bg-[#0B1E3D]"
                    />
                  )}
                  <span className="relative z-10">{num}</span>
                </motion.button>
              )
            )}

            <motion.button
              type="button"
              whileHover={page === totalPages ? undefined : { y: -1.5 }}
              whileTap={page === totalPages ? undefined : { scale: 0.94 }}
              transition={{ type: 'spring', stiffness: 400, damping: 20 }}
              onClick={() => setPage((p) => p + 1)}
              disabled={page === totalPages}
              className="cursor-pointer rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-600 transition-colors hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
            </motion.button>
          </div>
        </motion.div>
      )}
    </div>
  );
}

export default SellerTransactionsTab;