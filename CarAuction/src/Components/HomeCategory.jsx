
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { IoIosArrowForward } from "react-icons/io";
import { CATEGORIES } from './Data';
import "swiper/css";
import "swiper/css/autoplay";
import "swiper/css/pagination";
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay } from "swiper/modules";

import { motion } from "framer-motion";

function HomeCategory() {

    const navigate = useNavigate();

    const handleCategoryClick = (categoryName) => {
        navigate(`/vehicle-list?category=${encodeURIComponent(categoryName)}`);
    };

    return (
        <section className="w-full overflow-hidden bg-white ">
            <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-5 sm:py-12 md:py-16 lg:px-6">
                
                {/* heading */}
                <motion.div
                    initial={{ opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: "some" }}
                    transition={{ type: "spring", stiffness: 280, damping: 24 }}
                    className="mb-8 flex flex-col items-center text-center md:mb-12"
                >
                    <div className="mb-3 h-1 w-16 rounded-full bg-[#F59E0B] sm:w-20 md:h-1.5" />
                    <h2 className="text-xl font-bold text-slate-800 sm:text-2xl md:text-4xl">
                        Shop By Category
                    </h2>
                </motion.div>

                {/* Slider Container */}
                <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: "some" }}
                    transition={{ type: "spring", stiffness: 280, damping: 24, delay: 0.05 }}
                    className="category-slider w-full min-w-0"
                >
                    <Swiper
                        modules={[Autoplay]}
                        pagination={{
                            clickable: true,
                            dynamicBullets: true,
                        }}
                        slidesPerView={2}
                        spaceBetween={12}
                        loop={CATEGORIES.length > 1}
                        autoplay={{ delay: 3000, disableOnInteraction: false }}
                        breakpoints={{
                            480: {
                                slidesPerView: 2,
                                spaceBetween: 14,
                            },
                            640: {
                                slidesPerView: 3,
                                spaceBetween: 16,
                            },
                            768: {
                                slidesPerView: 4,
                                spaceBetween: 18,
                            },
                            1024: {
                                slidesPerView: 5,
                                spaceBetween: 20,
                            },
                            1280: {
                                slidesPerView: 6,
                                spaceBetween: 20,
                            },
                        }}
                        className="pb-12 sm:pb-14"
                    >
                        {CATEGORIES.map((category, index) => (
                            <SwiperSlide key={category.value || category.label || index} className="h-auto">
                                <motion.div
                                    role="button"
                                    tabIndex={0}
                                    whileHover={{ y: -3 }}
                                    whileTap={{ scale: 0.97 }}
                                    transition={{ type: "spring", stiffness: 380, damping: 22 }}
                                    onClick={() => handleCategoryClick(category.value)}
                                    onKeyDown={(e) => {
                                        if (e.key === "Enter" || e.key === " ") {
                                            e.preventDefault();
                                            handleCategoryClick(category.value);
                                        }
                                    }}
                                    className="group flex h-full w-full min-w-0 cursor-pointer flex-col items-center rounded-2xl border border-slate-200/80 bg-slate-50/60 p-2.5 transition-shadow hover:border-amber-200 hover:bg-white hover:shadow-xl sm:p-3"
                                >
                                    <div className="mb-2.5 h-24 w-full shrink-0 overflow-hidden rounded-xl bg-slate-100 sm:mb-3 sm:h-28 md:h-32">
                                        <img
                                            src={category.image}
                                            alt={category.label}
                                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                                        />
                                    </div>
                                    <p className="w-full truncate text-center text-xs font-semibold text-slate-700 transition-colors group-hover:text-[#D97706] sm:text-sm">
                                        {category.label}
                                    </p>
                                </motion.div>
                            </SwiperSlide>
                        ))}
                    </Swiper>
                </motion.div>

                {/* View All link */}
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: "some" }}
                    transition={{ type: "spring", stiffness: 300, damping: 24, delay: 0.08 }}
                    className="mt-3 flex items-center justify-center text-center sm:mt-4 md:mt-6"
                >
                    <motion.button
                        type="button"
                        whileHover={{ x: 2 }}
                        whileTap={{ scale: 0.97 }}
                        transition={{ type: "spring", stiffness: 400, damping: 22 }}
                        onClick={() => navigate("/vehicle-list")}
                        className="group flex cursor-pointer items-center gap-0.5 text-xs font-semibold text-[#D97706] transition-all duration-300 hover:underline sm:text-sm"
                    >
                        <span>View All Categories</span>
                        <IoIosArrowForward className="text-base transition-transform duration-300 group-hover:translate-x-1 sm:text-lg md:text-xl" />
                    </motion.button>
                </motion.div>
            </div>
        </section>
    )
}

export default HomeCategory;