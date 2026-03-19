const router = require('express').Router();
const {
  createBooking, getMyBookings, getBookingById,
  updateBookingStatus, getProviderBookings,
} = require('../controllers/bookingController');
const { protect, authorize } = require('../middleware/auth');

router.post('/', protect, createBooking);
router.get('/my', protect, getMyBookings);
router.get('/provider', protect, authorize('provider'), getProviderBookings);
router.get('/:id', protect, getBookingById);
router.put('/:id/status', protect, authorize('provider', 'admin'), updateBookingStatus);

module.exports = router;
