const Package = require('../models/Package');
const Service = require('../models/Service');
const asyncHandler = require('../utils/asyncHandler');

exports.getEventTypes = asyncHandler(async (_req, res) => {
  const { EVENT_TYPES } = require('../config/constants');
  const eventCounts = await Package.aggregate([
    { $match: { isActive: true } },
    { $group: { _id: '$eventType', count: { $sum: 1 } } },
  ]);
  const types = EVENT_TYPES.map((type) => {
    const found = eventCounts.find((e) => e._id === type);
    return { type, packageCount: found ? found.count : 0 };
  });
  res.json({ success: true, data: types });
});

exports.getPackagesByEvent = asyncHandler(async (req, res) => {
  const packages = await Package.find({ eventType: req.params.eventType, isActive: true })
    .populate('suggestedServices')
    .sort({ tier: 1 });
  res.json({ success: true, data: packages });
});

exports.buildCustomEvent = asyncHandler(async (req, res) => {
  const { eventType, date, budget, location, guestCount, categories } = req.body;

  const query = { isActive: true, 'availability.isAvailable': true };
  if (location) query.serviceAreas = { $in: [new RegExp(location, 'i')] };

  const suggestions = {};
  const requestedCategories = categories || [
    'pandit', 'catering', 'photography', 'venue', 'decoration',
  ];

  for (const category of requestedCategories) {
    const categoryQuery = { ...query, category };
    if (budget) {
      const perCategoryBudget = budget / requestedCategories.length;
      categoryQuery.basePrice = { $lte: perCategoryBudget * 1.5 };
    }
    const services = await Service.find(categoryQuery)
      .populate('provider', 'name avatar providerProfile.rating')
      .sort({ rating: -1, bookingCount: -1 })
      .limit(5);
    suggestions[category] = services;
  }

  const allSuggested = Object.values(suggestions).flat();
  const estimatedMin = allSuggested.reduce((sum, s) => sum + s.basePrice, 0) * 0.7;
  const estimatedMax = allSuggested.reduce((sum, s) => sum + s.basePrice, 0) * 1.3;

  res.json({
    success: true,
    data: {
      eventType,
      date,
      budget,
      location,
      guestCount,
      suggestions,
      estimatedRange: { min: Math.round(estimatedMin), max: Math.round(estimatedMax) },
    },
  });
});

exports.getPackageDetail = asyncHandler(async (req, res) => {
  const pkg = await Package.findById(req.params.id).populate('suggestedServices');
  if (!pkg) return res.status(404).json({ success: false, message: 'Package not found' });
  res.json({ success: true, data: pkg });
});
