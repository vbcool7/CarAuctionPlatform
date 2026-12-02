import { motion } from "framer-motion";
import { FileText, Download, ExternalLink, FolderOpen } from "lucide-react";

function DocumentsTab({ vehicle }) {
    const documents = (vehicle?.documents || []).filter((doc) => doc?.url);

    if (documents.length === 0) {
        return (
            <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ type: "spring", stiffness: 300, damping: 24 }}
                className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200/85 bg-slate-50/55 px-4 py-10 text-center sm:py-12"
            >
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full border border-slate-200/75 bg-white shadow-2xs">
                    <FolderOpen size={20} className="text-[#D97706]" />
                </div>

                <h3 className="text-xs font-bold text-[#0B1E3D] sm:text-sm">
                    No Documents Available
                </h3>

                <p className="mt-1 max-w-sm text-xs text-slate-500 sm:text-sm">
                    Documents uploaded for this vehicle will appear here.
                </p>
            </motion.div>
        );
    }

    return (
        <div className="min-w-0 space-y-3.5 sm:space-y-4">
            {/* Compact Header */}
            <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
                <div className="flex min-w-0 items-center gap-2">
                    <span className="h-3.5 w-1 shrink-0 rounded-full bg-[#D97706]" />
                    <h3 className="truncate text-xs font-bold tracking-wider text-[#0B1E3D] uppercase sm:text-sm">
                        Attached Files
                    </h3>
                </div>

                <motion.span
                    key={documents.length}
                    initial={{ scale: 0.92, opacity: 0.75 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: "spring", stiffness: 400, damping: 22 }}
                    className="shrink-0 rounded-full bg-amber-50 px-2.5 py-0.5 text-[10px] font-bold text-[#B45309] ring-1 ring-amber-200/70"
                >
                    {documents.length} {documents.length === 1 ? "Document" : "Documents"}
                </motion.span>
            </div>

            {/* Horizontal File Rows */}
            <div className="min-w-0 space-y-2 sm:space-y-2.5">
                {documents.map((doc, index) => {
                    const docTypeLabel =
                        doc.resourceType === "raw"
                            ? "Document"
                            : doc.resourceType
                                ? `${doc.resourceType.charAt(0).toUpperCase()}${doc.resourceType.slice(1)}`
                                : "File";

                    return (
                        <motion.div
                            key={doc.publicId || doc.url || index}
                            initial={{ opacity: 0, y: 8 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, amount: "some" }}
                            transition={{
                                type: "spring",
                                stiffness: 330,
                                damping: 26,
                                delay: Math.min(index * 0.04, 0.24),
                            }}
                            whileHover={{ x: 2 }}
                            className="group flex min-w-0 flex-col justify-between gap-3 rounded-xl border border-slate-200/75 bg-slate-50/60 p-3 transition-colors duration-200 hover:border-slate-300/80 hover:bg-white sm:flex-row sm:items-center sm:px-4 sm:py-2.5"
                        >
                            {/* File Info */}
                            <div className="flex min-w-0 items-center gap-3">
                                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200/70 bg-white text-[#D97706] shadow-2xs transition-transform duration-200 group-hover:scale-105">
                                    <FileText size={15} />
                                </div>

                                <div className="min-w-0 flex-1">
                                    <p
                                        className="truncate text-xs font-bold text-[#0B1E3D] sm:text-sm"
                                        title={doc.name || `Document ${index + 1}`}
                                    >
                                        {doc.name || `Document ${index + 1}`}
                                    </p>
                                    <span className="inline-block text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                                        {docTypeLabel}
                                    </span>
                                </div>
                            </div>

                            {/* Actions */}
                            <div className="flex shrink-0 items-center gap-2 border-t border-slate-200/60 pt-2.5 sm:border-t-0 sm:pt-0">
                                <motion.a
                                    whileHover={{ y: -1 }}
                                    whileTap={{ scale: 0.96 }}
                                    transition={{ type: "spring", stiffness: 420, damping: 22 }}
                                    href={doc.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-[#0B1E3D] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#132c56] sm:flex-initial"
                                >
                                    <ExternalLink size={13} className="shrink-0 text-amber-400" />
                                    <span>View</span>
                                </motion.a>

                                <motion.a
                                    whileHover={{ y: -1 }}
                                    whileTap={{ scale: 0.96 }}
                                    transition={{ type: "spring", stiffness: 420, damping: 22 }}
                                    href={doc.url}
                                    download={doc.name || `document-${index + 1}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg border border-slate-200/85 bg-white px-3 py-1.5 text-xs font-semibold text-[#0B1E3D] transition-colors hover:bg-slate-100/70 sm:flex-initial"
                                >
                                    <Download size={13} className="shrink-0" />
                                    <span>Download</span>
                                </motion.a>
                            </div>
                        </motion.div>
                    );
                })}
            </div>
        </div>
    );
}

export default DocumentsTab;