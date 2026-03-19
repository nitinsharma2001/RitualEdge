const Notification = require('../models/Notification');

exports.createNotification = async ({ user, type, title, message, data }) => {
  try {
    await Notification.create({ user, type, title, message, data });
  } catch (error) {
    console.error('Notification creation failed:', error.message);
  }
};

exports.notifyBookingStatus = async (booking, status) => {
  const titles = {
    confirmed: 'Booking Confirmed',
    assigned: 'Provider Assigned',
    in_progress: 'Service In Progress',
    completed: 'Service Completed',
    cancelled: 'Booking Cancelled',
  };
  await exports.createNotification({
    user: booking.customer,
    type: 'booking',
    title: titles[status] || 'Booking Update',
    message: `Your booking ${booking.bookingId} has been ${status}.`,
    data: { bookingId: booking._id, status },
  });
};

exports.notifyPaymentStatus = async (payment, status) => {
  await exports.createNotification({
    user: payment.customer,
    type: 'payment',
    title: status === 'completed' ? 'Payment Successful' : 'Payment Update',
    message: `Payment of ₹${payment.amount} is ${status}.`,
    data: { paymentId: payment._id, status },
  });
};
