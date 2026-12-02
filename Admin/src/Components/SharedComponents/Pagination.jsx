
import { motion } from "framer-motion";

const getPaginationRange = (currentPage, totalPages) => {
  const delta = 1;
  const range = [];

  for (
    let i = Math.max(2, currentPage - delta);
    i <= Math.min(totalPages - 1, currentPage + delta);
    i++
  ) {
    range.push(i);
  }

  if (currentPage - delta > 2) range.unshift("...");
  if (currentPage + delta < totalPages - 1) range.push("...");

  range.unshift(1);

  if (totalPages > 1) range.push(totalPages);

  return range;
};

const Pagination = ({ page, totalPages, setPage }) => {
  if (totalPages <= 1) return null;

  const paginationRange = getPaginationRange(page, totalPages);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 280, damping: 24 }}
      className="flex w-full min-w-0 items-center justify-between gap-2 border-t border-slate-200 bg-white px-3.5 py-3 sm:px-6 sm:py-4"
    >
      {/* Desktop Page Info */}
      <p className="hidden shrink-0 text-xs text-slate-500 sm:block">
        Page <span className="font-semibold text-[#0B1E3D]">{page}</span> of{" "}
        <span className="font-semibold text-[#0B1E3D]">{totalPages}</span>
      </p>

      {/* Mobile */}
      <div className="flex w-full items-center justify-between gap-2 sm:hidden">
        <motion.button
          type="button"
          whileTap={page !== 1 ? { scale: 0.94 } : undefined}
          onClick={() => setPage((p) => Math.max(1, p - 1))}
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
          whileTap={page !== totalPages ? { scale: 0.94 } : undefined}
          onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          disabled={page === totalPages}
          className="cursor-pointer rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Next
        </motion.button>
      </div>

      {/* Desktop Pagination */}
      <div className="ml-auto hidden items-center gap-1.5 sm:flex">
        {/* Previous */}
        <motion.button
          type="button"
          whileHover={page !== 1 ? { y: -1.5 } : undefined}
          whileTap={page !== 1 ? { scale: 0.94 } : undefined}
          onClick={() => setPage((p) => Math.max(1, p - 1))}
          disabled={page === 1}
          className="cursor-pointer rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-600 transition-colors hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Previous
        </motion.button>

        {/* Page Numbers */}
        {paginationRange.map((num, idx) =>
          num === "..." ? (
            <span
              key={`dot-${idx}`}
              className="select-none px-1.5 py-1.5 text-xs font-medium text-slate-400"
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
              className={`relative h-8 min-w-8 cursor-pointer rounded-lg border px-2 text-xs font-semibold transition-colors ${
                page === num
                  ? "border-[#0B1E3D] bg-[#0B1E3D] text-white shadow-2xs"
                  : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50 hover:text-[#0B1E3D]"
              }`}
            >
              {num}
            </motion.button>
          )
        )}

        {/* Next */}
        <motion.button
          type="button"
          whileHover={page !== totalPages ? { y: -1.5 } : undefined}
          whileTap={page !== totalPages ? { scale: 0.94 } : undefined}
          onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          disabled={page === totalPages}
          className="cursor-pointer rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-600 transition-colors hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Next
        </motion.button>
      </div>
    </motion.div>
  );
};

export default Pagination;