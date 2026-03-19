const router = require('express').Router();
const {
  createService, getServices, getServiceById, updateService,
  deleteService, getMyServices, getServicesByCategory, checkAvailability,
} = require('../controllers/serviceController');
const { protect, authorize } = require('../middleware/auth');

router.get('/', getServices);
router.get('/my', protect, authorize('provider'), getMyServices);
router.get('/category/:category', getServicesByCategory);
router.get('/:id', getServiceById);
router.get('/:id/availability', checkAvailability);
router.post('/', protect, authorize('provider'), createService);
router.put('/:id', protect, authorize('provider', 'admin'), updateService);
router.delete('/:id', protect, authorize('provider', 'admin'), deleteService);

module.exports = router;
