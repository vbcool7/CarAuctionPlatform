
import React, { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle, Clock, Eye, FileText, FolderOpen, MessageSquare } from 'lucide-react';

import SearchBar from '../../SharedComponents/SearchBar';
import FilterDropdown from '../../SharedComponents/FilterDropdown';
import DateRangePicker from '../../SharedComponents/DateRangePicker';
import Pagination from '../../SharedComponents/Pagination';
import PageLoader from '../../SharedComponents/PageLoader';
import { motion } from 'framer-motion';

import { useQueryClient } from '@tanstack/react-query';
import { useAdminSocket } from '../../../socket/AdminSocketProvider';

import { formatPrice, toYMD, fmtDate, fmtTime, formatLabel } from '../../utils/formatter';
import { useGetAllDisputes, useGetDisputeCategories } from '../../../hooks/useDispute';

const STATUS_META = {
  open: { label: 'Open', style: 'bg-blue-50 text-blue-600' },
  under_review: { label: 'Under Review', style: 'bg-amber-50 text-amber-600' },
  resolved: { label: 'Resolved', style: 'bg-emerald-50 text-emerald-600' },
  rejected: { label: 'Rejected', style: 'bg-rose-50 text-rose-600' },
  closed: { label: 'Closed', style: 'bg-slate-100 text-slate-600' },
  withdrawn: { label: 'Withdrawn', style: 'bg-slate-100 text-slate-500' },
};

const OUTCOME_LABEL = {
  refund_buyer: 'Buyer refunded',
  release_seller: 'Seller released',
};

const tabs = [
  { id: 'all', label: 'All', status: '' },
  { id: 'open', label: 'Open', status: 'open' },
  { id: 'under_review', label: 'Under Review', status: 'under_review' },
  { id: 'resolved', label: 'Resolved', status: 'resolved' },
  { id: 'rejected', label: 'Rejected', status: 'rejected' },
  { id: 'closed', label: 'Closed', status: 'closed' },
  { id: 'withdrawn', label: 'Withdrawn', status: 'withdrawn' },
];

const initials = (name) =>
  String(name || '?')
    .split(' ')
    .filter(Boolean)
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

const roleLabel = (role) => (role === 'seller' ? 'Seller' : 'Buyer');

function AllDisputes({ setCurrentPage, setSelectedAllDisputeId }) {

  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [filters, setFilters] = useState({ categoryId: '', raisedByRole: '', sortBy: 'newest' });

  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);

  const { data, isLoading, isError, isPlaceholderData } = useGetAllDisputes({
    page,
    limit: 10,
    search: debouncedSearch,
    status,
    categoryId: filters.categoryId,
    raisedByRole: filters.raisedByRole,
    sortBy: filters.sortBy,
    startDate: startDate ? toYMD(startDate) : '',
    endDate: endDate ? toYMD(endDate) : '',
  });

  const { data: catData } = useGetDisputeCategories({ page: 1, limit: 50 });

  const disputes = data?.disputes ?? [];
  const stats = data?.stats ?? {};
  const staleAfterDays = data?.staleAfterDays ?? 7;
  const totalPages = data?.pagination?.totalPages || 1;

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 400);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    setPage(1);
  }, [status, filters, debouncedSearch, startDate, endDate]);

  const socket = useAdminSocket();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!socket) return;
    const refresh = () => queryClient.invalidateQueries({
      predicate: (q) => JSON.stringify(q.queryKey).toLowerCase().includes('dispute'),
    });
    socket.on('dispute:message', refresh);
    socket.on('dispute:read', refresh);
    return () => {
      socket.off('dispute:message', refresh);
      socket.off('dispute:read', refresh);
    };
  }, [socket, queryClient]);

  const updateFilter = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  if (isLoading) {
    return(
      <PageLoader
  title="Loading disputes..."
  subtitle="Fetching active and resolved auction disputes"
/>
    )
  }
  if (isError) return <p className="p-10 text-center text-red-500">Failed to load disputes</p>;

  const filterConfig = [
    {
      label: 'All Categories',
      key: 'categoryId',
      options: [
        { label: 'All Categories', value: '' },
        ...(catData?.categories ?? []).map((c) => ({ label: c.name, value: c._id })),
      ],
    },
    {
      label: 'Raised By',
      key: 'raisedByRole',
      options: [
        { label: 'Raised By (All)', value: '' },
        { label: 'Buyer', value: 'buyer' },
        { label: 'Seller', value: 'seller' },
      ],
    },
    {
      label: 'Sort By',
      key: 'sortBy',
      options: [
        { label: 'Newest', value: 'newest' },
        { label: 'Oldest', value: 'oldest' },
      ],
    },
  ];

  const pct = (n) => (stats.total ? `${((Number(n || 0) / stats.total) * 100).toFixed(1)}% of total` : '0% of total');

  // stats data
  const statsData = [
    {
      title: 'Total Disputes',
      value: Number(stats.total || 0).toLocaleString(),
      subTitle: 'All time',
      icon: FileText,
      theme: 'bg-purple-50',
      iconColor: 'text-purple-600',
    },
    {
      title: 'Open',
      value: Number(stats.open || 0).toLocaleString(),
      subTitle: pct(stats.open),
      icon: FolderOpen,
      theme: 'bg-blue-50',
      iconColor: 'text-blue-600',
    },
    {
      title: 'Under Review',
      value: Number(stats.under_review || 0).toLocaleString(),
      subTitle: pct(stats.under_review),
      icon: Clock,
      theme: 'bg-amber-50',
      iconColor: 'text-amber-500',
    },
    {
      title: 'Resolved',
      value: Number(stats.resolved || 0).toLocaleString(),
      subTitle: pct(stats.resolved),
      icon: CheckCircle,
      theme: 'bg-green-50',
      iconColor: 'text-green-600',
    },
    {
      title: 'Overdue',
      value: Number(stats.stale || 0).toLocaleString(),
      subTitle: `Open for ${staleAfterDays}+ days`,
      icon: AlertTriangle,
      theme: 'bg-red-50',
      iconColor: 'text-red-500',
    },
  ];

  return (
    <div className='pb-6'>

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
        className="flex flex-col gap-4 sm:gap-5 md:flex-row md:items-center md:justify-between pb-5 sm:pb-6"
      >
        <div className="min-w-0">
          <motion.h1
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.35, delay: 0.05, ease: "easeOut" }}
            className="text-lg sm:text-xl md:text-2xl font-bold text-[#0B1E3D] truncate"
          >
            All Disputes
          </motion.h1>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.35, delay: 0.12, ease: "easeOut" }}
            className="mt-1.5 sm:mt-2 flex flex-wrap items-center gap-y-1 text-xs md:text-[13px]"
          >
            <motion.span
              whileHover={{ x: 1 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => setCurrentPage("dashboard")}
              className="cursor-pointer text-slate-500 hover:text-[#D97706] transition-colors whitespace-nowrap"
            >
              Dashboard
            </motion.span>

            <span className="mx-1.5 sm:mx-2 text-slate-300 select-none">/</span>
            <span className="text-slate-500 whitespace-nowrap">
              Dispute Management
            </span>

            <span className="mx-1.5 sm:mx-2 text-slate-300 select-none">/</span>
            <span className="font-medium text-[#D97706] whitespace-nowrap">
              All Disputes
            </span>
          </motion.div>
        </div>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        {statsData.map((stat, index) => {
          const Icon = stat.icon;

          return (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                type: "spring",
                stiffness: 300,
                damping: 24,
                delay: index * 0.06,
              }}
              whileHover={{ y: -6 }}
              className="group relative overflow-hidden bg-white rounded-2xl border border-slate-200/70 p-4 shadow-md hover:shadow-xl hover:border-amber-200 transition-[box-shadow,border-color] duration-300"
            >
              <div className="absolute -right-8 -top-8 w-24 h-24 rounded-full bg-slate-50 group-hover:bg-amber-50/70 transition-colors duration-300" />

              <div className="relative flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 block mb-2 truncate">
                    {stat.title}
                  </span>

                  <h4 className="text-xl font-bold text-[#0B1E3D] tracking-tight transition-colors duration-300 group-hover:text-amber-600 truncate">
                    {stat.value}
                  </h4>

                  <span className="text-[11px] font-medium mt-1.5 block text-slate-400 truncate">
                    {stat.subTitle}
                  </span>
                </div>

                <div
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3 ${stat.theme} ${stat.iconColor}`}
                >
                  <Icon className="w-5.5 h-5.5" />
                </div>
              </div>

              <div className="absolute bottom-0 left-0 h-0.75 w-0 bg-amber-500 transition-all duration-300 group-hover:w-full" />
            </motion.div>
          );
        })}
      </div>

      {/* Search / Filter */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
        className="my-5 sm:my-6 bg-white rounded-2xl border border-slate-200/80 hover:border-amber-200/80 p-3.5 sm:p-4 shadow-sm hover:shadow-md transition-[box-shadow,border-color] duration-300 space-y-3.5 sm:space-y-4"
      >
        {/* Row 1: Search + Filter Dropdowns */}
        <div className="flex flex-col md:flex-row md:flex-wrap xl:flex-nowrap items-stretch md:items-center gap-3">
          <div className="w-full md:flex-1 md:min-w-60">
            <SearchBar
              placeholder="Search by dispute ID, order ID, listing ID, vehicle, buyer or seller..."
              value={search}
              onChange={(value) => setSearch(value)}
            />
          </div>

          {filterConfig.map(({ label, key, options }) => (
            <div
              key={key}
              className="w-full sm:w-[calc(50%-0.375rem)] md:w-44 xl:w-44 shrink-0"
            >
              <FilterDropdown
                label={label}
                options={options}
                value={filters[key]}
                onChange={(value) => updateFilter(key, value)}
              />
            </div>
          ))}
        </div>

        {/* Row 2: Date Range Picker + Clear Filters */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="w-full sm:w-auto min-w-0">
            <DateRangePicker
              startDate={startDate}
              endDate={endDate}
              onChange={(update) => {
                setStartDate(update[0]);
                setEndDate(update[1]);
              }}
            />
          </div>

          <motion.button
            type="button"
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => {
              setSearch('');
              setDebouncedSearch('');
              setStatus('');
              setFilters({ categoryId: '', raisedByRole: '', sortBy: 'newest' });
              setStartDate(null);
              setEndDate(null);
              setPage(1);
            }}
            className="flex items-center justify-center gap-1.5 h-9 px-3 sm:px-2.5 self-end sm:self-auto shrink-0 rounded-xl text-xs font-semibold text-[#D97706] hover:text-[#B45309] hover:bg-amber-50/70 underline underline-offset-4 decoration-amber-300 hover:decoration-[#D97706] transition-colors cursor-pointer"
          >
            Clear Filters
          </motion.button>
        </div>
      </motion.div>

      {/* Tabs */}
      <div className="flex items-center gap-5 sm:gap-8 border-b border-slate-100 mb-5 sm:mb-6 overflow-x-auto no-scrollbar">
        {tabs.map((tab) => {
          const isActive = status === tab.status;
          const count = tab.status ? (stats[tab.status] ?? 0) : (stats.total ?? 0);

          return (
            <motion.button
              key={tab.id}
              type="button"
              whileTap={{ scale: 0.97 }}
              onClick={() => setStatus(tab.status)}
              className={`relative pb-3 text-xs sm:text-[14px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${isActive
                ? "text-[#0B1E3D] font-semibold"
                : "text-slate-500 hover:text-[#0B1E3D]"
                }`}
            >
              <span className="inline-flex items-center gap-1.5">
                <span>{tab.label}</span>
                <span
                  className={`text-[11px] transition-colors ${isActive ? "text-[#D97706] font-semibold" : "text-slate-400"
                    }`}
                >
                  ({count})
                </span>
              </span>

              {isActive && (
                <motion.span
                  layoutId="disputeActiveTabLine"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-[#D97706]"
                />
              )}
            </motion.button>
          );
        })}
      </div>

      {/* Table */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
        className="overflow-x-auto rounded-2xl bg-white border border-slate-200/80 shadow-sm hover:shadow-md transition-shadow duration-300"
      >
        <table className="w-full text-left table-fixed ">
          <thead className="bg-slate-50/90 border-b border-slate-200/70 text-[#0B1E3D]/75 uppercase text-[11px] font-bold tracking-wider">
            <tr>
              <th className="px-4 py-3.5 w-26">Activity</th>
              <th className="px-5 py-3.5 w-40">Dispute ID</th>
              <th className="px-5 py-3.5 w-45">Order / Vehicle</th>
              <th className="px-5 py-3.5 w-44">Category</th>
              <th className="px-5 py-3.5 w-48">Raised By</th>
              <th className="px-5 py-3.5 w-48">Against</th>
              <th className="px-5 py-3.5 w-36">Amount</th>
              <th className="px-5 py-3.5 w-40">Status</th>
              <th className="px-5 py-3.5 w-32">Raised On</th>
              <th className="px-4 py-3.5 w-20 text-center">Actions</th>
            </tr>
          </thead>

          <tbody
            className={`divide-y divide-slate-100 transition-opacity duration-200 ${isPlaceholderData ? "opacity-50 pointer-events-none" : ""
              }`}
          >
            {disputes.length > 0 ? (
              disputes.map((d, index) => {
                const meta = STATUS_META[d.status] || STATUS_META.closed;

                return (
                  <motion.tr
                    key={d._id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      type: "spring",
                      stiffness: 320,
                      damping: 26,
                      delay: Math.min(index * 0.03, 0.3),
                    }}
                    className="group hover:bg-amber-50/35 transition-colors duration-200 text-[13px]"
                  >
                    {/* Unread badge */}
                    <td className="px-4 py-3.5 align-middle">
                      {d.unread > 0 ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-amber-50 text-[#D97706] shadow-2xs">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#D97706]" />
                          <span>{d.unread > 99 ? "99+" : `${d.unread} New`}</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-500">
                          NA
                        </span>
                      )}
                    </td>

                    {/* Dispute ID */}
                    <td className="py-3.5 px-5 align-middle">
                      <div className="font-semibold text-[#0B1E3D] group-hover:text-[#D97706] transition-colors truncate">
                        {d.disputeId}
                      </div>
                      {d.daysOpen != null && (
                        <div
                          className={`mt-0.5 flex items-center gap-1 text-[11px] font-medium ${d.isStale ? "text-red-600" : "text-slate-400"
                            }`}
                        >
                          {d.isStale && <AlertTriangle size={12} className="shrink-0" />}
                          <span className="truncate">
                            {d.isStale ? `Overdue · ${d.daysOpen}d open` : `${d.daysOpen}d open`}
                          </span>
                        </div>
                      )}
                    </td>

                    {/* Order / Vehicle */}
                    <td className="py-3.5 px-5 align-middle">
                      <div className="font-semibold text-[#0B1E3D] truncate">
                        {d.orderNumber || "---"}
                      </div>
                      <div
                        className="text-[11px] text-slate-500 truncate mt-0.5"
                        title={d.vehicleTitle || ""}>
                        {formatLabel(d.vehicleTitle) || d.listingId || "---"}
                      </div>
                    </td>

                    {/* Category */}
                    <td className="py-3.5 px-5 align-middle text-slate-700 font-medium truncate"
                      title={d.category?.name}>
                      {d.category?.name || "---"}
                    </td>

                    {/* Raised By */}
                    <td className="py-3.5 px-5 align-middle">
                      <div className="flex items-center gap-2.5">
                        <span className="w-7 h-7 shrink-0 rounded-full bg-[#0B1E3D]/10 text-[#0B1E3D] flex items-center justify-center text-[11px] font-bold">
                          {initials(d.raisedBy?.name)}
                        </span>
                        <div className="min-w-0">
                          <div className="font-medium text-slate-800 truncate">
                            {d.raisedBy?.name || "---"}
                          </div>
                          <div className="text-[11px] text-slate-400 truncate">
                            {roleLabel(d.raisedBy?.role)}
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Against */}
                    <td className="py-3.5 px-5 align-middle">
                      <div className="flex items-center gap-2.5">
                        <span className="w-7 h-7 shrink-0 rounded-full bg-amber-100 text-[#B45309] flex items-center justify-center text-[11px] font-bold">
                          {initials(d.against?.name)}
                        </span>
                        <div className="min-w-0">
                          <div className="font-medium text-slate-800 truncate">
                            {d.against?.name || "---"}
                          </div>
                          <div className="text-[11px] text-slate-400 truncate">
                            {roleLabel(d.against?.role)}
                            {d.isStale || d.status === "open" || d.status === "under_review"
                              ? d.hasResponse
                                ? " · Responded"
                                : " · No response"
                              : ""}
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Amount */}
                    <td className="py-3.5 px-5 align-middle font-bold text-[#0B1E3D] tabular-nums">
                      {formatPrice(d.amount)}
                    </td>

                    {/* Status */}
                    <td className="py-3.5 px-5 align-middle">
                      <span className={`px-2.5 py-1 rounded-full text-[11px] font-semibold inline-block ${meta.style}`}>
                        {meta.label}
                      </span>
                      {d.outcome && (
                        <div className="mt-1 text-[11px] font-medium text-slate-500 truncate">
                          {OUTCOME_LABEL[d.outcome]}
                        </div>
                      )}
                    </td>

                    {/* Raised Date */}
                    <td className="py-3.5 px-5 align-middle text-[12px] leading-tight">
                      <div className="font-semibold text-slate-800 tabular-nums">
                        {fmtDate(d.createdAt)}
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5 tabular-nums">
                        {fmtTime(d.createdAt)}
                      </div>
                    </td>

                    {/* Actions */}
                    <td className="py-3.5 px-4 align-middle text-center">
                      <motion.button
                        type="button"
                        whileHover={{ scale: 1.08 }}
                        whileTap={{ scale: 0.94 }}
                        onClick={() => {
                          setSelectedAllDisputeId(d._id);
                          setCurrentPage("all-disputes-detail");
                        }}
                        title="View dispute"
                        className="inline-flex items-center justify-center p-2 rounded-xl text-slate-500 hover:text-[#0B1E3D] hover:bg-amber-100/70 transition-colors cursor-pointer">
                        <Eye className="w-4 h-4" />
                      </motion.button>
                    </td>
                  </motion.tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={10} className="px-6 py-14 text-center">
                  <motion.div
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.25 }}
                    className="flex flex-col items-center justify-center"
                  >
                    <p className="text-sm font-semibold text-[#0B1E3D]">No Data Found</p>
                    <p className="text-xs text-slate-400 mt-1">
                      There are no disputes to display.
                    </p>
                  </motion.div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </motion.div>

      {/* Pagination */}
      <Pagination
        page={page}
        totalPages={totalPages}
        setPage={setPage}
      />
    </div>
  )
}

export default AllDisputes;