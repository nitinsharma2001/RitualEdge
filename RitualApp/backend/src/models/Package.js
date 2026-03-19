const mongoose = require('mongoose');

const packageSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    eventType: {
      type: String,
      required: true,
      enum: [
        'wedding', 'puja', 'havan', 'mundan', 'engagement',
        'birthday', 'anniversary', 'housewarming', 'naming_ceremony',
        'thread_ceremony', 'funeral', 'corporate_event', 'other',
      ],
    },
    description: String,
    image: String,
    tier: {
      type: String,
      enum: ['basic', 'standard', 'premium'],
      default: 'standard',
    },
    includedCategories: [
      {
        category: String,
        description: String,
        isRequired: { type: Boolean, default: false },
      },
    ],
    estimatedPriceRange: {
      min: { type: Number, required: true },
      max: { type: Number, required: true },
    },
    suggestedServices: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Service' }],
    popularity: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Package', packageSchema);
