const mongoose = require('mongoose');

const serviceSchema = new mongoose.Schema(
  {
    provider: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: true, trim: true },
    category: {
      type: String,
      required: true,
      enum: [
        'pandit', 'catering', 'photography', 'videography',
        'venue', 'hotel', 'decoration', 'clothing', 'tailoring',
        'event_supplies', 'transport', 'logistics', 'cleaning', 'online_puja',
      ],
    },
    description: { type: String, required: true },
    images: [String],
    basePrice: { type: Number, required: true },
    priceUnit: {
      type: String,
      enum: ['per_event', 'per_hour', 'per_day', 'per_plate', 'per_person', 'fixed'],
      default: 'per_event',
    },
    features: [String],
    serviceAreas: [String],
    availability: {
      isAvailable: { type: Boolean, default: true },
      blockedDates: [Date],
      workingDays: { type: [Number], default: [0, 1, 2, 3, 4, 5, 6] },
      workingHoursStart: { type: String, default: '08:00' },
      workingHoursEnd: { type: String, default: '20:00' },
    },
    tags: [String],
    rating: { type: Number, default: 0 },
    reviewCount: { type: Number, default: 0 },
    bookingCount: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
    isFeatured: { type: Boolean, default: false },
  },
  { timestamps: true }
);

serviceSchema.index({ category: 1, serviceAreas: 1, basePrice: 1 });
serviceSchema.index({ name: 'text', description: 'text', tags: 'text' });

module.exports = mongoose.model('Service', serviceSchema);
