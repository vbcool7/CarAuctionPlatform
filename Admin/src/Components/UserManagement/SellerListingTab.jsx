
import React, { useState } from "react";
import { Eye } from "lucide-react";
import { motion } from "framer-motion";

import { useGetVehiclesBySeller } from "../../hooks/useVehicle";
import { getPaginationRange } from "../utils/getPaginationRange";

function SellerListingTab({ sellerId, setSelectedVehicleId, setCurrentPage }) {

  const [page, setPage] = useState(1);
  const { data: vehicleData, isLoading, isError } = useGetVehiclesBySeller(sellerId, page);
  const vehicles = vehicleData?.data || [];

  const totalPages = vehicleData?.pagination?.totalPages || 1;

  if (isLoading) return <p className="p-10 text-center">Loading vehicle list....</p>;
  if (isError) return <p className="p-10 text-center text-red-500">Failed to load vehicle list</p>;

  const formatEnumValue = (value) => {
    if (!value) return "--";

    return value
      .replace(/_/g, " ")
      .replace(/\b\w/g, (char) => char.toUpperCase());
  };

  const aed = (n) => (n || n === 0 ? `AED ${Number(n).toLocaleString()}` : "--");

  const AUCTION_META = {
    draft: { label: 'Draft', cls: 'bg-slate-100 text-slate-600' },
    upcoming: { label: 'Upcoming', cls: 'bg-blue-100 text-blue-700' },
    live: { label: 'Live', cls: 'bg-green-100 text-green-700' },
    sold: { label: 'Sold', cls: 'bg-purple-100 text-purple-700' },
    unsold: { label: 'Unsold', cls: 'bg-orange-100 text-orange-700' },
    'reserve-not-met': { label: 'Reserve Not Met', cls: 'bg-orange-100 text-orange-700' },
    canceled: { label: 'Canceled', cls: 'bg-red-100 text-red-700' },
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 280, damping: 24 }}
        className="w-full min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs sm:p-5"
      >
        <div className="min-w-0">
          <h2 className="text-base font-bold text-[#0B1E3D] sm:text-lg">
            All Listings
          </h2>
          <p className="mt-0.5 wrap-break-word text-xs text-slate-500 sm:text-sm">
            Here are all vehicles listed by this seller.
          </p>
        </div>
      </motion.div>

      {/* Table */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 280, damping: 24, delay: 0.04 }}
        className="w-full min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs"
      >
        <div className="w-full min-w-0 overflow-x-auto">
          <table className="w-full border-collapse">
            <thead className="border-b border-slate-200 bg-slate-50">
              <tr className="text-xs uppercase tracking-wide text-slate-500">
                <th className="min-w-35 whitespace-nowrap px-4 py-3.5 text-left sm:py-4">
                  Listing ID
                </th>
                <th className="min-w-72 whitespace-nowrap px-5 py-3.5 text-left sm:min-w-80 sm:py-4">
                  Vehicle
                </th>
                <th className="min-w-35 whitespace-nowrap px-4 py-3.5 text-left sm:py-4">
                  Category
                </th>
                <th className="min-w-40 whitespace-nowrap px-4 py-3.5 text-left sm:py-4">
                  Price Type
                </th>
                <th className="min-w-45 whitespace-nowrap px-4 py-3.5 text-left sm:py-4">
                  Price
                </th>
                <th className="min-w-35 whitespace-nowrap px-4 py-3.5 text-left sm:py-4">
                  Approval
                </th>
                <th className="min-w-38 whitespace-nowrap px-4 py-3.5 text-left sm:py-4">
                  Auction
                </th>
                <th className="min-w-40 whitespace-nowrap px-4 py-3.5 text-left sm:py-4">
                  Listed Date
                </th>
                <th className="min-w-20 whitespace-nowrap px-4 py-3.5 text-center sm:py-4">
                  Views
                </th>
                <th className="min-w-28 whitespace-nowrap px-4 py-3.5 text-center sm:py-4">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody>
              {vehicles.length > 0 ? (
                vehicles.map((vehicle) => (
                  <tr
                    key={vehicle._id}
                    className="border-b border-slate-100 transition-colors hover:bg-slate-50"
                  >
                    {/* listing id */}
                    <td className="whitespace-nowrap px-4 py-3.5 text-xs font-medium text-slate-700 sm:py-4 sm:text-[13px]">
                      {vehicle.listingId || "--"}
                    </td>

                    {/* Vehicle details */}
                    <td className="px-5 py-3.5 sm:py-4">
                      <div className="flex min-w-0 items-center gap-3">
                        <img
                          src={vehicle.images?.[0]?.url || "/placeholder-car.jpg"}
                          alt={`${vehicle.make || ""} ${vehicle.model || ""}`}
                          className="h-12 w-16 shrink-0 rounded-xl border border-slate-200 bg-slate-100 object-cover sm:h-14 sm:w-18"
                        />

                        <div className="min-w-0">
                          <h4 className="truncate text-xs font-semibold text-[#0B1E3D] sm:text-sm">
                            {`${formatEnumValue(vehicle.make)} ${formatEnumValue(vehicle.model)}`.trim() ||
                              "--"}
                          </h4>

                          <p className="mt-0.5 truncate text-[11px] text-slate-500 sm:mt-1 sm:text-xs">
                            VIN: {vehicle.vin || "--"}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* cat */}
                    <td className="whitespace-nowrap px-4 py-3.5 text-xs text-slate-600 sm:py-4 sm:text-sm">
                      {formatEnumValue(vehicle.bodyType) || "--"}
                    </td>

                    {/* price type */}
                    <td className="whitespace-nowrap px-4 py-3.5 text-xs sm:py-4 sm:text-sm">
                      <span
                        className={`inline-block rounded-full px-2.5 py-1 text-xs font-semibold ${vehicle.priceType === "fixed_price"
                          ? "bg-blue-50 text-blue-700"
                          : vehicle.priceType === "reserve_price"
                            ? "bg-amber-50 text-amber-700"
                            : "bg-slate-100 text-slate-600"
                          }`}
                      >
                        {formatEnumValue(vehicle.priceType) || "--"}
                      </span>
                    </td>

                    {/* price */}
                    <td className="whitespace-nowrap px-4 py-3.5 sm:py-4">
                      <div className="flex flex-col gap-0.5 sm:gap-1">
                        {vehicle.priceType === "fixed_price" ? (
                          <span className="text-xs font-semibold text-[#0B1E3D] sm:text-sm">
                            Buy Now: {aed(vehicle.buyNowPrice)}
                          </span>
                        ) : (
                          <>
                            <span className="text-xs font-semibold text-[#0B1E3D] sm:text-sm">
                              Start: {aed(vehicle.startingBidPrice)}
                            </span>
                            <span className="text-[11px] text-slate-500 sm:text-xs">
                              Reserve:{" "}
                              <span className="font-medium text-slate-700">
                                {aed(vehicle.reservePrice)}
                              </span>
                            </span>
                          </>
                        )}
                      </div>
                    </td>

                    {/* approval */}
                    <td className="whitespace-nowrap px-4 py-3.5 sm:py-4">
                      <span
                        className={`inline-block rounded-full px-2.5 py-1 text-xs font-semibold ${vehicle.adminStatus === "approved"
                          ? "bg-green-100 text-green-700"
                          : vehicle.adminStatus === "rejected"
                            ? "bg-red-100 text-red-700"
                            : vehicle.adminStatus === "pending"
                              ? "bg-amber-100 text-amber-700"
                              : "bg-slate-100 text-slate-600"
                          }`}
                      >
                        {vehicle.adminStatus
                          ? vehicle.adminStatus.charAt(0).toUpperCase() +
                          vehicle.adminStatus.slice(1)
                          : "--"}
                      </span>
                    </td>

                    {/* auction */}
                    <td className="whitespace-nowrap px-4 py-3.5 sm:py-4">
                      {(() => {
                        const m = AUCTION_META[vehicle.auctionStatus];
                        return m ? (
                          <span
                            className={`inline-block rounded-full px-2.5 py-1 text-xs font-semibold ${m.cls}`}
                          >
                            {m.label}
                          </span>
                        ) : (
                          <span className="text-slate-400">--</span>
                        );
                      })()}
                    </td>

                    {/* created date */}
                    <td className="whitespace-nowrap px-4 py-3.5 text-xs text-slate-600 sm:py-4 sm:text-sm">
                      {vehicle.createdAt
                        ? new Date(vehicle.createdAt).toLocaleDateString("en-GB", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                          hour12: true,
                        })
                        : "--"}
                    </td>

                    {/* views */}
                    <td className="whitespace-nowrap px-4 py-3.5 text-center text-xs font-medium text-slate-700 sm:py-4 sm:text-sm">
                      {vehicle.views ?? 0}
                    </td>

                    {/* actions */}
                    <td className="whitespace-nowrap px-4 py-3.5 sm:py-4">
                      <div className="flex justify-center gap-2">
                        <motion.button
                          type="button"
                          whileHover={{ y: -1.5, scale: 1.05 }}
                          whileTap={{ scale: 0.94 }}
                          transition={{ type: "spring", stiffness: 400, damping: 20 }}
                          onClick={() => {
                            setSelectedVehicleId(vehicle._id);
                            setCurrentPage("seller-vehicle-detail");
                          }}
                          aria-label="View listing details"
                          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:border-amber-600 hover:bg-amber-50 hover:text-amber-600 sm:h-9 sm:w-9"
                        >
                          <Eye size={16} />
                        </motion.button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={10}
                    className="px-5 py-10 text-center text-slate-500"
                  >
                    <div className="flex flex-col items-center justify-center">
                      <p className="text-sm font-semibold text-slate-600">
                        No Data Found
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        No vehicles available to display.
                      </p>
                    </div>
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
          transition={{ type: "spring", stiffness: 280, damping: 24 }}
          className="flex w-full min-w-0 items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-white px-3.5 py-3 shadow-2xs sm:px-6 sm:py-4"
        >
          {/* Desktop/Tablet Page Info */}
          <p className="hidden shrink-0 text-xs text-slate-500 sm:block">
            Page <span className="font-semibold text-[#0B1E3D]">{page}</span> of{" "}
            <span className="font-semibold text-[#0B1E3D]">{totalPages}</span>
          </p>

          {/* Mobile Compact Bar (< 640px) */}
          <div className="flex w-full items-center justify-between gap-2 sm:hidden">
            <motion.button
              type="button"
              whileTap={page === 1 ? undefined : { scale: 0.94 }}
              transition={{ type: "spring", stiffness: 400, damping: 20 }}
              onClick={() => setPage((p) => p - 1)}
              disabled={page === 1}
              className="cursor-pointer rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Previous
            </motion.button>

            <span className="text-xs text-slate-500">
              Page <span className="font-semibold text-[#0B1E3D]">{page}</span> /{" "}
              <span className="font-semibold text-[#0B1E3D]">{totalPages}</span>
            </span>

            <motion.button
              type="button"
              whileTap={page === totalPages ? undefined : { scale: 0.94 }}
              transition={{ type: "spring", stiffness: 400, damping: 20 }}
              onClick={() => setPage((p) => p + 1)}
              disabled={page === totalPages}
              className="cursor-pointer rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
            </motion.button>
          </div>

          {/* Desktop/Tablet Full Pagination Controls (>= 640px) */}
          <div className="ml-auto hidden items-center gap-1.5 sm:flex">
            <motion.button
              type="button"
              whileHover={page === 1 ? undefined : { y: -1.5 }}
              whileTap={page === 1 ? undefined : { scale: 0.94 }}
              transition={{ type: "spring", stiffness: 400, damping: 20 }}
              onClick={() => setPage((p) => p - 1)}
              disabled={page === 1}
              className="cursor-pointer rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-600 transition-colors hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Previous
            </motion.button>

            {getPaginationRange(page, totalPages).map((num, idx) =>
              num === "..." ? (
                <span
                  key={`dot-${idx}`}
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
                  transition={{ type: "spring", stiffness: 420, damping: 22 }}
                  onClick={() => setPage(num)}
                  className={`relative h-8 min-w-8 cursor-pointer rounded-lg border px-2 text-xs font-semibold transition-colors ${page === num
                    ? "border-[#0B1E3D] text-white shadow-2xs"
                    : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50 hover:text-[#0B1E3D]"
                    }`}
                >
                  {page === num && (
                    <motion.span
                      layoutId="sellerListingsPaginationPill"
                      transition={{ type: "spring", stiffness: 380, damping: 28 }}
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
              transition={{ type: "spring", stiffness: 400, damping: 20 }}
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

export default SellerListingTab;