const router = require('express').Router();
const {
  initiatePayment, confirmPayment, getPaymentsByBooking,
  getMyPayments, requestRefund,
} = require('../controllers/paymentController');
const { protect, authorize } = require('../middleware/auth');

router.post('/initiate', protect, initiatePayment);
router.put('/:id/confirm', protect, confirmPayment);
router.get('/booking/:bookingId', protect, getPaymentsByBooking);
router.get('/my', protect, getMyPayments);
router.post('/:id/refund', protect, requestRefund);

module.exports = router;
