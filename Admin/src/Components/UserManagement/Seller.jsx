
import React, { useState, useEffect } from 'react'
import { Store, UserCheck, Zap, ShieldAlert, Edit2, PauseCircle, ShieldCheck, X, PlayCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import UserManagementHeader from './UserManagementHeader';
import SearchBar from '../SharedComponents/SearchBar';
import FilterDropdown from '../SharedComponents/FilterDropdown';
import DateRangePicker from '../SharedComponents/DateRangePicker';
import SuspendModal from './Shared/SuspendModal';
import StatsCards from './Shared/StatsCards';
import { motion, AnimatePresence } from 'framer-motion';

import { useGetAllSellers, useSellerStats, useToggleSellerVerification, useReactivateSeller, useSuspendSeller } from '../../hooks/useSeller';
import Pagination from '../SharedComponents/Pagination';
import PageLoader from '../SharedComponents/PageLoader';


const filterConfig = [
  {
    label: 'Business Type',
    key: 'businessType',
    options: ['All Types', 'Car Dealership', 'Individual Seller', 'Vehicle Importer', 'Fleet Company', 'Rental Company', 'Auction House', 'Other'],
  },
  {
    label: 'Account Status',
    key: 'accountStatus',
    options: ['All Account Status', 'Active', 'Suspended'],
  },
  {
    label: 'Status',
    key: 'status',
    options: ['All Status', 'Pending', 'Approved', 'Rejected'],
  },
];

const mapFiltersToParams = (filters, search, startDate, endDate) => {
  const params = {};

  const businessTypeMap = {
    'Car Dealership': 'car_dealership',
    'Individual Seller': 'individual_seller',
    'Vehicle Importer': 'vehicle_importer',
    'Fleet Company': 'fleet_company',
    'Rental Company': 'rental_company',
    'Auction House': 'auction_house',
    'Other': 'other',
  };

  if (filters.businessType && filters.businessType !== 'All') {
    params.businessType = businessTypeMap[filters.businessType];
  }

  if (filters.verificationStatus === 'Verified') params.isEmailVerified = 'true';
  if (filters.verificationStatus === 'Unverified') params.isEmailVerified = 'false';

  if (filters.accountStatus === 'Active') params.accountStatus = 'active';
  if (filters.accountStatus === 'Suspended') params.accountStatus = 'suspended';

  if (filters.status === 'Pending') params.status = 'pending';
  if (filters.status === 'Approved') params.status = 'approved';
  if (filters.status === 'Rejected') params.status = 'rejected';

  if (search.trim()) params.search = search.trim();
  if (startDate) params.startDate = startDate.toISOString();
  if (endDate) params.endDate = endDate.toISOString();

  return params;
};

const sellerTypeConfig = {
  car_dealership: { label: "Dealership", classes: "bg-blue-50 text-blue-700 border-blue-200" },
  individual_seller: { label: "Individual", classes: "bg-amber-50 text-amber-700 border-amber-200" },
  vehicle_importer: { label: "Importer", classes: "bg-purple-50 text-purple-700 border-purple-200" },
  fleet_company: { label: "Fleet", classes: "bg-indigo-50 text-indigo-700 border-indigo-200" },
  rental_company: { label: "Rental", classes: "bg-teal-50 text-teal-700 border-teal-200" },
  auction_house: { label: "Auction", classes: "bg-orange-50 text-orange-700 border-orange-200" },
  other: { label: "Other", classes: "bg-gray-50 text-gray-700 border-gray-200" },
};

const tableBodyVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      delayChildren: 0.04,
      staggerChildren: 0.045,
    },
  },
};

const tableRowVariants = {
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

function Seller({ onViewSeller, setCurrentPage }) {

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [filters, setFilters] = useState({
    businessType: '',
    accountStatus: '',
    status: '',
  });

  const [verificationTarget, setVerificationTarget] = useState(null);
  const [verificationError, setVerificationError] = useState("");
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [suspendTarget, setSuspendTarget] = useState(null);

  const params = mapFiltersToParams(filters, debouncedSearch, startDate, endDate);

  const { data: sellerStatsData } = useSellerStats();
  const { data: sellerList, isLoading, isError } = useGetAllSellers(page, 10, params);
  const { mutate: toggleVerification, isPending: isTogglingVerification } = useToggleSellerVerification();
  const { mutate: suspendSeller } = useSuspendSeller();
  const { mutate: reactivateSeller } = useReactivateSeller();

  const totalPages = sellerList?.pagination?.totalPages || 1;

  useEffect(() => {
    setPage(1);
  }, [filters, search, startDate, endDate]);

  // debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
    }, 400);
    return () => clearTimeout(timer);
  }, [search]);

  // email verification
  const handleVerifyClick = (seller) => {
    setVerificationTarget(seller);
    setVerificationError("");
  };

  const handleVerifyConfirm = () => {
    setVerificationError("");

    const isVerified = !verificationTarget.isEmailVerified;

    toggleVerification(
      { sellerId: verificationTarget._id, isVerified },
      {
        onSuccess: () => {
          toast.success(
            isVerified
              ? "Seller verified successfully!"
              : "Seller marked as unverified!"
          );
          setVerificationTarget(null);
        },
        onError: (err) => {
          const message =
            err?.response?.data?.message || "Something went wrong";

          setVerificationError(message);
          toast.error(message);
        },
      }
    );
  };

  // filter drop-down updater
  const updateFilter = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  // suspend seller
  const handleSuspendClick = (seller) => {
    setSuspendTarget(seller);
  };

  const handleSuspendConfirm = (reason) => {
    suspendSeller(
      { id: suspendTarget._id, reason },
      {
        onSuccess: () => {
          setSuspendTarget(null);
          toast.success('Seller suspended successfully')
        },
        onError: (err) => {
          toast.error(err?.response?.data?.message || 'Failed to suspend buyer')
        },
      }
    );

    setSuspendTarget(null);
  };

  const handleSuspendCancel = () => {
    setSuspendTarget(null);
  };

  // reactivate seller
  const handleReactivateClick = (seller) => {
    reactivateSeller(seller._id, {
      onSuccess: () => {
        toast.success("Seller reactivated successfully");
      },
      onError: (err) => {
        toast.error(err?.response?.data?.message || 'Failed to suspend seller');
      },
    }
    );
  };

  // stats
  const sellerStats = [
    {
      title: "Total Sellers",
      value: sellerStatsData?.totalSellers ?? 0,
      icon: Store,
      theme: "text-blue-600 bg-blue-50",
      subTitle: "Registered seller accounts",
      subTextColor: "text-slate-500",
      isPositive: true
    },
    {
      title: "Verified Sellers",
      value: sellerStatsData?.verifiedSellers ?? 0,
      icon: UserCheck,
      theme: "text-emerald-600 bg-emerald-50",
      subTitle: "Identity verification completed",
      subTextColor: "text-emerald-600",
      isPositive: true
    },
    {
      title: "Active Sellers",
      value: sellerStatsData?.activeSellers ?? 0,
      icon: Zap,
      theme: "text-amber-500 bg-amber-50",
      subTitle: "Currently active on platform",
      subTextColor: "text-amber-600",
      isPositive: true
    },
    {
      title: "Suspended Sellers",
      value: sellerStatsData?.suspendedSellers ?? 0,
      icon: ShieldAlert,
      theme: "text-red-500 bg-red-50",
      subTitle: "Accounts temporarily restricted",
      subTextColor: "text-red-500",
      isPositive: false
    }
  ];

  if (isLoading) {
  return (
    <PageLoader
      title="Loading sellers data..."
      subtitle="Fetching seller listings and auction activity"
    />
  );
}
  if (isError) return <p className="p-10 text-center text-red-500">Failed to load seller list</p>;

  return (
    <div className='pb-6'>

      <UserManagementHeader
        onAddNew={() => setCurrentPage('add-new-seller')}
        activeTab="sellers"
        setCurrentPage={setCurrentPage} />

      {/* stats */}
      <StatsCards stats={sellerStats} />

      {/* seacrh / filter */}
      <div className="mt-6 w-full min-w-0 rounded-2xl border border-slate-100 bg-white p-3.5 shadow-sm sm:p-4 md:p-6">
        <div className="mb-6 w-full min-w-0 space-y-4 rounded-xl border border-slate-200 bg-white p-3.5 sm:p-4">
          <div className="flex flex-wrap items-center gap-3 xl:flex-nowrap">
            {/* Search */}
            <div className="w-full min-w-0 sm:min-w-65 sm:flex-1">
              <SearchBar
                placeholder="Search by name, email, phone or user ID..."
                value={search}
                onChange={(value) => setSearch(value)}
              />
            </div>

            {/* Filters */}
            {filterConfig.map(({ label, key, options }) => (
              <div
                key={key}
                className="w-full min-w-0 sm:w-[calc(50%-0.375rem)] md:w-44 xl:shrink-0"
              >
                <FilterDropdown
                  label={label}
                  options={options.map((opt) => ({
                    label: opt,
                    value: opt,
                  }))}
                  value={filters[key]}
                  onChange={(value) => updateFilter(key, value)}
                />
              </div>
            ))}
          </div>

          {/* Date Selector & Clear */}
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
            <div className="w-full min-w-0 sm:w-auto">
              <DateRangePicker
                startDate={startDate}
                endDate={endDate}
                onChange={(update) => {
                  setStartDate(update[0]);
                  setEndDate(update[1]);
                }}
              />
            </div>

            {/* clear btn */}
            <motion.button
              type="button"
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -6 }}
              whileHover={{
                y: -1,
                transition: { type: "spring", stiffness: 380, damping: 20 },
              }}
              whileTap={{ scale: 0.94 }}
              transition={{ type: "spring", stiffness: 300, damping: 22 }}
              onClick={() => {
                setSearch("");
                setFilters({});
                setStartDate(null);
                setEndDate(null);
              }}
              className="flex h-9 shrink-0 cursor-pointer items-center gap-1.5 self-end px-1.5 text-xs font-semibold text-amber-600 underline decoration-amber-300 underline-offset-4 transition-colors hover:text-amber-700 hover:decoration-amber-600 sm:self-auto"
            >
              Clear Filters
            </motion.button>
          </div>
        </div>
      </div>

      {/* table */}
      <div className="mt-6 w-full overflow-x-auto bg-white border border-gray-200 rounded-lg">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="text-xs text-gray-800 uppercase bg-gray-100 border-b border-gray-200">
              <th className="px-6 py-4 font-semibold min-w-40">Seller ID</th>
              <th className="px-6 py-4 font-semibold min-w-50">Seller</th>
              <th className="px-6 py-4 font-medium min-w-50">Email/Phone</th>
              <th className="px-6 py-4 font-medium min-w-55">Company Name</th>
              <th className="px-6 py-4 font-medium min-w-35 pl-3">Business Type</th>
              <th className="px-6 py-4 font-medium min-w-40 pr-0.5">Trade License No.</th>
              <th className="px-6 py-4 font-medium min-w-30">Joined On</th>
              <th className="px-6 py-4 font-medium min-w-42">Created By</th>
              <th className="px-6 py-4 font-medium min-w-35">Acc Status</th>
              <th className="px-6 py-4 font-medium min-w-35">Status</th>
              <th className="px-6 py-4 font-medium min-w-40 text-center">Actions</th>
            </tr>
          </thead>

          <motion.tbody
            variants={tableBodyVariants}
            initial="hidden"
            animate="visible"
            className="divide-y divide-gray-100"
          >
            {sellerList?.sellers?.length > 0 ? (
              sellerList.sellers.map((seller, index) => (
                <motion.tr
                  key={seller._id || index}
                  variants={tableRowVariants}
                  className="hover:bg-gray-50/50 transition-colors"
                >
                  {/* seller id */}
                  <td className="px-6 py-4 text-sm text-gray-600 font-medium">
                    {seller.sellerId || "--"}
                  </td>

                  {/* seller */}
                  <td className="px-6 py-4 flex items-center gap-3">
                    <img
                      src={seller.profileImage || "https://thumbs.dreamstime.com/b/default-avatar-profile-icon-vector-social-media-user-image-182145777.jpg"}
                      alt="seller avatar"
                      className="w-8 h-8 rounded-full bg-gray-200"
                    />
                    <div>
                      <p className="text-sm font-bold text-gray-900">
                        {seller.fullName}
                      </p>
                    </div>
                  </td>

                  {/* email */}
                  <td className="px-6 py-4">
                    <p className="text-sm text-gray-800 font-semibold">
                      {seller.email || "---"}
                    </p>
                    <p className="text-xs text-gray-500">
                      {seller.phone || "---"}
                    </p>
                  </td>

                  {/* company name */}
                  <td className="px-6 py-4 text-sm text-gray-600 font-medium">
                    {seller.businessName || "--"}
                  </td>

                  {/* business type */}
                  <td>
                    <span className={`inline-flex items-center justify-center px-2.5 py-0.5 rounded-full text-xs font-semibold border w-max ${sellerTypeConfig[seller.businessType]?.classes || sellerTypeConfig.other.classes}`}>
                      {sellerTypeConfig[seller.businessType]?.label || seller.businessType}
                    </span>
                  </td>

                  {/* trade license num */}
                  <td className="px-6 py-4 text-sm">
                    {seller.licenseNumber || "---"}
                  </td>

                  {/* joined on */}
                  <td className="px-6 py-4 text-xs text-gray-600">
                    {seller.createdAt ? (
                      <>
                        <p>
                          {new Date(seller.createdAt).toLocaleDateString("en-US", {
                            month: "short",
                            day: "2-digit",
                            year: "numeric",
                          })}
                        </p>
                        <p className="pt-0.5 text-slate-400">
                          {new Date(seller.createdAt).toLocaleTimeString("en-US", {
                            hour: "2-digit",
                            minute: "2-digit",
                            hour12: true,
                          })}
                        </p>
                      </>
                    ) : (
                      "--"
                    )}
                  </td>

                  {/* created by */}
                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border
                    ${seller.createdBy === "admin"
                          ? "bg-amber-50 text-amber-700 border-amber-200"
                          : seller.createdBy === "auctionManager"
                            ? "bg-blue-50 text-blue-700 border-blue-200"
                            : "bg-emerald-50 text-emerald-700 border-emerald-200"
                        }`}
                    >
                      {seller.createdBy === "admin"
                        ? "Admin"
                        : seller.createdBy === "auctionManager"
                          ? "Auction Manager"
                          : "Self"}
                    </span>
                  </td>

                  {/* account status */}
                  <td className="px-6 py-4">
                    <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold 
                ${seller.accountStatus === "suspended"
                        ? "bg-red-50 text-red-600 border border-red-100"
                        : "bg-emerald-50 text-emerald-600 border border-emerald-100"
                      }`}>
                      {seller.accountStatus === "active" ? "Active" : "Suspended"}
                    </span>
                  </td>

                  {/* status */}
                  <td className="px-6 py-4">
                    <span
                      className={`px-2.5 py-1 rounded-full text-[12px] font-semibold border
                  ${seller.status === "approved" ? "bg-emerald-50 text-emerald-600 border-green-100"
                          : seller.status === "pending" ? "bg-amber-50 text-amber-600 border-amber-100"
                            : "bg-red-50 text-red-600 border-red-100"}`}
                    >
                      {seller.status === "approved" ? "Approved" : seller.status === "pending" ? "Pending" : "Rejected"}
                    </span>
                  </td>

                  {/* actions */}
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-center gap-2">
                      <motion.button
                        type="button"
                        whileHover={{ y: -2, scale: 1.08 }}
                        whileTap={{ scale: 0.92 }}
                        transition={{ type: "spring", stiffness: 400, damping: 18 }}
                        onClick={() => onViewSeller(seller)}
                        className="rounded-lg border border-gray-200 p-1.5 text-amber-600 hover:text-amber-400"
                      >
                        <Edit2 size={16} />
                      </motion.button>

                      <motion.button
                        type="button"
                        whileHover={{ y: -2, scale: 1.08 }}
                        whileTap={{ scale: 0.92 }}
                        transition={{ type: "spring", stiffness: 400, damping: 18 }}
                        onClick={() => handleVerifyClick(seller)}
                        className="rounded-lg border border-gray-200 p-1.5 text-blue-600 hover:text-blue-400"
                      >
                        <ShieldCheck size={16} />
                      </motion.button>

                      {seller.accountStatus === "suspended" ? (
                        <motion.button
                          type="button"
                          whileHover={{ y: -2, scale: 1.08 }}
                          whileTap={{ scale: 0.92 }}
                          transition={{ type: "spring", stiffness: 400, damping: 18 }}
                          onClick={() => handleReactivateClick(seller)}
                          className="rounded-lg border border-gray-200 p-1.5 text-green-700 hover:text-green-500"
                        >
                          <PlayCircle size={16} />
                        </motion.button>
                      ) : (
                        <motion.button
                          type="button"
                          whileHover={{ y: -2, scale: 1.08 }}
                          whileTap={{ scale: 0.92 }}
                          transition={{ type: "spring", stiffness: 400, damping: 18 }}
                          onClick={() => handleSuspendClick(seller)}
                          className="rounded-lg border border-gray-200 p-1.5 text-red-700 hover:text-red-500"
                        >
                          <PauseCircle size={16} />
                        </motion.button>
                      )}
                    </div>
                  </td>
                </motion.tr>
              ))
            ) : (
              <motion.tr
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.25 }}
              >
                <td
                  colSpan={13}
                  className="px-6 py-16 text-center"
                >
                  <div className="flex flex-col items-center justify-center">
                    <p className="text-sm font-semibold text-slate-600">
                      No Data Found
                    </p>

                    <p className="mt-1 text-xs text-slate-400">
                      No sellers available to display.
                    </p>
                  </div>
                </td>
              </motion.tr>
            )}
          </motion.tbody>
        </table>
      </div>

      {/* Pagination */}
      <Pagination
        page={page}
        totalPages={totalPages}
        setPage={setPage}
      />

      {/* toggle verification */}
      <AnimatePresence>
        {verificationTarget && (
          <motion.div
            key="seller-verification-modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => !isTogglingVerification && setVerificationTarget(null)}
            className="fixed inset-0 z-70 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm sm:p-6"
          >
            <motion.div
              key="seller-verification-modal-card"
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ type: "spring", stiffness: 320, damping: 24 }}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-xl bg-white p-4 shadow-lg sm:p-6"
            >
              <div className="mb-4 flex items-center justify-between gap-3">
                <h3 className="flex min-w-0 items-center gap-2 text-sm font-semibold text-gray-900 sm:text-base">
                  <ShieldCheck size={18} className="shrink-0 text-amber-600" />
                  <span className="truncate">Manage Verification</span>
                </h3>
                <motion.button
                  type="button"
                  whileHover={isTogglingVerification ? undefined : { scale: 1.08 }}
                  whileTap={isTogglingVerification ? undefined : { scale: 0.92 }}
                  transition={{ type: "spring", stiffness: 400, damping: 20 }}
                  onClick={() => setVerificationTarget(null)}
                  disabled={isTogglingVerification}
                  aria-label="Close modal"
                  className="cursor-pointer rounded-lg p-1 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <X size={18} />
                </motion.button>
              </div>

              <p className="mb-1 wrap-break-word text-xs text-gray-600 sm:text-sm">
                Seller:{" "}
                <span className="font-semibold text-gray-900">
                  {verificationTarget.fullName}
                </span>
              </p>
              <p className="mb-4 break-all text-xs text-gray-500">
                {verificationTarget.email}
              </p>

              <div className="mb-4 rounded-lg border border-gray-200 p-3 sm:p-3.5">
                <p className="text-xs text-gray-700 sm:text-sm">
                  Current status:{" "}
                  <span
                    className={
                      verificationTarget.isEmailVerified
                        ? "font-semibold text-emerald-600"
                        : "font-semibold text-amber-600"
                    }
                  >
                    {verificationTarget.isEmailVerified ? "Verified" : "Unverified"}
                  </span>
                </p>

                {!verificationTarget.isEmailVerified && (
                  <p className="mt-1.5 text-xs leading-relaxed text-gray-500">
                    Marking this verified will generate a new password and email full login credentials to the seller.
                  </p>
                )}
                {verificationTarget.isEmailVerified && (
                  <p className="mt-1.5 text-xs leading-relaxed text-red-500">
                    Marking this unverified will immediately block the seller&apos;s login access.
                  </p>
                )}
              </div>

              {verificationError && (
                <motion.p
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mb-3 wrap-break-word text-xs text-red-500"
                >
                  {verificationError}
                </motion.p>
              )}

              <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                <motion.button
                  type="button"
                  whileHover={isTogglingVerification ? undefined : { y: -1 }}
                  whileTap={isTogglingVerification ? undefined : { scale: 0.96 }}
                  transition={{ type: "spring", stiffness: 380, damping: 20 }}
                  onClick={() => setVerificationTarget(null)}
                  className="w-full cursor-pointer rounded-lg border border-gray-200 px-4 py-2 text-xs font-medium text-gray-600 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto sm:text-sm"
                  disabled={isTogglingVerification}
                >
                  Cancel
                </motion.button>

                <motion.button
                  type="button"
                  whileHover={isTogglingVerification ? undefined : { y: -1 }}
                  whileTap={isTogglingVerification ? undefined : { scale: 0.96 }}
                  transition={{ type: "spring", stiffness: 380, damping: 20 }}
                  onClick={handleVerifyConfirm}
                  disabled={isTogglingVerification}
                  className={`w-full cursor-pointer rounded-lg px-4 py-2 text-xs font-semibold text-white transition-colors sm:w-auto sm:text-sm ${verificationTarget.isEmailVerified
                    ? "bg-red-600 hover:bg-red-500"
                    : "bg-emerald-600 hover:bg-emerald-500"
                    } disabled:cursor-not-allowed disabled:opacity-50`}
                >
                  {isTogglingVerification
                    ? "Processing..."
                    : verificationTarget.isEmailVerified
                      ? "Mark Unverified"
                      : "Mark Verified"}
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* delete modal */}
      <SuspendModal
        isOpen={!!suspendTarget}
        onClose={handleSuspendCancel}
        onConfirm={handleSuspendConfirm}
        itemName="Seller"
      />
    </div>
  )
}

export default Seller;