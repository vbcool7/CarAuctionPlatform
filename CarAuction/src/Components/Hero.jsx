import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import HeroImg from '../assets/Images/HeroImg.jpg';
import HeroImgMobile from '../assets/Images/HeroImgMobile.png';

import useAuthStore from '../store/useAuthStore';

const contentContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.22,
      delayChildren: 0.3,
    },
  },
};

const textItem = {
  hidden: { opacity: 0, y: 36 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.9,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

const buttonItem = {
  hidden: { opacity: 0, y: 26 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.75,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

function Hero() {
  const navigate = useNavigate();
  const { user, token } = useAuthStore();

  const heroRef = useRef(null);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth <= 640 : false
  );

  useEffect(() => {
    const mediaQuery = window.matchMedia('(max-width: 640px)');
    const handleChange = (event) => setIsMobile(event.matches);

    setIsMobile(mediaQuery.matches);
    mediaQuery.addEventListener('change', handleChange);

    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  const rawY = useTransform(scrollYProgress, [0, 1], ['0%', '22%']);
  const rawScale = useTransform(scrollYProgress, [0, 1], [1.04, 1.12]);

  const imageY = isMobile ? '0%' : rawY;
  const imageScale = isMobile ? 1 : rawScale;

  return (
    <section
      ref={heroRef}
      className="relative w-full h-150 overflow-hidden bg-[#0F172A]"
    >
      {/* Parallax Wrapper (Desktop only) + Entrance Animation */}
      <motion.div
        style={{ y: imageY, scale: imageScale }}
        className={`absolute inset-0 w-full h-full ${isMobile ? '' : 'will-change-transform'}`}
      >
        <motion.picture
          initial={{ scale: 1.12, opacity: 0.45 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1.5, ease: [0.22, 1, 0.36, 1] }}
          className="w-full h-full block"
        >
          <source media="(max-width: 640px)" srcSet={HeroImgMobile} />
          <img
            src={HeroImg}
            alt="Hero Image"
            className="w-full h-full object-cover"
          />
        </motion.picture>
      </motion.div>

      {/* Gradient Overlay */}
      <div className="absolute inset-0 bg-linear-to-r from-[#0F172A]/90 via-[#0F172A]/60 to-transparent pointer-events-none" />

      {/* Content Container */}
      <motion.div
        variants={contentContainer}
        initial="hidden"
        animate="visible"
        className="relative max-w-6xl mx-auto px-6 h-full flex flex-col justify-center gap-8"
      >
        {/* Heading & Description */}
        <div className="max-w-2xl text-white space-y-4 md:space-y-6">
          <motion.h1
            variants={textItem}
            className="text-4xl md:text-7xl font-extrabold tracking-tight leading-[1.1]"
          >
            Bid. Win. Drive. <br />
            Your <span className="text-[#D97706]">Dream Car.</span>
          </motion.h1>

          <motion.p
            variants={textItem}
            className="text-md md:text-xl text-gray-300 max-w-lg leading-relaxed font-light"
          >
            Join thousands of buyers in the Middle East's most trusted online car auction platform. Experience transparency, ease, and luxury.
          </motion.p>
        </div>

        {/* Buttons */}
        <motion.div variants={buttonItem} className="flex flex-wrap gap-4">
          <motion.button
            type="button"
            whileHover={{ scale: 1.03, y: -2 }}
            whileTap={{ scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 400, damping: 25 }}
            onClick={() => navigate('/vehicle-list')}
            className="group relative bg-[#D97706] text-white px-6 md:px-10 py-3 md:py-4 rounded-full font-semibold hover:shadow-[0_0_20px_rgba(217,119,6,0.5)] cursor-pointer"
          >
            Browse Auctions
          </motion.button>

          {(!token || user?.role === 'seller') && (
            <motion.button
              type="button"
              whileHover={{ scale: 1.03, y: -2 }}
              whileTap={{ scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 400, damping: 25 }}
              onClick={() => {
                if (!token) {
                  navigate('/seller-registration');
                  return;
                }

                navigate('/seller-dashboard');
              }}
              className="border border-white/30 bg-white/10 backdrop-blur-md text-white px-6 md:px-10 py-3 md:py-4 rounded-full font-semibold hover:bg-white hover:text-[#0F172A] transition-colors duration-300 cursor-pointer"
            >
              Sell Your Car
            </motion.button>
          )}
        </motion.div>
      </motion.div>
    </section>
  );
}

export default Hero;