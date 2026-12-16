
import React, { useState, useEffect } from 'react';
import { ShieldCheck, UserCheck, Users, UserX } from 'lucide-react';
import FilterDropdown from '../SharedComponents/FilterDropdown';
import SearchBar from '../SharedComponents/SearchBar';
import UserManagementHeader from './UserManagementHeader';
import StatsCards from './Shared/StatsCards';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';

import { useGetAllManagers, useToggleManagerStatus } from '../../hooks/useManager';
import { getPaginationRange } from '../utils/getPaginationRange';
import Pagination from '../SharedComponents/Pagination';
import PageLoader from '../SharedComponents/PageLoader';

const filterConfig = [
  {
    label: 'Status',
    key: 'status',
    options: ['all', 'active', 'inactive'],
  },
];

const mapFiltersToParams = (filters, search) => {
  const params = {};
  if (filters.status) params.status = filters.status;
  if (search.trim()) params.search = search.trim();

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

function Manager({ setCurrentPage, setSelectedManagerId }) {

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [filters, setFilters] = useState({ status: '' });

  const params = mapFiltersToParams(filters, debouncedSearch);

  const { data: managersData, isLoading, isError } = useGetAllManagers({ page, limit: 10, ...params });
  const { mutate: toggleStatus, isPending: isUpdating } = useToggleManagerStatus();

  const managers = managersData?.data || [];
  const totalPages = managersData?.pagination?.totalPages || 1;

  useEffect(() => {
    setPage(1);
  }, [filters, search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
    }, 400);
    return () => clearTimeout(timer);
  }, [search]);

  const updateFilter = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  // stats
  const managerStats = [
    {
      title: "Total Managers",
      value: managers.length ?? 0,
      icon: Users,
      theme: "text-blue-600 bg-blue-50",
      subTitle: "Registered managers",
      subTextColor: "text-slate-500",
      isPositive: true
    },
    {
      title: "Active Managers",
      value: managers.filter(manager => manager.isActive).length ?? 0,
      icon: UserCheck,
      theme: "text-emerald-600 bg-emerald-50",
      subTitle: "Currently active",
      subTextColor: "text-green-600",
      isPositive: true
    },
    {
      title: "Inactive Managers",
      value: managers.filter(manager => !manager.isActive).length ?? 0,
      icon: UserX,
      theme: "text-red-500 bg-red-50",
      subTitle: "Currently inactive",
      subTextColor: "text-red-500",
      isPositive: false
    },
    {
      title: "Assigned Permissions",
      value: new Set(
        managers
          .filter(manager => manager.isActive)
          .flatMap(manager => manager.permissions || [])
      ).size,
      icon: ShieldCheck,
      theme: "text-amber-600 bg-amber-50",
      subTitle: "Currently assigned",
      subTextColor: "text-amber-600",
      isPositive: true
    }
  ];

  // handle toggle status
  const toggleManagerStatus = (manager) => {
    toggleStatus({ id: manager._id, isActive: !manager.isActive },
      {
        onSuccess: (res) => {
          toast.success(res.message || "Manager status updated");
        },
        onError: (err) => {
          toast.error(err.response?.data?.message || 'Failed to update status');
        }
      });
  };

  if (isLoading) {
    return (
      <PageLoader
        title="Loading managers data..."
        subtitle="Fetching manager accounts and permissions"
      />
    );
  }
  if (isError) return <p className="p-10 text-center text-red-500">Failed to load manager list</p>;

  return (
    <div className='pb-6'>

      {/* Header */}
      <UserManagementHeader
        onAddNew={() => setCurrentPage('add-new-manager')}
        activeTab="manager"
        setCurrentPage={setCurrentPage} />

      {/* stats */}
      <StatsCards stats={managerStats} />

      {/* Search / Filter */}
      <div className="my-8 w-full min-w-0 rounded-xl border border-slate-200 bg-white p-3.5 sm:p-4">
        <div className="flex flex-wrap items-center gap-3 md:flex-nowrap">
          <div className="w-full min-w-0 sm:w-auto sm:flex-1">
            <SearchBar
              placeholder="Search by name, email..."
              value={search}
              onChange={(value) => setSearch(value)}
            />
          </div>

          {filterConfig.map(({ label, key, options }) => (
            <div
              key={key}
              className="w-full min-w-0 sm:w-44 md:shrink-0"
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
              setSearch('');
              setFilters({ status: '' });
            }}
            className="ml-auto flex h-9 shrink-0 cursor-pointer items-center gap-1.5 px-1.5 text-xs font-semibold text-amber-600 underline decoration-amber-300 underline-offset-4 transition-colors hover:text-amber-700 hover:decoration-amber-600 md:ml-0"
          >
            Clear Filters
          </motion.button>
        </div>
      </div>

      {/* table */}
      <div className="mt-6 w-full overflow-x-auto bg-white border border-gray-200 rounded-lg">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="text-xs text-gray-800 uppercase bg-gray-100 border-b border-gray-200">
              <th className="px-6 py-4 font-semibold min-w-20">SN</th>
              <th className="px-6 py-4 font-semibold min-w-50">Manager</th>
              <th className="px-6 py-4 font-medium min-w-45">Role</th>
              <th className="px-6 py-4 font-medium min-w-40">Joined On</th>
              <th className="px-6 py-4 font-medium min-w-40">Permissions</th>
              <th className="px-6 py-4 font-medium min-w-30">Status</th>
              <th className="px-6 py-4 font-medium min-w-40">Actions</th>
            </tr>
          </thead>

          <motion.tbody
            variants={tableBodyVariants}
            initial="hidden"
            animate="visible"
            className="divide-y divide-gray-100"
          >
            {managers?.length > 0 ? (
              managers.map((manager, index) => (
                <motion.tr
                  key={manager._id || index}
                  variants={tableRowVariants}
                  className="hover:bg-gray-50/50 transition-colors"
                >
                  {/* SN */}
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center justify-center w-7 h-7 rounded-md bg-gray-50 text-xs font-medium text-gray-500">
                      {index + 1}
                    </span>
                  </td>

                  {/* Manager */}
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full overflow-hidden bg-gray-100 flex items-center justify-center flex-shrink-0">
                        {manager.profilePhoto ? (
                          <img
                            src={manager.profilePhoto}
                            alt={manager.name || "Manager"}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <span className="text-sm font-semibold text-gray-500">
                            {manager.name?.charAt(0).toUpperCase() || "M"}
                          </span>
                        )}
                      </div>

                      <div>
                        <p className="text-sm font-semibold text-gray-800">
                          {manager.name || "N/A"}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          {manager.email || "N/A"}
                        </p>
                      </div>
                    </div>
                  </td>

                  {/* Role */}
                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex px-2.5 py-1 rounded-lg text-xs  border
                  ${manager.role === "admin"
                          ? "bg-blue-50 text-blue-600 border-blue-100"
                          : "bg-amber-50 text-amber-600 border-amber-100"
                        }`}
                    >
                      {manager.role
                        ?.replace(/([a-z])([A-Z])/g, "$1 $2")
                        .replace(/^./, (char) => char.toUpperCase())}
                    </span>
                  </td>

                  {/* Joined On */}
                  <td className="px-6 py-4">
                    {manager.createdAt ? (
                      <div>
                        <p className="text-sm font-medium text-gray-700">
                          {new Date(manager.createdAt).toLocaleDateString(
                            "en-GB",
                            {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                              timeZone: "Asia/Dubai"
                            }
                          )}
                        </p>

                        <p className="text-xs text-gray-400 mt-1">
                          {new Date(manager.createdAt).toLocaleTimeString(
                            "en-GB",
                            {
                              hour: "2-digit",
                              minute: "2-digit",
                              hour12: true,
                              timeZone: "Asia/Dubai"
                            }
                          )}
                        </p>
                      </div>
                    ) : (
                      <span className="text-sm text-gray-400">N/A</span>
                    )}
                  </td>

                  {/* Permissions */}
                  <td className="px-6 py-4">
                    {(() => {
                      const permissionCount = Object.values(manager.permissions || {}).filter(Boolean).length;

                      return (
                        <span className="inline-flex items-center justify-center min-w-8 h-7 px-2 rounded-md bg-purple-50 text-purple-700 text-xs font-semibold">
                          {permissionCount} Access Rights
                        </span>
                      );
                    })()}
                  </td>

                  {/* Status */}
                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium 
                  ${manager.isActive
                          ? "bg-green-50 text-green-600"
                          : "bg-red-50 text-red-500"
                        }`}
                    >
                      {manager.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>

                  {/* Actions */}
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <motion.button
                        type="button"
                        whileHover={{ y: -2, scale: 1.05 }}
                        whileTap={{ scale: 0.94 }}
                        transition={{ type: "spring", stiffness: 400, damping: 18 }}
                        onClick={() => {
                          setSelectedManagerId(manager._id);
                          setCurrentPage('manager-detail')
                        }}
                        className="px-3 py-1.5 text-xs font-medium text-gray-600 bg-gray-50 border border-gray-100 hover:bg-gray-100 rounded-md transition-colors cursor-pointer"
                      >
                        View
                      </motion.button>

                      <motion.button
                        type="button"
                        whileHover={{ y: -2, scale: 1.05 }}
                        whileTap={{ scale: 0.94 }}
                        transition={{ type: "spring", stiffness: 400, damping: 18 }}
                        onClick={() => toggleManagerStatus(manager)}
                        disabled={isUpdating}
                        className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer
                    ${manager.isActive
                            ? "text-red-500 bg-red-50 hover:bg-red-100 border border-red-100"
                            : "text-green-600 bg-green-50 hover:bg-green-100 border border-green-100"
                          }`}
                      >
                        {isUpdating
                          ? "Updating..."
                          : manager.isActive
                            ? "Deactivate"
                            : "Activate"
                        }
                      </motion.button>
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
                  colSpan={7}
                  className="px-6 py-10 text-center text-sm text-gray-500"
                >
                  No managers found matching your criteria.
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
    </div>
  )
}

export default Manager;