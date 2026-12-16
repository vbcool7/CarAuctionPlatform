import React, { useEffect, useState } from 'react';
import { Car, Inbox, Mail, MessageSquare, Phone, X } from 'lucide-react';

import SearchBar from '../SharedComponents/SearchBar';
import FilterDropdown from '../SharedComponents/FilterDropdown';
import PageLoader from '../SharedComponents/PageLoader';

import { useGetAllContacts, useUpdateContact } from '../../hooks/useContact';

const STATUS_OPTIONS = [
  { value: 'new', label: 'New' },
  { value: 'contacted', label: 'Contacted' },
  { value: 'closed', label: 'Closed' },
  { value: 'spam', label: 'Spam' },
];

const STATUS_STYLE = {
  new: 'bg-blue-50 text-blue-700 border-blue-200',
  contacted: 'bg-amber-50 text-amber-700 border-amber-200',
  closed: 'bg-green-50 text-green-700 border-green-200',
  spam: 'bg-slate-100 text-slate-500 border-slate-200',
};

const TYPE_TABS = [
  { value: '', label: 'All' },
  { value: 'contact', label: 'Contact Messages' },
  { value: 'sell_car', label: 'Callback Requests' },
];

const pretty = (s) =>
  String(s || '').replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

const fmtDate = (d) =>
  d ? new Date(d).toLocaleString('en-GB', { timeZone: 'Asia/Dubai', dateStyle: 'medium', timeStyle: 'short' }) : '-';

const vehicleText = (v) =>
  [v?.year, v?.make, v?.model].filter(Boolean).join(' ') || '-';

const StatusBadge = ({ status }) => (
  <span className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-medium ${STATUS_STYLE[status] || STATUS_STYLE.new}`}>
    {pretty(status)}
  </span>
);

const StatCard = ({ label, value, tone }) => (
  <div className="rounded-xl border border-slate-200 bg-white p-4">
    <p className="text-xs text-slate-500">{label}</p>
    <p className={`mt-1 text-2xl font-bold ${tone || 'text-[#0B1E3D]'}`}>
      {typeof value === 'number' ? value.toLocaleString() : value}
    </p>
  </div>
);

// ---------------- detail modal ----------------
function InquiryModal({ item, onClose }) {
  const { mutate, isPending } = useUpdateContact();
  const [status, setStatus] = useState(item.status);
  const [note, setNote] = useState(item.adminNote || '');

  const changed = status !== item.status || note.trim() !== (item.adminNote || '');

  const handleSave = () => {
    const body = { id: item._id };
    if (status !== item.status) body.status = status;
    if (note.trim() !== (item.adminNote || '')) body.adminNote = note.trim();
    mutate(body, { onSuccess: onClose });
  };

  const isSell = item.type === 'sell_car';

  return (
    <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4" onClick={onClose}>
      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>

        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs text-slate-400">{item.contactId}</p>
            <h3 className="text-lg font-bold text-[#0B1E3D]">{item.fullName}</h3>
            <p className="text-xs text-slate-500">
              {isSell ? 'Callback request' : 'Contact message'} · {fmtDate(item.createdAt)}
            </p>
          </div>
          <button type="button" onClick={onClose} className="rounded-full p-1 text-slate-400 hover:bg-slate-100">
            <X size={18} />
          </button>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-2 text-sm sm:grid-cols-2">
          <a href={`mailto:${item.email}`} className="flex items-center gap-2 text-[#0B1E3D] hover:underline">
            <Mail size={15} className="text-slate-400" /> {item.email}
          </a>
          <a href={`tel:${item.phone}`} className="flex items-center gap-2 text-[#0B1E3D] hover:underline">
            <Phone size={15} className="text-slate-400" /> {item.phone}
          </a>
        </div>

        {isSell ? (
          <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm">
            <p className="mb-2 flex items-center gap-2 font-semibold text-[#0B1E3D]">
              <Car size={15} /> Vehicle
            </p>
            <p className="text-slate-700">{vehicleText(item.vehicle)}</p>
            {item.vehicle?.mileage != null && (
              <p className="mt-1 text-slate-500">Mileage: {Number(item.vehicle.mileage).toLocaleString()}</p>
            )}
          </div>
        ) : (
          <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm">
            <p className="mb-2 flex items-center gap-2 font-semibold text-[#0B1E3D]">
              <MessageSquare size={15} /> {pretty(item.subject)}
            </p>
            <p className="whitespace-pre-wrap wrap-break-word text-slate-700">{item.message}</p>
          </div>
        )}

        <div className="mt-5">
          <label className="mb-1 block text-sm font-medium text-[#0B1E3D]">Status</label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="w-full rounded-lg border border-slate-300 p-2.5 text-sm outline-none focus:ring-2 focus:ring-[#D97706]">
            {STATUS_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </div>

        <div className="mt-4">
          <label className="mb-1 block text-sm font-medium text-[#0B1E3D]">Internal note</label>
          <textarea
            rows={3}
            maxLength={2000}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Only visible to admins (e.g. called on Monday, will list next week)"
            className="w-full resize-none rounded-lg border border-slate-300 p-2.5 text-sm outline-none focus:ring-2 focus:ring-[#D97706]"
          />
          <p className="text-right text-[10px] text-slate-400">{note.length}/2000</p>
        </div>

        <p className="mt-1 text-xs text-slate-400">
          This does not send anything to the customer. Reply from your own email or phone.
        </p>

        <div className="mt-5 flex justify-end gap-3">
          <button type="button" onClick={onClose}
            className="rounded-lg border border-slate-200 px-5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">
            Close
          </button>
          <button type="button" onClick={handleSave} disabled={!changed || isPending}
            className="rounded-lg bg-[#D97706] px-5 py-2 text-sm font-semibold text-white hover:bg-[#b86405] disabled:cursor-not-allowed disabled:opacity-50">
            {isPending ? 'Saving...' : 'Save'}
          </button>
        </div>
      </div>
    </div>
  );
}

function InquiryManagement({ setCurrentPage }) {

  const [page, setPage] = useState(1);
  const [type, setType] = useState('');
  const [status, setStatus] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);

  // search debounce
  useEffect(() => {
    const t = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 400);
    return () => clearTimeout(t);
  }, [searchInput]);

  const { data, isLoading, isError, isFetching } = useGetAllContacts({ page, limit: 10, type, status, search });

  const contacts = data?.contacts || [];
  const stats = data?.stats || {};
  const totalPages = data?.pagination?.totalPages || 0;
  const total = data?.pagination?.total || 0;

  // delete/filter ke baad page khaali na rahe
  useEffect(() => {
    if (totalPages > 0 && page > totalPages) setPage(totalPages);
  }, [totalPages, page]);

  if (isLoading) {
    return (
      <PageLoader
        title="Loading inquiries..."
        subtitle="Fetching incoming contact and vehicle inquiries"
      />
    )
  }
  return (
    <div className="pb-6">

      {/* Header */}
      <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between pb-6">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-[#0B1E3D]">Inquiries</h1>

          <div className="mt-2 flex items-center text-[11px] md:text-[13px]">
            <span
              onClick={() => setCurrentPage('dashboard')}
              className="cursor-pointer text-slate-500 hover:text-[#D97706] transition-colors">
              Dashboard
            </span>
            <span className="mx-2 text-slate-300">/</span>
            <span className="font-medium text-[#D97706]">Inquiries</span>
          </div>
        </div>
      </div>

      {/* stats */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Total" value={stats.total ?? 0} />
        <StatCard label="New" value={stats.new ?? 0} tone="text-blue-600" />
        <StatCard label="Contacted" value={stats.contacted ?? 0} tone="text-amber-600" />
        <StatCard label="Closed" value={stats.closed ?? 0} tone="text-green-600" />
      </div>

      {/* Search / Filter */}
      <div className="my-6 bg-white border border-slate-200 rounded-xl p-4">
        <div className="flex flex-wrap xl:flex-nowrap items-center gap-3">

          <div className="flex-1 sm:w-75">
            <SearchBar
              placeholder="Search name, email, phone, ID..."
              value={searchInput}
              onChange={(value) => setSearchInput(value)}
            />
          </div>

          <div className="w-full sm:w-45">
            <FilterDropdown
              label="All Status"
              options={[{ label: 'All Status', value: '' }, ...STATUS_OPTIONS]}
              value={status}
              onChange={(value) => {
                setStatus(value);
                setPage(1);
              }}
            />
          </div>

          <button
            type="button"
            onClick={() => {
              setSearchInput('');
              setSearch('');
              setStatus('');
              setType('');
              setPage(1);
            }}
            className="flex items-center gap-1.5 h-9 px-1.5 text-xs font-semibold text-amber-600 underline underline-offset-4 decoration-amber-300 hover:text-amber-700 hover:decoration-amber-600 transition-all">
            Clear Filters
          </button>
        </div>
      </div>

      {/* tabs */}
      <div className="flex gap-8 border-b border-slate-200 mb-6 overflow-x-auto no-scrollbar">
        {TYPE_TABS.map((t) => (
          <button
            key={t.value}
            type="button"
            onClick={() => {
              setType(t.value);
              setPage(1);
            }}
            className={`pb-3 text-[14px] font-medium whitespace-nowrap border-b-2 transition-colors flex items-center gap-2 ${type === t.value
              ? 'border-[#D97706] text-[#D97706]'
              : 'border-transparent text-slate-500 hover:text-slate-700'}`}
          >
            {t.label}

            {t.value === 'contact' && (
              <span className="rounded-full bg-orange-100 px-1.5 py-0.5 text-[10px] font-bold text-orange-700">
                {stats.contact ?? 0}
              </span>
            )}

            {t.value === 'sell_car' && (
              <span className="rounded-full bg-orange-100 px-1.5 py-0.5 text-[10px] font-bold text-orange-700">
                {stats.sell_car ?? 0}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* table */}
      <div className={`overflow-x-auto rounded-xl border border-slate-200 bg-white ${isFetching && !isLoading ? 'opacity-70' : ''}`}>
        <table className="w-full min-w-205 text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">ID</th>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Details</th>
              <th className="px-4 py-3">Contact</th>
              <th className="px-4 py-3">Received</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>

            {isError && !isLoading && (
              <tr><td colSpan={8} className="px-4 py-10 text-center text-red-500">Failed to load inquiries.</td></tr>
            )}

            {!isLoading && !isError && contacts.length === 0 && (
              <tr>
                <td colSpan={8} className="px-4 py-12 text-center text-slate-400">
                  <Inbox size={28} className="mx-auto mb-2" />
                  No inquiries found.
                </td>
              </tr>
            )}

            {contacts.map((c) => (
              <tr key={c._id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50">
                <td className="px-4 py-3 text-xs text-slate-500">{c.contactId}</td>
                <td className={`px-4 py-3 text-[#0B1E3D] ${c.status === 'new' ? 'font-bold' : 'font-medium'}`}>{c.fullName}</td>
                <td className="px-4 py-3 text-slate-600">{c.type === 'sell_car' ? 'Callback' : 'Message'}</td>
                <td className="max-w-55 truncate px-4 py-3 text-slate-600">
                  {c.type === 'sell_car' ? vehicleText(c.vehicle) : pretty(c.subject)}
                </td>
                <td className="px-4 py-3 text-xs text-slate-600">
                  <div>{c.email}</div>
                  <div className="text-slate-400">{c.phone}</div>
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-500">{fmtDate(c.createdAt)}</td>
                <td className="px-4 py-3"><StatusBadge status={c.status} /></td>
                <td className="px-4 py-3 text-right">
                  <button type="button" onClick={() => setSelected(c)}
                    className="text-sm font-semibold text-[#D97706] hover:underline">
                    View
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* pagination */}
      {totalPages > 1 && (
        <div className="mt-4 flex items-center justify-between text-sm text-slate-500">
          <span>Page {page} of {totalPages} · {total} total</span>
          <div className="flex gap-2">
            <button type="button" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}
              className="rounded-lg border border-slate-200 bg-white px-4 py-1.5 font-medium disabled:opacity-50">
              Previous
            </button>
            <button type="button" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}
              className="rounded-lg border border-slate-200 bg-white px-4 py-1.5 font-medium disabled:opacity-50">
              Next
            </button>
          </div>
        </div>
      )}

      {/* modal */}
      {selected && (
        <InquiryModal key={selected._id} item={selected} onClose={() => setSelected(null)} />
      )}
    </div>
  );
}

export default InquiryManagement;