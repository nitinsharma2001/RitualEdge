const router = require('express').Router();
const {
  getEventTypes, getPackagesByEvent, buildCustomEvent, getPackageDetail,
} = require('../controllers/eventBuilderController');
const { protect } = require('../middleware/auth');

router.get('/types', getEventTypes);
router.get('/packages/:eventType', getPackagesByEvent);
router.get('/packages/detail/:id', getPackageDetail);
router.post('/build', protect, buildCustomEvent);

module.exports = router;
