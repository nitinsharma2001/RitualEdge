const User = require('../models/User');
const Booking = require('../models/Booking');
const Payment = require('../models/Payment');
const Service = require('../models/Service');
const asyncHandler = require('../utils/asyncHandler');
const { createNotification } = require('../utils/notifications');

exports.getDashboard = asyncHandler(async (_req, res) => {
  const [totalUsers, totalProviders, totalBookings, totalRevenue, pendingProviders, recentBookings] =
    await Promise.all([
      User.countDocuments({ role: 'customer' }),
      User.countDocuments({ role: 'provider' }),
      Booking.countDocuments(),
      Payment.aggregate([
        { $match: { status: 'completed' } },
        { $group: { _id: null, total: { $sum: '$amount' }, commission: { $sum: '$commission' } } },
      ]),
      User.countDocuments({ role: 'provider', 'providerProfile.status': 'pending' }),
      Booking.find().sort({ createdAt: -1 }).limit(10).populate('customer', 'name'),
    ]);

  const revenue = totalRevenue[0] || { total: 0, commission: 0 };

  res.json({
    success: true,
    data: {
      stats: {
        totalUsers,
        totalProviders,
        totalBookings,
        totalRevenue: revenue.total,
        totalCommission: revenue.commission,
        pendingProviders,
      },
      recentBookings,
    },
  });
});

exports.getPendingProviders = asyncHandler(async (req, res) => {
  const providers = await User.find({
    role: 'provider',
    'providerProfile.status': 'pending',
  }).sort({ createdAt: -1 });
  res.json({ success: true, data: providers });
});

exports.approveProvider = asyncHandler(async (req, res) => {
  const user = await User.findByIdAndUpdate(
    req.params.id,
    { 'providerProfile.status': 'approved' },
    { new: true }
  );
  if (!user) return res.status(404).json({ success: false, message: 'Provider not found' });
  await createNotification({
    user: user._id,
    type: 'system',
    title: 'Provider Approved',
    message: 'Your provider account has been approved! You can now list services.',
  });
  res.json({ success: true, data: user });
});

exports.rejectProvider = asyncHandler(async (req, res) => {
  const user = await User.findByIdAndUpdate(
    req.params.id,
    { 'providerProfile.status': 'rejected' },
    { new: true }
  );
  if (!user) return res.status(404).json({ success: false, message: 'Provider not found' });
  await createNotification({
    user: user._id,
    type: 'system',
    title: 'Provider Rejected',
    message: `Your provider application was rejected. Reason: ${req.body.reason || 'N/A'}`,
  });
  res.json({ success: true, data: user });
});

exports.getAllUsers = asyncHandler(async (req, res) => {
  const { role, page = 1, limit = 20 } = req.query;
  const query = {};
  if (role) query.role = role;
  const skip = (Number(page) - 1) * Number(limit);
  const [users, total] = await Promise.all([
    User.find(query).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
    User.countDocuments(query),
  ]);
  res.json({
    success: true,
    data: users,
    pagination: { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / Number(limit)) },
  });
});

exports.toggleUserStatus = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ success: false, message: 'User not found' });
  user.isActive = !user.isActive;
  await user.save();
  res.json({ success: true, data: user });
});

exports.getAllBookings = asyncHandler(async (req, res) => {
  const { status, page = 1, limit = 20 } = req.query;
  const query = {};
  if (status) query.status = status;
  const skip = (Number(page) - 1) * Number(limit);
  const [bookings, total] = await Promise.all([
    Booking.find(query)
      .populate('customer', 'name email phone')
      .populate('items.service', 'name category')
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

exports.getRevenueAnalytics = asyncHandler(async (req, res) => {
  const { months = 6 } = req.query;
  const startDate = new Date();
  startDate.setMonth(startDate.getMonth() - Number(months));

  const monthlyRevenue = await Payment.aggregate([
    { $match: { status: 'completed', paidAt: { $gte: startDate } } },
    {
      $group: {
        _id: { year: { $year: '$paidAt' }, month: { $month: '$paidAt' } },
        revenue: { $sum: '$amount' },
        commission: { $sum: '$commission' },
        count: { $sum: 1 },
      },
    },
    { $sort: { '_id.year': 1, '_id.month': 1 } },
  ]);

  const categoryBookings = await Booking.aggregate([
    { $unwind: '$items' },
    {
      $lookup: {
        from: 'services',
        localField: 'items.service',
        foreignField: '_id',
        as: 'serviceInfo',
      },
    },
    { $unwind: '$serviceInfo' },
    {
      $group: {
        _id: '$serviceInfo.category',
        bookings: { $sum: 1 },
        revenue: { $sum: '$items.price' },
      },
    },
    { $sort: { bookings: -1 } },
  ]);

  res.json({ success: true, data: { monthlyRevenue, categoryBookings } });
});
