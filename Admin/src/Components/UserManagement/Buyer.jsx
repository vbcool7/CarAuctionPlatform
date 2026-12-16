
import React, { useState, useEffect } from 'react';
import { 
  Users, CheckCircle2, UserCheck, UserX, PlayCircle, Edit2, PauseCircle, ShieldCheck, X,
} from 'lucide-react';
import UserManagementHeader from './UserManagementHeader';
import SearchBar from '../SharedComponents/SearchBar';
import FilterDropdown from '../SharedComponents/FilterDropdown';
import DateRangePicker from '../SharedComponents/DateRangePicker';
import SuspendModal from './Shared/SuspendModal';
import StatsCards from './Shared/StatsCards';
import Pagination from '../SharedComponents/Pagination';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';

import { useBuyerStats, useGetAllBuyers, useReactivateBuyer, useSuspendBuyer, useToggleBuyerVerification } from '../../hooks/useBuyer';
import PageLoader from '../SharedComponents/PageLoader';

const filterConfig = [
  {
    label: 'Verification Status',
    key: 'verificationStatus',
    options: ['All', 'Verified', 'Unverified'],
  },
  {
    label: 'Account Status',
    key: 'accountStatus',
    options: ['All', 'Active', 'Suspended'],
  },
  {
    label: 'Status',
    key: 'status',
    options: ['All', 'Pending', 'Approved', 'Rejected'],
  },
];

const mapFiltersToParams = (filters, search, startDate, endDate) => {
  const params = {};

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

function Buyer({ setCurrentPage, onViewBuyer }) {

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [filters, setFilters] = useState({
    verificationStatus: '',
    accountStatus: '',
    status: '',
  });

  const [verificationTarget, setVerificationTarget] = useState(null);
  const [verificationError, setVerificationError] = useState("");

  const [suspendTarget, setSuspendTarget] = useState(null);
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);

  const params = mapFiltersToParams(filters, debouncedSearch, startDate, endDate);

  const { data: buyerList, isLoading, isError } = useGetAllBuyers(page, 10, params);
  const { data: buyerStatsData } = useBuyerStats();
  const { mutate: toggleVerification, isPending: isTogglingVerification } = useToggleBuyerVerification();
  const { mutate: suspendBuyer } = useSuspendBuyer();
  const { mutate: reactivateBuyer } = useReactivateBuyer();

  const totalPages = buyerList?.pagination?.totalPages || 1;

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

  const handleVerifyClick = (buyer) => {
    setVerificationTarget(buyer);
    setVerificationError("");
  };

  const handleVerifyConfirm = () => {
    setVerificationError("");

    const isVerified = !verificationTarget.isEmailVerified;

    toggleVerification(
      { buyerId: verificationTarget._id, isVerified },
      {
        onSuccess: () => {
          toast.success(
            isVerified
              ? "Buyer verified successfully!"
              : "Buyer marked as unverified!"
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

  const updateFilter = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  // suspend buyer
  const handleSuspendClick = (buyer) => {
    setSuspendTarget(buyer);
  };

  const handleSuspendConfirm = (reason) => {
    suspendBuyer(
      { id: suspendTarget._id, reason },
      {
        onSuccess: () => {
          setSuspendTarget(null);
          toast.success('Buyer suspended successfully')
        },
        onError: (err) => {
          toast.error(err?.response?.data?.message || 'Failed to suspend buyer')
        },
      }
    );
  };

  const handleSuspendCancel = () => {
    setSuspendTarget(null);
  };

  // reactivate buyer
  const handleReactivateClick = (buyer) => {
    reactivateBuyer(buyer._id, {
      onSuccess: () => {
        toast.success("Buyer reactivated successfully");
      },
      onError: (err) => {
        toast.error(err?.response?.data?.message || 'Failed to suspend buyer');
      },
    }
    );
  };

  // stats
  const buyerStats = [
    {
      title: "Total Buyers",
      value: buyerStatsData?.totalBuyers ?? 0,
      icon: Users,
      theme: "text-blue-600 bg-blue-50",
      subTitle: "Registered on platform",
      subTextColor: "text-slate-500",
      isPositive: true
    },
    {
      title: "Verified Buyers",
      value: buyerStatsData?.verifiedBuyers ?? 0,
      icon: CheckCircle2,
      theme: "text-emerald-600 bg-emerald-50",
      subTitle: "Identity verified",
      subTextColor: "text-green-600",
      isPositive: true
    },
    {
      title: "Active Buyers",
      value: buyerStatsData?.activeBuyers ?? 0,
      icon: UserCheck,
      theme: "text-blue-600 bg-blue-50",
      subTitle: "Currently active",
      subTextColor: "text-blue-600",
      isPositive: true
    },
    {
      title: "Suspended Buyers",
      value: buyerStatsData?.suspendedBuyers ?? 0,
      icon: UserX,
      theme: "text-red-500 bg-red-50",
      subTitle: "Access restricted",
      subTextColor: "text-red-500",
      isPositive: false
    }
  ];

  if (isLoading) {
  return (
    <PageLoader
      title="Loading buyers data..."
      subtitle="Fetching buyer profiles and bidding activity"
    />
  );
}
  if (isError) return <p className="p-10 text-center text-red-500">Failed to load buyer list</p>;

  return (
    <div className='pb-6'>

      {/* heading */}
      <UserManagementHeader
        onAddNew={() => setCurrentPage('add-new-buyer')}
        activeTab="buyers"
        setCurrentPage={setCurrentPage} />

      {/* stats */}
      <StatsCards stats={buyerStats} />

      {/* search / filter */}
      <div className="my-6 w-full min-w-0 space-y-4 rounded-xl border border-slate-200 bg-white p-3.5 sm:p-4">
        <div className="flex flex-wrap items-center gap-3 xl:flex-nowrap">
          <div className="w-full min-w-0 sm:min-w-65 sm:flex-1">
            <SearchBar
              placeholder="Search by name, email, phone or buyer ID..."
              value={search}
              onChange={(value) => setSearch(value)}
            />
          </div>

          {/* Dynamic Filters */}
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

        {/* Join Date */}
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

      {/* table */}
      <div className="mt-6 w-full overflow-x-auto bg-white border border-gray-200 rounded-lg">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-100 text-xs text-gray-800 uppercase">
              <th className="min-w-30 px-6 py-4 font-medium">User ID</th>
              <th className="min-w-50 px-6 py-4 font-semibold">User</th>
              <th className="min-w-50 px-6 py-4 font-medium">Email/Phone</th>
              <th className="min-w-35 px-6 py-4 font-medium">Buyer Type</th>
              <th className="min-w-40 px-6 py-4 font-medium">Joined On</th>
              <th className="min-w-42 px-6 py-4 font-medium">Created By</th>
              <th className="min-w-35 px-6 py-4 font-medium">Acc Status</th>
              <th className="min-w-30 px-6 py-4 font-medium">KYC Status</th>
              <th className="min-w-40 px-6 py-4 text-center font-medium">Actions</th>
            </tr>
          </thead>

          <motion.tbody
            variants={tableBodyVariants}
            initial="hidden"
            animate="visible"
            className="divide-y divide-gray-100"
          >
            {buyerList?.buyers?.length > 0 ? (
              buyerList?.buyers?.map((buyer, index) => (
                <motion.tr
                  key={buyer._id || buyer.buyerId || index}
                  variants={tableRowVariants}
                  className="transition-colors duration-150 hover:bg-gray-50/80"
                >
                  {/* user id */}
                  <td className="px-6 py-4 text-sm font-medium text-gray-600">
                    {buyer.buyerId || '---'}
                  </td>

                  {/* user */}
                  <td className="flex items-center gap-3 px-6 py-4">
                    <img
                      src={buyer.profileImageUrl || "https://thumbs.dreamstime.com/b/default-avatar-profile-icon-vector-social-media-user-image-182145777.jpg"}
                      alt="buyer avatar"
                      className="h-8 w-8 rounded-full bg-gray-200 object-cover"
                    />
                    <div>
                      <p className="text-sm font-bold text-gray-900">
                        {buyer.firstName} {buyer.lastName}
                      </p>
                    </div>
                  </td>

                  {/* email / phone */}
                  <td className="px-6 py-4">
                    <p className="text-sm font-semibold text-gray-800">{buyer.email}</p>
                    <p className="text-xs text-gray-500">{buyer.mobile}</p>
                  </td>

                  {/* Buyer Type */}
                  <td className="px-4 py-4">
                    <span
                      className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold ${buyer.buyerType === "individual"
                        ? "border-slate-200 bg-slate-50 text-slate-700"
                        : buyer.buyerType === "dealer"
                          ? "border-amber-200 bg-amber-50 text-amber-700"
                          : buyer.buyerType === "business"
                            ? "border-blue-200 bg-blue-50 text-blue-700"
                            : "border-slate-200 bg-slate-50 text-slate-500"
                        }`}
                    >
                      {buyer.buyerType
                        ? buyer.buyerType
                          .replace(/_/g, " ")
                          .replace(/\b\w/g, (char) => char.toUpperCase())
                        : "--"}
                    </span>
                  </td>

                  {/* joined on */}
                  <td className="px-6 py-4 text-xs text-gray-600">
                    {buyer.createdAt ? (
                      <>
                        <p>
                          {new Date(buyer.createdAt).toLocaleDateString("en-US", {
                            month: "short",
                            day: "2-digit",
                            year: "numeric",
                          })}
                        </p>
                        <p className="pt-0.5 text-slate-400">
                          {new Date(buyer.createdAt).toLocaleTimeString("en-US", {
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
                      className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold ${buyer.createdBy === "admin"
                        ? "border-amber-200 bg-amber-50 text-amber-700"
                        : buyer.createdBy === "auctionManager"
                          ? "border-blue-200 bg-blue-50 text-blue-700"
                          : "border-emerald-200 bg-emerald-50 text-emerald-700"
                        }`}
                    >
                      {buyer.createdBy === "admin"
                        ? "Admin"
                        : buyer.createdBy === "auctionManager"
                          ? "Auction Manager"
                          : "Self"}
                    </span>
                  </td>

                  {/* account status */}
                  <td className="px-6 py-4">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${buyer.accountStatus === "suspended"
                        ? "border border-red-100 bg-red-50 text-red-600"
                        : "border border-emerald-100 bg-emerald-50 text-emerald-600"
                        }`}
                    >
                      {buyer.accountStatus === "active" ? "Active" : "Suspended"}
                    </span>
                  </td>

                  {/* status */}
                  <td className="px-6 py-4">
                    <span
                      className={`rounded-full border px-2.5 py-1 text-[12px] font-semibold ${buyer.status === "approved"
                        ? "border-green-100 bg-emerald-50 text-emerald-600"
                        : buyer.status === "pending"
                          ? "border-amber-100 bg-amber-50 text-amber-600"
                          : "border-red-100 bg-red-50 text-red-600"
                        }`}
                    >
                      {buyer.status === "approved"
                        ? "Approved"
                        : buyer.status === "pending"
                          ? "Pending"
                          : "Rejected"}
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
                        onClick={() => onViewBuyer(buyer)}
                        className="rounded-lg border border-gray-200 p-1.5 text-amber-600 hover:text-amber-400"
                      >
                        <Edit2 size={16} />
                      </motion.button>

                      <motion.button
                        type="button"
                        whileHover={{ y: -2, scale: 1.08 }}
                        whileTap={{ scale: 0.92 }}
                        transition={{ type: "spring", stiffness: 400, damping: 18 }}
                        onClick={() => handleVerifyClick(buyer)}
                        className="cursor-pointer rounded-lg border border-gray-200 p-1.5 text-blue-600 transition-colors hover:border-blue-200 hover:bg-blue-50/70 hover:text-blue-500"
                      >
                        <ShieldCheck size={16} />
                      </motion.button>

                      {buyer.accountStatus === "suspended" ? (
                        <motion.button
                          type="button"
                          whileHover={{ y: -2, scale: 1.08 }}
                          whileTap={{ scale: 0.92 }}
                          transition={{ type: "spring", stiffness: 400, damping: 18 }}
                          onClick={() => handleReactivateClick(buyer)}
                          className="cursor-pointer rounded-lg border border-gray-200 p-1.5 text-green-700 transition-colors hover:border-green-200 hover:bg-green-50/70 hover:text-green-600"
                        >
                          <PlayCircle size={16} />
                        </motion.button>
                      ) : (
                        <motion.button
                          type="button"
                          whileHover={{ y: -2, scale: 1.08 }}
                          whileTap={{ scale: 0.92 }}
                          transition={{ type: "spring", stiffness: 400, damping: 18 }}
                          onClick={() => handleSuspendClick(buyer)}
                          className="cursor-pointer rounded-lg border border-gray-200 p-1.5 text-red-700 transition-colors hover:border-red-200 hover:bg-red-50/70 hover:text-red-600"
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
                transition={{ duration: 0.25 }}>
                <td
                  colSpan={10}
                  className="px-6 py-10 text-center text-sm text-gray-500">
                  No buyers found matching your criteria.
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
            key="verification-modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => !isTogglingVerification && setVerificationTarget(null)}
            className="fixed inset-0 z-70 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm sm:p-6"
          >
            <motion.div
              key="verification-modal-card"
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ type: "spring", stiffness: 320, damping: 24 }}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-xl bg-white p-4 shadow-lg sm:p-6"
            >
              <div className="mb-4 flex items-center justify-between gap-3">
                <h3 className="flex items-center gap-2 text-sm font-semibold text-gray-900 sm:text-base">
                  <ShieldCheck size={18} className="shrink-0 text-amber-600" />
                  <span className="truncate">Manage Verification</span>
                </h3>
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.08 }}
                  whileTap={{ scale: 0.92 }}
                  transition={{ type: "spring", stiffness: 400, damping: 20 }}
                  onClick={() => setVerificationTarget(null)}
                  disabled={isTogglingVerification}
                  className="cursor-pointer rounded-lg p-1 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <X size={18} />
                </motion.button>
              </div>

              <p className="mb-1 wrap-break-word text-xs text-gray-600 sm:text-sm">
                Buyer:{" "}
                <span className="font-semibold text-gray-900">
                  {verificationTarget.firstName} {verificationTarget.lastName}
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
                    Marking this verified will generate a new password and email full login credentials to the buyer.
                  </p>
                )}
                {verificationTarget.isEmailVerified && (
                  <p className="mt-1.5 text-xs leading-relaxed text-red-500">
                    Marking this unverified will immediately block the buyer&apos;s login access.
                  </p>
                )}
              </div>

              {verificationError && (
                <motion.p
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mb-3 break-words text-xs text-red-500"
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

      {/* suspended modal */}
      <SuspendModal
        isOpen={!!suspendTarget}
        onClose={handleSuspendCancel}
        onConfirm={handleSuspendConfirm}
        itemName="Buyer"
      />
    </div>
  )
}

export default Buyer