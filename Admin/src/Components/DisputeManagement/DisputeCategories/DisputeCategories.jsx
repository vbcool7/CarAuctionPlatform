
import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Plus, Pencil, Tags, CheckCircle, XCircle } from 'lucide-react';
import SearchBar from '../../SharedComponents/SearchBar';
import FilterDropdown from '../../SharedComponents/FilterDropdown';
import Pagination from '../../SharedComponents/Pagination';
import PageLoader from '../../SharedComponents/PageLoader';
import { motion } from 'framer-motion';

import { useGetDisputeCategories, useUpdateDisputeCategory } from '../../../hooks/useDispute';
import { getDisputeIcon } from '../../utils/disputeIcons';

const APPLIES_LABEL = { buyer: 'Buyer', seller: 'Seller', both: 'Buyer & Seller' };

const tabs = [
  { id: 'all', label: 'All', status: '' },
  { id: 'active', label: 'Active', status: 'active' },
  { id: 'inactive', label: 'Inactive', status: 'inactive' },
];

const appliesOptions = [
  { label: 'Applies To (All)', value: '' },
  { label: 'Buyer', value: 'buyer' },
  { label: 'Seller', value: 'seller' },
  { label: 'Buyer & Seller', value: 'both' },
];

function DisputeCategories({ setCurrentPage, setSelectedCategoryId }) {

  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('');
  const [appliesTo, setAppliesTo] = useState('');
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  const { data, isLoading, isError, isPlaceholderData } = useGetDisputeCategories({
    page, limit: 10, search: debouncedSearch, status, appliesTo,
  });
  const update = useUpdateDisputeCategory();

  const categories = data?.categories ?? [];
  const stats = data?.stats ?? {};
  const totalPages = data?.pagination?.totalPages || 1;

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 400);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    setPage(1);
  }, [status, appliesTo, debouncedSearch]);

  // toggle status
  const toggleActive = (c) => {
    const next = !c.isActive;
    const ok = window.confirm(
      next
        ? `Activate "${c.name}"?`
        : `Deactivate "${c.name}"? This category will not be visible in new disputes. Existing disputes will remain unaffected.`
    );
    if (!ok) return;

    update.mutate({ id: c._id, isActive: next }, {
      onSuccess: () => toast.success(next ? 'Category activated' : 'Category deactivated'),
      onError: (err) => toast.error(err?.response?.data?.message || 'Something went wrong'),
    });
  };

  if (isLoading) {
    return(
      <PageLoader
  title="Loading dispute categories..."
  subtitle="Fetching configured dispute types and rules"
/>
    )
  }
  if (isError) return <p className="p-10 text-center text-red-500">Failed to load categories</p>;

  const statsData = [
    { title: 'Total Categories', value: stats.total || 0, icon: Tags, theme: 'bg-purple-50', iconColor: 'text-purple-600' },
    { title: 'Active', value: stats.active || 0, icon: CheckCircle, theme: 'bg-green-50', iconColor: 'text-green-600' },
    { title: 'Inactive', value: stats.inactive || 0, icon: XCircle, theme: 'bg-red-50', iconColor: 'text-red-500' },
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
            Dispute Categories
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
              Dispute Categories
            </span>
          </motion.div>
        </div>

        <motion.button
          type="button"
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3, delay: 0.14, ease: "easeOut" }}
          whileHover={{ scale: 1.03, y: -1 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => setCurrentPage("add-new-category")}
          className="group relative overflow-hidden w-full sm:w-auto shrink-0 inline-flex items-center justify-center gap-2.5 rounded-xl bg-linear-to-r from-[#0B1E3D] via-[#15315E] to-[#0B1E3D] px-4.5 py-2.5 text-xs sm:text-sm font-semibold text-white shadow-md shadow-[#0B1E3D]/20 hover:shadow-lg hover:shadow-[#D97706]/25 transition-shadow duration-300 cursor-pointer"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -translate-x-full bg-linear-to-r from-transparent via-white/15 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-full"
          />
          <span className="relative z-10 flex h-5 w-5 items-center justify-center rounded-md bg-linear-to-br from-[#D97706] to-[#F59E0B] text-white shadow-2xs transition-transform duration-300 group-hover:rotate-90">
            <Plus size={13} strokeWidth={2.5} />
          </span>

          <span className="relative z-10 tracking-wide">Add Category</span>
        </motion.button>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {statsData.map((s, index) => {
          const Icon = s.icon;

          return (
            <motion.div
              key={s.title}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                type: "spring",
                stiffness: 300,
                damping: 24,
                delay: index * 0.06,
              }}
              whileHover={{ y: -5 }}
              className="group relative overflow-hidden bg-white rounded-2xl border border-slate-200/70 p-4 sm:p-5 shadow-md hover:shadow-xl hover:border-amber-200 transition-[box-shadow,border-color] duration-300 flex items-center justify-between gap-4"
            >
              <div className="absolute -right-8 -top-8 w-24 h-24 rounded-full bg-slate-50 group-hover:bg-amber-50/70 transition-colors duration-300" />

              <div className="relative min-w-0 flex-1">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 block mb-1.5 truncate">
                  {s.title}
                </span>

                <h4 className="text-xl font-bold text-[#0B1E3D] tracking-tight transition-colors duration-300 group-hover:text-amber-600 truncate">
                  {Number(s.value).toLocaleString()}
                </h4>
              </div>

              <div
                className={`relative w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3 ${s.theme} ${s.iconColor}`}
              >
                <Icon className="w-5.5 h-5.5" />
              </div>

              {/* Bottom accent */}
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
        className="my-5 sm:my-6 bg-white rounded-2xl border border-slate-200/80 hover:border-amber-200/80 p-3.5 sm:p-4 shadow-sm hover:shadow-md transition-[box-shadow,border-color] duration-300"
      >
        <div className="flex flex-col sm:flex-row sm:flex-wrap lg:flex-nowrap items-stretch sm:items-center gap-3">
          <div className="w-full sm:flex-1 min-w-0">
            <SearchBar
              placeholder="Search category name..."
              value={search}
              onChange={(v) => setSearch(v)}
            />
          </div>

          <div className="w-full sm:w-52 shrink-0">
            <FilterDropdown
              label="Applies To (All)"
              options={appliesOptions}
              value={appliesTo}
              onChange={(v) => setAppliesTo(v)}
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
              setAppliesTo('');
              setPage(1);
            }}
            className="h-9 px-3 sm:px-2.5 self-end sm:self-auto shrink-0 inline-flex items-center justify-center rounded-xl text-xs font-semibold text-[#D97706] hover:text-[#B45309] hover:bg-amber-50/70 underline underline-offset-4 decoration-amber-300 transition-colors cursor-pointer"
          >
            Clear Filters
          </motion.button>
        </div>
      </motion.div>

      {/* Tabs */}
      <div className="flex items-center gap-6 sm:gap-8 border-b border-slate-100 mb-6 overflow-x-auto no-scrollbar">
        {tabs.map((tab) => {
          const isActive = status === tab.status;
          const count = tab.status ? (stats[tab.status] ?? 0) : (stats.total ?? 0);

          return (
            <motion.button
              key={tab.id}
              type="button"
              whileTap={{ scale: 0.97 }}
              onClick={() => setStatus(tab.status)}
              className={`relative pb-3 text-[13px] sm:text-[14px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${isActive
                ? "text-[#0B1E3D] font-semibold"
                : "text-slate-500 hover:text-[#0B1E3D]"
                }`}
            >
              <span className="inline-flex items-center gap-1.5">
                <span>{tab.label}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[11px] font-medium transition-colors ${isActive
                    ? "bg-amber-50 text-[#D97706] font-semibold"
                    : "text-slate-400 group-hover:text-slate-600"
                    }`}
                >
                  ({count})
                </span>
              </span>

              {isActive && (
                <motion.span
                  layoutId="disputeOriginalUnderline"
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
        <table className="w-full text-left table-fixed">
          <thead className="bg-slate-50/90 border-b border-slate-200/70 text-[#0B1E3D]/75 uppercase text-[11px] font-bold tracking-wider">
            <tr>
              <th className="px-5 py-3.5 w-32">Category ID</th>
              <th className="px-5 py-3.5 w-64">Category</th>
              <th className="px-5 py-3.5 w-64">Description</th>
              <th className="px-5 py-3.5 w-36">Applies To</th>
              <th className="px-5 py-3.5 w-36">Disputes</th>
              <th className="px-5 py-3.5 w-28">Status</th>
              <th className="px-5 py-3.5 w-44 text-center">Actions</th>
            </tr>
          </thead>

          <tbody
            className={`divide-y divide-slate-100 transition-opacity duration-200 ${isPlaceholderData ? "opacity-50 pointer-events-none" : ""
              }`}
          >
            {categories.length > 0 ? (
              categories.map((c, index) => {
                const Icon = getDisputeIcon(c.icon);

                return (
                  <motion.tr
                    key={c._id}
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
                    {/* Dispute Category ID */}
                    <td className="px-5 py-4 align-middle text-[12px] font-mono font-medium text-[#0B1E3D]/80 truncate">
                      {c.disputeCategoryId}
                    </td>

                    {/* Category Name + Icon */}
                    <td className="px-5 py-4 align-middle">
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="w-9 h-9 shrink-0 rounded-xl bg-amber-50 text-[#D97706] group-hover:bg-[#0B1E3D] group-hover:text-[#F59E0B] flex items-center justify-center transition-colors duration-300">
                          <Icon size={16} />
                        </span>
                        <span
                          className="font-semibold text-[#0B1E3D] group-hover:text-[#D97706] transition-colors truncate"
                          title={c.name}
                        >
                          {c.name}
                        </span>
                      </div>
                    </td>

                    {/* Description */}
                    <td className="px-5 py-4 align-middle text-slate-600">
                      <div className="line-clamp-2 leading-relaxed" title={c.description || ""}>
                        {c.description || "—"}
                      </div>
                    </td>

                    {/* Applies To */}
                    <td className="px-5 py-4 align-middle font-medium text-slate-700 truncate">
                      {APPLIES_LABEL[c.appliesTo] || c.appliesTo}
                    </td>

                    {/* Total, Open */}
                    <td className="px-5 py-4 align-middle tabular-nums">
                      <div className="font-semibold text-[#0B1E3D]">{c.disputes || 0} total</div>
                      <div className="text-[11px] text-slate-400 mt-0.5">{c.openDisputes || 0} open</div>
                    </td>

                    {/* Active / Inactive Badge */}
                    <td className="px-5 py-4 align-middle">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[11px] font-semibold inline-block ${c.isActive
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-slate-100 text-slate-500"
                          }`}
                      >
                        {c.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="px-5 py-4 align-middle">
                      <div className="flex items-center justify-center gap-2">
                        <motion.button
                          type="button"
                          whileHover={{ scale: 1.08 }}
                          whileTap={{ scale: 0.94 }}
                          title="Edit category"
                          onClick={() => {
                            setSelectedCategoryId(c._id);
                            setCurrentPage("edit-dispute-category");
                          }}
                          className="p-1.5 rounded-xl text-slate-500 hover:text-[#0B1E3D] hover:bg-amber-100/70 transition-colors cursor-pointer"
                        >
                          <Pencil size={15} />
                        </motion.button>

                        <motion.button
                          type="button"
                          whileHover={{ scale: 1.03 }}
                          whileTap={{ scale: 0.96 }}
                          disabled={update.isPending}
                          onClick={() => toggleActive(c)}
                          className={`rounded-xl px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer disabled:opacity-50 ${c.isActive
                            ? "bg-slate-100 text-slate-700 hover:bg-amber-50 hover:text-[#D97706]"
                            : "bg-amber-50 text-[#D97706] hover:bg-[#0B1E3D] hover:text-white"
                            }`}
                        >
                          {c.isActive ? "Deactivate" : "Activate"}
                        </motion.button>
                      </div>
                    </td>
                  </motion.tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={7} className="px-6 py-14 text-center">
                  <motion.div
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.25 }}
                    className="flex flex-col items-center justify-center"
                  >
                    <p className="text-sm font-semibold text-[#0B1E3D]">No Data Found</p>
                    <p className="text-xs text-slate-400 mt-1">
                      There are no categories to display.
                    </p>
                  </motion.div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </motion.div>

      <p className="mt-3 text-[11px] text-slate-400">Categories cannot be deleted; they can only be deactivated to preserve records of existing disputes.</p>

      {/* Pagination */}
      <Pagination
        page={page}
        totalPages={totalPages}
        setPage={setPage}
      />
    </div>
  );
}

export default DisputeCategories;