const mongoose = require('mongoose');

const bookingItemSchema = new mongoose.Schema({
  service: { type: mongoose.Schema.Types.ObjectId, ref: 'Service', required: true },
  provider: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  price: { type: Number, required: true },
  quantity: { type: Number, default: 1 },
  notes: String,
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'assigned', 'in_progress', 'completed', 'cancelled'],
    default: 'pending',
  },
});

const bookingSchema = new mongoose.Schema(
  {
    bookingId: { type: String, unique: true },
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    eventType: {
      type: String,
      required: true,
      enum: [
        'wedding', 'puja', 'havan', 'mundan', 'engagement',
        'birthday', 'anniversary', 'housewarming', 'naming_ceremony',
        'thread_ceremony', 'funeral', 'corporate_event', 'other',
      ],
    },
    eventDate: { type: Date, required: true },
    eventEndDate: Date,
    eventTime: String,
    venue: {
      address: String,
      city: String,
      state: String,
      pincode: String,
      coordinates: { lat: Number, lng: Number },
    },
    guestCount: Number,
    budget: Number,
    items: [bookingItemSchema],
    package: { type: mongoose.Schema.Types.ObjectId, ref: 'Package' },
    subtotal: { type: Number, required: true },
    commission: { type: Number, default: 0 },
    tax: { type: Number, default: 0 },
    totalAmount: { type: Number, required: true },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'assigned', 'in_progress', 'completed', 'cancelled'],
      default: 'pending',
    },
    specialRequirements: String,
    cancellationReason: String,
    cancelledBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

bookingSchema.pre('save', function (next) {
  if (!this.bookingId) {
    this.bookingId = 'RE' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).substring(2, 6).toUpperCase();
  }
  next();
});

bookingSchema.index({ customer: 1, status: 1 });
bookingSchema.index({ 'items.provider': 1, status: 1 });
bookingSchema.index({ eventDate: 1 });

module.exports = mongoose.model('Booking', bookingSchema);
