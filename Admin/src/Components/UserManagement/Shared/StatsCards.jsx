
import { motion } from "framer-motion";

const statsGridVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { delayChildren: 0.08, staggerChildren: 0.1 },
  },
};

const statCardVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 220, damping: 22 },
  },
};

const StatsCards = ({ stats }) => {
  return (
    <motion.div
      variants={statsGridVariants}
      initial="hidden"
      animate="visible"
      className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4"
    >
      {stats.map((stat, index) => {
        const Icon = stat.icon;

        return (
          <motion.div
            key={stat.title || index}
            variants={statCardVariants}
            whileHover={{
              y: -3,
              transition: { type: "spring", stiffness: 300, damping: 22 },
            }}
            className="group relative min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white p-4 transition-all duration-200 hover:border-amber-300 hover:shadow-lg hover:shadow-slate-200/50 sm:p-5"
          >
            {/* Top section */}
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-medium text-slate-500">
                {stat.title}
              </p>

              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${stat.theme} transition-transform duration-300 group-hover:scale-105`}
              >
                <Icon size={18} strokeWidth={2} />
              </div>
            </div>

            {/* Value */}
            <div className="mt-4 flex items-end gap-2">
              <h3 className="text-2xl font-bold tracking-tight text-[#0B1E3D] sm:text-3xl">
                {stat.value}
              </h3>
            </div>

            {/* Footer */}
            <div className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-3">
              <span
                className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                  stat.isPositive ? "bg-emerald-500" : "bg-red-500"
                }`}
              />

              <p
                className={`truncate text-xs font-medium ${
                  stat.subTextColor || "text-slate-500"
                }`}
              >
                {stat.subTitle}
              </p>
            </div>
          </motion.div>
        );
      })}
    </motion.div>
  );
};

export default StatsCards;