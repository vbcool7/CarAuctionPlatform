
import React from 'react';
import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';

const linkCls = ({ isActive }) =>
  `block w-full truncate wrap-break-word transition-colors duration-200 ${
    isActive ? 'font-medium text-amber-400' : 'text-[#94A3B8] hover:text-[#F8FAFC]'
  }`;

// links = [{ to: '/path', label: 'Text' }]
function FooterColumn({ title, links = [] }) {
  return (
    <div className="min-w-0 space-y-5 text-[15px]">
      <h2 className="text-lg leading-tight font-bold tracking-tight text-white sm:text-xl">
        {title}
      </h2>

      <div className="flex min-w-0 flex-col gap-2.5 sm:gap-3">
        {links.map((l) => (
          <motion.div
            key={l.to}
            whileHover={{ x: 4 }}
            whileTap={{ scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 400, damping: 24 }}
            className="min-w-0"
          >
            <NavLink to={l.to} className={linkCls}>
              {l.label}
            </NavLink>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

export default FooterColumn;