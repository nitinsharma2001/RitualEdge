const Booking = require('../models/Booking');
const Service = require('../models/Service');
const { COMMISSION_RATE } = require('../config/constants');
const { notifyBookingStatus } = require('../utils/notifications');
const asyncHandler = require('../utils/asyncHandler');

exports.createBooking = asyncHandler(async (req, res) => {
  const { eventType, eventDate, eventEndDate, eventTime, venue, guestCount, budget, items, packageId, specialRequirements } = req.body;

  let subtotal = 0;
  const bookingItems = [];

  for (const item of items) {
    const service = await Service.findById(item.serviceId);
    if (!service) return res.status(400).json({ success: false, message: `Service ${item.serviceId} not found` });
    const price = service.basePrice * (item.quantity || 1);
    subtotal += price;
    bookingItems.push({
      service: service._id,
      provider: service.provider,
      price,
      quantity: item.quantity || 1,
      notes: item.notes,
    });
  }

  const commission = Math.round(subtotal * COMMISSION_RATE);
  const tax = Math.round(subtotal * 0.18);
  const totalAmount = subtotal + tax;

  const booking = await Booking.create({
    customer: req.user._id,
    eventType,
    eventDate,
    eventEndDate,
    eventTime,
    venue,
    guestCount,
    budget,
    items: bookingItems,
    package: packageId,
    subtotal,
    commission,
    tax,
    totalAmount,
    specialRequirements,
  });

  const populated = await Booking.findById(booking._id)
    .populate('items.service', 'name category images basePrice')
    .populate('items.provider', 'name phone');

  res.status(201).json({ success: true, data: populated });
});

exports.getMyBookings = asyncHandler(async (req, res) => {
  const { status, page = 1, limit = 10 } = req.query;
  const query = { customer: req.user._id };
  if (status) query.status = status;

  const skip = (Number(page) - 1) * Number(limit);
  const [bookings, total] = await Promise.all([
    Booking.find(query)
      .populate('items.service', 'name category images')
      .populate('items.provider', 'name')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit)),
    Booking.countDocuments(query),
  ]);

  res.json({
    success: true,
    data: bookings,
    pagination: { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / Number(limit)) },
  });
});

exports.getBookingById = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id)
    .populate('customer', 'name email phone')
    .populate('items.service', 'name category images basePrice priceUnit')
    .populate('items.provider', 'name phone email')
    .populate('package');

  if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });

  const isOwner = booking.customer._id.toString() === req.user._id.toString();
  const isProvider = booking.items.some((i) => i.provider._id.toString() === req.user._id.toString());
  const isAdmin = req.user.role === 'admin';
  if (!isOwner && !isProvider && !isAdmin) {
    return res.status(403).json({ success: false, message: 'Not authorized' });
  }

  res.json({ success: true, data: booking });
});

exports.updateBookingStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const booking = await Booking.findById(req.params.id);
  if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });

  booking.status = status;
  if (status === 'cancelled') {
    booking.cancellationReason = req.body.reason;
    booking.cancelledBy = req.user._id;
  }
  await booking.save();
  await notifyBookingStatus(booking, status);

  if (status === 'completed') {
    for (const item of booking.items) {
      await Service.findByIdAndUpdate(item.service, { $inc: { bookingCount: 1 } });
    }
  }

  res.json({ success: true, data: booking });
});

exports.getProviderBookings = asyncHandler(async (req, res) => {
  const { status, page = 1, limit = 10 } = req.query;
  const query = { 'items.provider': req.user._id };
  if (status) query.status = status;

  const skip = (Number(page) - 1) * Number(limit);
  const [bookings, total] = await Promise.all([
    Booking.find(query)
      .populate('customer', 'name phone')
      .populate('items.service', 'name category')
      .sort({ eventDate: 1 })
      .skip(skip)
      .limit(Number(limit)),
    Booking.countDocuments(query),
  ]);

  res.json({
    success: true,
    data: bookings,
    pagination: { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / Number(limit)) },
  });
});
