const Review = require('../models/Review');
const Booking = require('../models/Booking');
const asyncHandler = require('../utils/asyncHandler');
const { createNotification } = require('../utils/notifications');

exports.createReview = asyncHandler(async (req, res) => {
  const { serviceId, bookingId, rating, title, comment, images } = req.body;

  const booking = await Booking.findById(bookingId);
  if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });
  if (booking.customer.toString() !== req.user._id.toString()) {
    return res.status(403).json({ success: false, message: 'Not authorized' });
  }
  if (booking.status !== 'completed') {
    return res.status(400).json({ success: false, message: 'Can only review completed bookings' });
  }

  const existingReview = await Review.findOne({ customer: req.user._id, service: serviceId, booking: bookingId });
  if (existingReview) {
    return res.status(400).json({ success: false, message: 'Already reviewed this service for this booking' });
  }

  const serviceItem = booking.items.find((i) => i.service.toString() === serviceId);
  if (!serviceItem) return res.status(400).json({ success: false, message: 'Service not part of this booking' });

  const review = await Review.create({
    customer: req.user._id,
    service: serviceId,
    provider: serviceItem.provider,
    booking: bookingId,
    rating,
    title,
    comment,
    images,
  });

  await createNotification({
    user: serviceItem.provider,
    type: 'review',
    title: 'New Review Received',
    message: `You received a ${rating}-star review.`,
    data: { reviewId: review._id },
  });

  const populated = await Review.findById(review._id).populate('customer', 'name avatar');
  res.status(201).json({ success: true, data: populated });
});

exports.getServiceReviews = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10, sort = 'recent' } = req.query;
  const skip = (Number(page) - 1) * Number(limit);

  let sortOption = { createdAt: -1 };
  if (sort === 'rating_high') sortOption = { rating: -1 };
  if (sort === 'rating_low') sortOption = { rating: 1 };
  if (sort === 'helpful') sortOption = { helpfulCount: -1 };

  const [reviews, total] = await Promise.all([
    Review.find({ service: req.params.serviceId })
      .populate('customer', 'name avatar')
      .sort(sortOption)
      .skip(skip)
      .limit(Number(limit)),
    Review.countDocuments({ service: req.params.serviceId }),
  ]);

  const ratingDist = await Review.aggregate([
    { $match: { service: require('mongoose').Types.ObjectId.createFromHexString(req.params.serviceId) } },
    { $group: { _id: '$rating', count: { $sum: 1 } } },
    { $sort: { _id: -1 } },
  ]);

  res.json({
    success: true,
    data: reviews,
    ratingDistribution: ratingDist,
    pagination: { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / Number(limit)) },
  });
});

exports.replyToReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) return res.status(404).json({ success: false, message: 'Review not found' });
  if (review.provider.toString() !== req.user._id.toString()) {
    return res.status(403).json({ success: false, message: 'Only the service provider can reply' });
  }
  review.providerReply = { text: req.body.reply, repliedAt: new Date() };
  await review.save();
  res.json({ success: true, data: review });
});

exports.markHelpful = asyncHandler(async (req, res) => {
  const review = await Review.findByIdAndUpdate(req.params.id, { $inc: { helpfulCount: 1 } }, { new: true });
  if (!review) return res.status(404).json({ success: false, message: 'Review not found' });
  res.json({ success: true, data: review });
});
