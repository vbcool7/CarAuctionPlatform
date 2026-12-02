
import React, { useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  CarFront,
  CheckCircle2,
  Clock,
  Hash,
  Loader2,
  Receipt,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { formatLabel, formatPrice } from '../utils/formatters';
import { useOrderDetail } from '../hook/usePayment';
import useAuthStore from '../store/useAuthStore';

function PaymentResult() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const token = useAuthStore((state) => state.token);
  const user = useAuthStore((state) => state.user);

  const urlStatus = params.get('status');
  const orderId = params.get('order');
  const isSuccessReturn = urlStatus === 'success';

  useEffect(() => {
    if (!token) navigate('/login', { replace: true });
  }, [token, navigate]);

  const { data, isLoading, isError, dataUpdateCount } = useOrderDetail(orderId, {
    poll: isSuccessReturn,
  });
  const order = data?.order;

  const dashboardPath =
    user?.role === 'seller'
      ? '/seller-dashboard?page=my-purchases'
      : '/buyer-dashboard?page=payments';

  const vehicleName = order?.vehicleId
    ? `${order.vehicleId.year ?? ''} ${formatLabel(order.vehicleId.make)} ${formatLabel(order.vehicleId.model)}`.trim()
    : order?.listingId;

  let state;
  if (!orderId || isError) state = 'error';
  else if (isLoading) state = 'loading';
  else if (order?.status === 'paid') state = 'paid';
  else if (order?.status === 'expired' || order?.status === 'canceled') state = 'closed';
  else if (!isSuccessReturn) state = 'cancelled';
  else if (dataUpdateCount >= 15) state = 'slow';
  else state = 'confirming';

  const views = {
    confirming: {
      icon: Loader2,
      spin: true,
      badge: 'Verifying Transaction',
      badgeBg: 'bg-amber-50 text-[#D97706]',
      iconBg: 'bg-amber-50 text-[#D97706]',
      accentBar: 'from-[#0B1E3D] via-[#D97706] to-[#F59E0B]',
      statusPill: 'bg-amber-100/80 text-[#B45309]',
      title: 'Confirming your payment...',
      text: 'Please do not close this page. This usually takes just a few seconds.',
    },
    paid: {
      icon: CheckCircle2,
      spin: false,
      badge: 'Payment Confirmed',
      badgeBg: 'bg-emerald-50 text-emerald-700',
      iconBg: 'bg-emerald-50 text-emerald-600',
      accentBar: 'from-emerald-500 via-emerald-400 to-[#0B1E3D]',
      statusPill: 'bg-emerald-100/80 text-emerald-700',
      title: 'Payment successful',
      text: `We received your payment for ${vehicleName}. The seller and our team have been notified.`,
    },
    slow: {
      icon: Clock,
      spin: false,
      badge: 'Processing Delay',
      badgeBg: 'bg-amber-50 text-[#D97706]',
      iconBg: 'bg-amber-50 text-[#D97706]',
      accentBar: 'from-[#D97706] via-[#F59E0B] to-[#0B1E3D]',
      statusPill: 'bg-amber-100/80 text-[#B45309]',
      title: 'Payment is being processed',
      text: 'Your payment is taking longer than usual to confirm. If money was deducted, the order will update shortly. Check your Payments page in a few minutes.',
    },
    cancelled: {
      icon: XCircle,
      spin: false,
      badge: 'Checkout Cancelled',
      badgeBg: 'bg-rose-50 text-rose-600',
      iconBg: 'bg-rose-50 text-rose-600',
      accentBar: 'from-rose-500 via-rose-400 to-[#0B1E3D]',
      statusPill: 'bg-rose-100/80 text-rose-700',
      title: 'Payment cancelled',
      text: 'No money was charged. Your vehicle is still reserved until the payment deadline. You can pay again from your Payments page.',
    },
    closed: {
      icon: XCircle,
      spin: false,
      badge: 'Order Closed',
      badgeBg: 'bg-rose-50 text-rose-600',
      iconBg: 'bg-rose-50 text-rose-600',
      accentBar: 'from-rose-500 via-slate-400 to-[#0B1E3D]',
      statusPill: 'bg-rose-100/80 text-rose-700',
      title: `Order ${order?.status}`,
      text: 'This order is no longer open for payment.',
    },
    error: {
      icon: XCircle,
      spin: false,
      badge: 'Lookup Failed',
      badgeBg: 'bg-rose-50 text-rose-600',
      iconBg: 'bg-rose-50 text-rose-600',
      accentBar: 'from-rose-500 via-slate-400 to-[#0B1E3D]',
      statusPill: 'bg-rose-100/80 text-rose-700',
      title: 'Order not found',
      text: 'We could not load this order. Check your Payments page.',
    },
  };

  if (state === 'loading') {
    return (
      <div className="min-h-[65vh] w-full flex items-center justify-center">
        <div className="h-9 w-9 rounded-full border-3 border-slate-200 border-t-[#D97706] animate-spin" />
      </div>
    );
  }

  const v = views[state];
  const StatusIcon = v.icon;

  return (
    <section className="w-full min-h-[70vh] flex items-center justify-center px-4 py-12 sm:py-16">
      <AnimatePresence mode="wait">
        <motion.div
          key={state}
          initial={{ opacity: 0, y: 16, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -10, scale: 0.98 }}
          transition={{ type: 'spring', stiffness: 290, damping: 25 }}
          className="relative max-w-lg w-full bg-white rounded-3xl shadow-[0_24px_60px_-15px_rgba(11,30,61,0.16)] overflow-hidden"
        >
          {/* Top Status Gradient Strip */}
          <div className={`h-1.5 w-full bg-linear-to-r ${v.accentBar}`} />

          <div className="p-6 sm:p-9 text-center">
            {/* Eyebrow Pill */}
            <div className="flex justify-center mb-5">
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider ${v.badgeBg}`}
              >
                <ShieldCheck size={13} strokeWidth={2.3} />
                <span>{v.badge}</span>
              </span>
            </div>

            {/* Animated Status Icon Badge */}
            <motion.div
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 320, damping: 20, delay: 0.05 }}
              className={`mx-auto w-16 h-16 sm:w-18 sm:h-18 rounded-2xl ${v.iconBg} flex items-center justify-center shadow-2xs`}
            >
              <StatusIcon
                size={34}
                strokeWidth={2.2}
                className={v.spin ? 'animate-spin' : ''}
              />
            </motion.div>

            {/* Heading & Message */}
            <h1 className="mt-5 text-xl sm:text-2xl font-black text-[#0B1E3D] tracking-tight">
              {v.title}
            </h1>

            {v.text && (
              <p className="mt-2.5 text-xs sm:text-sm text-slate-500 leading-relaxed max-w-md mx-auto">
                {v.text}
              </p>
            )}

            {/* Borderless Order Receipt Summary */}
            {order && state !== 'error' && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.1 }}
                className="mt-6 rounded-2xl bg-slate-50/95 p-4 sm:p-5 text-left space-y-3"
              >
                <div className="flex items-center justify-between gap-2 pb-2">
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[2px] text-[#D97706]">
                    <Receipt size={13} strokeWidth={2.3} />
                    <span>Transaction Summary</span>
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold ${v.statusPill}`}
                  >
                    {formatLabel(order.status)}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3 text-xs sm:text-sm">
                  <span className="inline-flex items-center gap-1.5 font-medium text-slate-500 shrink-0">
                    <Hash size={13} className="text-slate-400" />
                    <span>Order ID</span>
                  </span>
                  <span className="font-bold text-[#0B1E3D] truncate">
                    {order.orderId}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3 text-xs sm:text-sm">
                  <span className="inline-flex items-center gap-1.5 font-medium text-slate-500 shrink-0">
                    <CarFront size={13} className="text-slate-400" />
                    <span>Vehicle</span>
                  </span>
                  <span className="font-bold text-[#0B1E3D] text-right truncate">
                    {vehicleName}
                  </span>
                </div>

                <div className="mt-1 pt-2.5 flex items-center justify-between gap-3 rounded-xl bg-white px-3.5 py-2.5 shadow-2xs">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Total Amount
                  </span>
                  <span className="text-base sm:text-lg font-black text-[#D97706]">
                    {formatPrice(order.amount)}
                  </span>
                </div>
              </motion.div>
            )}

            {/* Primary CTA */}
            <motion.div
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              className="mt-6"
            >
              <Link
                to={dashboardPath}
                className="group inline-flex items-center justify-center gap-2 w-full bg-linear-to-r from-[#0B1E3D] to-[#16325B] hover:from-[#D97706] hover:to-[#B45309] text-white text-xs sm:text-sm font-bold py-3.5 px-5 rounded-xl shadow-lg shadow-[#0B1E3D]/15 transition-all duration-200"
              >
                <span>Go to Dashboard</span>
                <ArrowRight
                  size={16}
                  strokeWidth={2.3}
                  className="transition-transform duration-200 group-hover:translate-x-1"
                />
              </Link>
            </motion.div>
          </div>
        </motion.div>
      </AnimatePresence>
    </section>
  );
}

export default PaymentResult;