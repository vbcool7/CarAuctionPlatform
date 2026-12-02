
import React from 'react';
import { Star, Quote } from "lucide-react";
import { motion } from 'framer-motion';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay } from "swiper/modules";
import { Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/autoplay";
import "swiper/css/pagination";

import { useGetHomeReviews } from '../hook/useReview';

const prettyVehicle = (s) => String(s || '')
    .replace(/[_-]+/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());

const headerVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: 'spring', stiffness: 280, damping: 24 },
  },
};

const sliderVariants = {
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: 'spring', stiffness: 280, damping: 24, delay: 0.08 },
  },
};

function HomeReviews() {

    const { data: reviews = [] } = useGetHomeReviews();

    // if not featured by admin then null
    if (reviews.length === 0) return null;

    const canLoop = reviews.length > 3;

    return (
        <section className="w-full overflow-hidden bg-[#0B1E3D] ">
      <div className="mx-auto w-full max-w-6xl min-w-0 px-4 py-10 sm:px-5 sm:py-12 md:py-16 lg:px-6">
        {/* Heading */}
        <motion.div
          variants={headerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 'some' }}
          className="mb-8 flex flex-col items-center text-center sm:mb-10 md:mb-14"
        >
          <motion.div
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ type: 'spring', stiffness: 320, damping: 24, delay: 0.06 }}
            className="mb-3.5 h-1 w-16 origin-center rounded-full bg-[#D97706] sm:mb-4 sm:w-20 md:h-1.5"
          />

          <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl md:text-4xl">
            What Our Customers Say
          </h2>

          <p className="mt-2 max-w-md text-xs text-slate-300/80 sm:text-sm">
            Trusted by buyers and sellers across live vehicle auctions.
          </p>
        </motion.div>

        {/* Testimonial Slider */}
        <motion.div
          variants={sliderVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 'some' }}
          className="w-full min-w-0"
        >
          <Swiper
            key={reviews.length}
            modules={[Pagination, Autoplay]}
            spaceBetween={16}
            autoplay={canLoop ? { delay: 4000, disableOnInteraction: false } : false}
            loop={canLoop}
            pagination={{ clickable: true }}
            breakpoints={{
              0: { slidesPerView: 1, spaceBetween: 16 },
              640: { slidesPerView: 1, spaceBetween: 20 },
              768: { slidesPerView: 2, spaceBetween: 20 },
              1024: { slidesPerView: 3, spaceBetween: 24 },
            }}
            className="testimonialSwiper pb-10 sm:pb-12"
          >
            {reviews.map((review) => (
              <SwiperSlide key={review._id} className="h-auto!">
                <motion.div
                  whileHover={{ y: -5 }}
                  whileTap={{ scale: 0.985 }}
                  transition={{ type: 'spring', stiffness: 360, damping: 22 }}
                  className="group relative mt-2 flex h-full w-full min-w-0 flex-col justify-between rounded-3xl border border-[#D97706]/25 bg-white/5 p-5 backdrop-blur-sm transition-colors duration-300 hover:border-[#D97706] hover:bg-white/8 hover:shadow-[0_12px_32px_rgba(217,119,6,0.18)] sm:p-6"
                >
                  {/* Decorative Quote Watermark */}
                  <Quote
                    size={36}
                    className="pointer-events-none absolute top-5 right-5 text-[#D97706]/20 transition-all duration-300 group-hover:scale-110 group-hover:rotate-3 group-hover:text-[#D97706]/40 sm:top-6 sm:right-6 sm:h-10 sm:w-10"
                  />

                  <div className="min-w-0">
                    {/* Rating */}
                    <div className="mb-4 flex items-center gap-1 sm:mb-5">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <motion.span
                          key={n}
                          initial={{ opacity: 0, scale: 0.5 }}
                          whileInView={{ opacity: 1, scale: 1 }}
                          viewport={{ once: true, amount: 'some' }}
                          transition={{
                            type: 'spring',
                            stiffness: 420,
                            damping: 20,
                            delay: n * 0.04,
                          }}
                          className="inline-flex"
                        >
                          <Star
                            size={17}
                            className={
                              n <= review.rating
                                ? 'fill-yellow-500 text-yellow-600'
                                : 'text-white/20'
                            }
                          />
                        </motion.span>
                      ))}
                    </div>

                    {/* Review Copy */}
                    <p className="mb-6 line-clamp-3 min-h-18 pr-6 text-sm leading-6 text-slate-200 sm:mb-8 sm:min-h-20 sm:text-base sm:leading-7">
                      {review.comment
                        ? `"${review.comment}"`
                        : 'Great experience on BidDrive.'}
                    </p>
                  </div>

                  {/* Reviewer Info */}
                  <div className="flex min-w-0 items-center gap-3.5 border-t border-white/10 pt-4 sm:gap-4 sm:pt-5">
                    <motion.div
                      whileHover={{ scale: 1.06 }}
                      transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                      className="h-12 w-12 shrink-0 overflow-hidden rounded-full border-2 border-[#D97706]/40 transition-colors group-hover:border-[#D97706] sm:h-14 sm:w-14"
                    >
                      {review.reviewer?.profileImage ? (
                        <img
                          src={review.reviewer.profileImage}
                          alt={review.reviewer?.name || 'Reviewer'}
                          className="h-full w-full object-cover"
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                            if (e.currentTarget.nextElementSibling) {
                              e.currentTarget.nextElementSibling.style.display = 'flex';
                            }
                          }}
                        />
                      ) : null}

                      <div
                        className={`h-full w-full items-center justify-center bg-[#D97706]/15 text-base font-bold text-[#D97706] sm:text-lg ${
                          review.reviewer?.profileImage ? 'hidden' : 'flex'
                        }`}
                      >
                        {review.reviewer?.name?.[0]?.toUpperCase() || 'U'}
                      </div>
                    </motion.div>

                    <div className="min-w-0 flex-1">
                      <h4 className="truncate text-sm font-semibold text-white transition-colors group-hover:text-amber-300 sm:text-base">
                        {review.reviewer?.name}
                      </h4>

                      <p className="truncate text-xs text-slate-400 sm:text-sm">
                        {review.reviewer?.role}
                        {review.vehicle ? ` · ${prettyVehicle(review.vehicle)}` : ''}
                      </p>
                    </div>
                  </div>
                </motion.div>
              </SwiperSlide>
            ))}
          </Swiper>
        </motion.div>
      </div>
    </section>
    )
}

export default HomeReviews;