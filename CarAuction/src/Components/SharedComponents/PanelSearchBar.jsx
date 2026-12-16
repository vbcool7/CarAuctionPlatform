
import React, { useEffect, useRef, useState } from 'react';
import { Search, X, Loader2 } from 'lucide-react';
import { usePanelSearch } from '../../hook/useSearch';
import { makeLabel } from '../../utils/makeLabels';

const displayTitle = (r) => {
    if (!r.make) return r.title;
    const pretty = String(r.make).replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
    return r.title.replace(pretty, makeLabel(r.make));
};

function PanelSearchBar({ role, onSelect, placeholder }) {
    const wrapRef = useRef(null);
    const [value, setValue] = useState('');
    const [debounced, setDebounced] = useState('');
    const [open, setOpen] = useState(false);
    const [active, setActive] = useState(-1);

    const typed = value.trim().replace(/\s+/g, ' ');

    useEffect(() => {
        const t = setTimeout(() => setDebounced(typed), 300);
        return () => clearTimeout(t);
    }, [typed]);

    useEffect(() => { setActive(-1); }, [debounced]);

    useEffect(() => {
        const handler = (e) => {
            if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
        };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, []);

    const { data, isFetching, isError } = usePanelSearch(role, debounced);

    const groups = debounced.length >= 2 ? (data?.groups || []) : [];
    const flat = groups.flatMap((g) => g.results);
    const waiting = typed !== debounced || isFetching;
    const showPanel = open && typed.length >= 2;

    const choose = (r) => {
        onSelect?.(r);
        setOpen(false);
        setValue('');
        setDebounced('');
        setActive(-1);
    };

    const onKeyDown = (e) => {
        if (e.key === 'Escape') { setOpen(false); e.currentTarget.blur(); return; }
        if (!flat.length) return;
        if (e.key === 'ArrowDown') {
            e.preventDefault(); setOpen(true);
            setActive((i) => (i + 1) % flat.length);
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setActive((i) => (i <= 0 ? flat.length - 1 : i - 1));
        } else if (e.key === 'Enter' && !waiting) {
            e.preventDefault();
            choose(flat[active >= 0 ? active : 0]);
        }
    };

    let idx = -1;

    return (
        <div ref={wrapRef} className="relative max-w-52 flex-1 sm:max-w-md">
            <div className="group flex items-center gap-2.5 rounded-xl border border-slate-200/90 bg-white px-3 py-2 shadow-2xs transition-all duration-200 focus-within:border-[#D97706] focus-within:ring-3 focus-within:ring-[#D97706]/15">
                {waiting && typed.length >= 2 ? (
                    <Loader2 className="h-4 w-4 shrink-0 animate-spin text-[#D97706]" />
                ) : (
                    <Search className="h-4 w-4 shrink-0 text-slate-400 transition-colors group-focus-within:text-[#D97706]" />
                )}
                <input
                    type="text"
                    value={value}
                    maxLength={50}
                    onChange={(e) => { setValue(e.target.value); setOpen(true); }}
                    onFocus={() => setOpen(true)}
                    onKeyDown={onKeyDown}
                    placeholder={placeholder}
                    aria-label={placeholder}
                    className="min-w-0 flex-1 truncate bg-transparent text-xs font-medium text-[#0B1E3D] outline-none placeholder:font-normal placeholder:text-slate-400 sm:text-sm"
                />
                {value.length > 0 && (
                    <button
                        type="button"
                        onClick={() => { setValue(''); setDebounced(''); }}
                        aria-label="Clear search"
                        className="flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-amber-50 hover:text-[#D97706]"
                    >
                        <X className="h-3.5 w-3.5" />
                    </button>
                )}
            </div>

            {showPanel && (
                <div className="absolute top-full left-0 z-50 mt-2 max-h-[70vh] w-[min(90vw,28rem)] overflow-y-auto rounded-2xl border border-slate-200 bg-white py-2 shadow-xl">
                    {isError ? (
                        <p className="px-4 py-6 text-center text-xs text-red-500">Search failed. Please try again.</p>
                    ) : flat.length === 0 ? (
                        <p className="px-4 py-6 text-center text-xs text-slate-500">
                            {waiting ? 'Searching...' : `No results for "${typed}"`}
                        </p>
                    ) : (
                        <div className={waiting ? 'opacity-60 transition-opacity' : 'transition-opacity'}>
                            {groups.map((g) => (
                                <div key={g.key} className="pb-1">
                                    <p className="px-4 pt-2 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">{g.label}</p>
                                    {g.results.map((r) => {
                                        idx += 1;
                                        const myIdx = idx;
                                        return (
                                            <button
                                                key={`${g.key}-${r.id}`}
                                                type="button"
                                                onClick={() => choose(r)}
                                                onMouseEnter={() => setActive(myIdx)}
                                                className={`flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-2 text-left transition-colors ${myIdx === active ? 'bg-amber-50' : 'hover:bg-slate-50'}`}
                                            >
                                                <div className="min-w-0">
                                                    <p className="truncate text-[13px] font-semibold text-[#0B1E3D]">{displayTitle(r)}</p>
                                                    {r.subtitle && <p className="truncate text-[11px] text-slate-500">{r.subtitle}</p>}
                                                </div>
                                                {r.badge && (
                                                    <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">{r.badge}</span>
                                                )}
                                            </button>
                                        );
                                    })}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

export default PanelSearchBar;