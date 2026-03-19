const Service = require('../models/Service');
const asyncHandler = require('../utils/asyncHandler');

exports.createService = asyncHandler(async (req, res) => {
  req.body.provider = req.user._id;
  const service = await Service.create(req.body);
  res.status(201).json({ success: true, data: service });
});

exports.getServices = asyncHandler(async (req, res) => {
  const { category, city, minPrice, maxPrice, search, sort, page = 1, limit = 20 } = req.query;
  const query = { isActive: true };

  if (category) query.category = category;
  if (city) query.serviceAreas = { $in: [new RegExp(city, 'i')] };
  if (minPrice || maxPrice) {
    query.basePrice = {};
    if (minPrice) query.basePrice.$gte = Number(minPrice);
    if (maxPrice) query.basePrice.$lte = Number(maxPrice);
  }
  if (search) query.$text = { $search: search };

  let sortOption = { createdAt: -1 };
  if (sort === 'price_low') sortOption = { basePrice: 1 };
  if (sort === 'price_high') sortOption = { basePrice: -1 };
  if (sort === 'rating') sortOption = { rating: -1 };
  if (sort === 'popular') sortOption = { bookingCount: -1 };

  const skip = (Number(page) - 1) * Number(limit);
  const [services, total] = await Promise.all([
    Service.find(query).populate('provider', 'name avatar providerProfile.rating').sort(sortOption).skip(skip).limit(Number(limit)),
    Service.countDocuments(query),
  ]);

  res.json({
    success: true,
    data: services,
    pagination: { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / Number(limit)) },
  });
});

exports.getServiceById = asyncHandler(async (req, res) => {
  const service = await Service.findById(req.params.id).populate('provider', 'name email phone avatar providerProfile');
  if (!service) return res.status(404).json({ success: false, message: 'Service not found' });
  res.json({ success: true, data: service });
});

exports.updateService = asyncHandler(async (req, res) => {
  let service = await Service.findById(req.params.id);
  if (!service) return res.status(404).json({ success: false, message: 'Service not found' });
  if (service.provider.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Not authorized' });
  }
  service = await Service.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  res.json({ success: true, data: service });
});

exports.deleteService = asyncHandler(async (req, res) => {
  const service = await Service.findById(req.params.id);
  if (!service) return res.status(404).json({ success: false, message: 'Service not found' });
  if (service.provider.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Not authorized' });
  }
  await Service.findByIdAndUpdate(req.params.id, { isActive: false });
  res.json({ success: true, message: 'Service deactivated' });
});

exports.getMyServices = asyncHandler(async (req, res) => {
  const services = await Service.find({ provider: req.user._id });
  res.json({ success: true, data: services });
});

exports.getServicesByCategory = asyncHandler(async (req, res) => {
  const services = await Service.find({ category: req.params.category, isActive: true })
    .populate('provider', 'name avatar providerProfile.rating')
    .sort({ rating: -1 })
    .limit(20);
  res.json({ success: true, data: services });
});

exports.checkAvailability = asyncHandler(async (req, res) => {
  const { date } = req.query;
  const service = await Service.findById(req.params.id);
  if (!service) return res.status(404).json({ success: false, message: 'Service not found' });

  const checkDate = new Date(date);
  const dayOfWeek = checkDate.getDay();
  const isBlocked = service.availability.blockedDates.some(
    (d) => new Date(d).toDateString() === checkDate.toDateString()
  );
  const isWorkingDay = service.availability.workingDays.includes(dayOfWeek);

  res.json({
    success: true,
    data: { available: service.availability.isAvailable && isWorkingDay && !isBlocked },
  });
});
