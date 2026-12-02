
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

  const handlePageChange = (newPage) => {
    setPage(newPage);
    window.scrollTo(0, 0);
};

  if (totalPages <= 1) return null;

  const paginationRange = getPaginationRange(page, totalPages);

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 280, damping: 24 }}
      className="flex w-full min-w-0 items-center justify-between gap-2 border-t border-slate-200 bg-white px-3 py-2.5 sm:px-5 sm:py-3"
    >
      {/* Desktop Page Info */}
      <p className="hidden shrink-0 text-[11px] text-slate-500 sm:block">
        Page <span className="font-semibold text-slate-700">{page}</span> of{" "}
        <span className="font-semibold text-slate-700">{totalPages}</span>
      </p>

      {/* Mobile */}
      <div className="flex w-full items-center justify-between gap-2 sm:hidden">
        <motion.button
          type="button"
          whileTap={page !== 1 ? { scale: 0.95 } : undefined}
          onClick={() => handlePageChange(Math.max(1, page - 1))}
          disabled={page === 1}
          className="cursor-pointer rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-600 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Previous
        </motion.button>

        <span className="text-[11px] text-slate-500">
          Page <span className="font-semibold text-slate-700">{page}</span> /{" "}
          <span className="font-semibold text-slate-700">{totalPages}</span>
        </span>

        <motion.button
          type="button"
          whileTap={page !== totalPages ? { scale: 0.95 } : undefined}
          onClick={() => handlePageChange(Math.min(totalPages, page + 1))}
          disabled={page === totalPages}
          className="cursor-pointer rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-600 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Next
        </motion.button>
      </div>

      {/* Desktop Pagination */}
      <div className="ml-auto hidden items-center gap-1 sm:flex">
        
        {/* Previous */}
        <motion.button
          type="button"
          whileHover={page !== 1 ? { y: -1 } : undefined}
          whileTap={page !== 1 ? { scale: 0.95 } : undefined}
          onClick={() => handlePageChange(Math.max(1, page - 1))}
          disabled={page === 1}
          className="cursor-pointer rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Previous
        </motion.button>

        {/* Page Numbers */}
        {paginationRange.map((num, idx) =>
          num === "..." ? (
            <span
              key={`dot-${idx}`}
              className="select-none px-1 py-1 text-[11px] font-medium text-slate-400"
            >
              ...
            </span>
          ) : (
            <motion.button
              type="button"
              key={num}
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.94 }}
              transition={{ type: "spring", stiffness: 420, damping: 22 }}
              onClick={() => handlePageChange(num)}
              className={`relative h-7 min-w-7 cursor-pointer rounded-md border px-1.5 text-[11px] font-semibold transition-colors ${
                page === num
                  ? "border-slate-500 bg-[#0B1E3D] text-white shadow-sm"
                  : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-800"
              }`}
            >
              {num}
            </motion.button>
          )
        )}

        {/* Next */}
        <motion.button
          type="button"
          whileHover={page !== totalPages ? { y: -1 } : undefined}
          whileTap={page !== totalPages ? { scale: 0.95 } : undefined}
          onClick={() => handlePageChange(Math.min(totalPages, page + 1))}
          disabled={page === totalPages}
          className="cursor-pointer rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Next
        </motion.button>
      </div>
    </motion.div>
  );
};

export default Pagination;