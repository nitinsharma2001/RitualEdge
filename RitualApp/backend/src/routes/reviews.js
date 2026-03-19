const router = require('express').Router();
const {
  createReview, getServiceReviews, replyToReview, markHelpful,
} = require('../controllers/reviewController');
const { protect, authorize } = require('../middleware/auth');

router.post('/', protect, createReview);
router.get('/service/:serviceId', getServiceReviews);
router.put('/:id/reply', protect, authorize('provider'), replyToReview);
router.put('/:id/helpful', protect, markHelpful);

module.exports = router;
