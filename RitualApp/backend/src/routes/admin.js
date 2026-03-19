const router = require('express').Router();
const {
  getDashboard, getPendingProviders, approveProvider, rejectProvider,
  getAllUsers, toggleUserStatus, getAllBookings, getRevenueAnalytics,
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect, authorize('admin'));

router.get('/dashboard', getDashboard);
router.get('/providers/pending', getPendingProviders);
router.put('/providers/:id/approve', approveProvider);
router.put('/providers/:id/reject', rejectProvider);
router.get('/users', getAllUsers);
router.put('/users/:id/toggle-status', toggleUserStatus);
router.get('/bookings', getAllBookings);
router.get('/analytics/revenue', getRevenueAnalytics);

module.exports = router;
