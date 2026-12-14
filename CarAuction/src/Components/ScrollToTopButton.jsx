
import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUp } from 'lucide-react';

function ScrollToTopButton({ threshold = 300, className = '' }) {
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        const onScroll = () => {
            setVisible(window.scrollY > threshold);
        };

        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, [threshold]);

    const scrollToTop = () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth',
        });
    };

    return (
        <AnimatePresence>
            {visible && (
                <motion.button
                    key="scroll-to-top"
                    type="button"
                    aria-label="Scroll to top"
                    title="Scroll to top"
                    initial={{ opacity: 0, scale: 0.85, y: 12 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.85, y: 12 }}
                    transition={{ duration: 0.18, ease: 'easeOut' }}
                    whileHover={{ y: -3, scale: 1.05 }}
                    whileTap={{ scale: 0.94 }}
                    onClick={scrollToTop}
                    className={`fixed bottom-5 left-5 z-40 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-amber-400/35 bg-[#0B1E3D] text-white shadow-[0_12px_28px_-8px_rgba(11,30,61,0.45)] transition-colors hover:border-amber-400 hover:bg-[#132E5C] hover:text-amber-300 ${className}`}
                >
                    <ArrowUp size={18} strokeWidth={2.2} />
                </motion.button>
            )}
        </AnimatePresence>
    );
}

export default ScrollToTopButton;