const Payment = require('../models/Payment');
const Booking = require('../models/Booking');
const { COMMISSION_RATE } = require('../config/constants');
const { notifyPaymentStatus } = require('../utils/notifications');
const asyncHandler = require('../utils/asyncHandler');

exports.initiatePayment = asyncHandler(async (req, res) => {
  const { bookingId, method } = req.body;
  const booking = await Booking.findById(bookingId);
  if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });
  if (booking.customer.toString() !== req.user._id.toString()) {
    return res.status(403).json({ success: false, message: 'Not authorized' });
  }

  const existingPayment = await Payment.findOne({ booking: bookingId, status: 'completed' });
  if (existingPayment) {
    return res.status(400).json({ success: false, message: 'Payment already completed for this booking' });
  }

  const commission = Math.round(booking.totalAmount * COMMISSION_RATE);
  const payment = await Payment.create({
    booking: bookingId,
    customer: req.user._id,
    amount: booking.totalAmount,
    commission,
    providerAmount: booking.totalAmount - commission,
    method,
    status: 'processing',
  });

  // In production, integrate with Razorpay/Paytm here
  res.status(201).json({
    success: true,
    data: payment,
    message: 'Payment initiated. Complete using your payment app.',
  });
});

exports.confirmPayment = asyncHandler(async (req, res) => {
  const payment = await Payment.findById(req.params.id);
  if (!payment) return res.status(404).json({ success: false, message: 'Payment not found' });

  payment.status = 'completed';
  payment.paidAt = new Date();
  payment.gatewayResponse = req.body.gatewayResponse || {};
  await payment.save();

  await Booking.findByIdAndUpdate(payment.booking, { status: 'confirmed' });
  await notifyPaymentStatus(payment, 'completed');

  res.json({ success: true, data: payment });
});

exports.getPaymentsByBooking = asyncHandler(async (req, res) => {
  const payments = await Payment.find({ booking: req.params.bookingId }).sort({ createdAt: -1 });
  res.json({ success: true, data: payments });
});

exports.getMyPayments = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10 } = req.query;
  const skip = (Number(page) - 1) * Number(limit);
  const [payments, total] = await Promise.all([
    Payment.find({ customer: req.user._id })
      .populate('booking', 'bookingId eventType eventDate')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit)),
    Payment.countDocuments({ customer: req.user._id }),
  ]);
  res.json({
    success: true,
    data: payments,
    pagination: { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / Number(limit)) },
  });
});

exports.requestRefund = asyncHandler(async (req, res) => {
  const payment = await Payment.findById(req.params.id);
  if (!payment) return res.status(404).json({ success: false, message: 'Payment not found' });
  if (payment.customer.toString() !== req.user._id.toString()) {
    return res.status(403).json({ success: false, message: 'Not authorized' });
  }
  if (payment.status !== 'completed') {
    return res.status(400).json({ success: false, message: 'Only completed payments can be refunded' });
  }
  payment.status = 'refunded';
  payment.refundReason = req.body.reason;
  payment.refundedAt = new Date();
  await payment.save();
  await notifyPaymentStatus(payment, 'refunded');
  res.json({ success: true, data: payment });
});
