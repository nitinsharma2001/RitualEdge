const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema(
  {
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    service: { type: mongoose.Schema.Types.ObjectId, ref: 'Service', required: true },
    provider: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    booking: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking', required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    title: String,
    comment: { type: String, required: true },
    images: [String],
    providerReply: { text: String, repliedAt: Date },
    isVerified: { type: Boolean, default: true },
    helpfulCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

reviewSchema.index({ service: 1 });
reviewSchema.index({ provider: 1 });
reviewSchema.statics.calcAverageRating = async function (serviceId) {
  const result = await this.aggregate([
    { $match: { service: serviceId } },
    { $group: { _id: '$service', avgRating: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);
  const Service = mongoose.model('Service');
  if (result.length > 0) {
    await Service.findByIdAndUpdate(serviceId, {
      rating: Math.round(result[0].avgRating * 10) / 10,
      reviewCount: result[0].count,
    });
  }
};

reviewSchema.post('save', function () {
  this.constructor.calcAverageRating(this.service);
});

module.exports = mongoose.model('Review', reviewSchema);
