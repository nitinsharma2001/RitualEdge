const router = require('express').Router();
const { register, login, googleLogin, getProfile, updateProfile, registerProvider } = require('../controllers/authController');
const { protect } = require('../middleware/auth');

router.post('/register', register);
router.post('/login', login);
router.post('/google', googleLogin);
router.get('/profile', protect, getProfile);
router.put('/profile', protect, updateProfile);
router.post('/register-provider', protect, registerProvider);

module.exports = router;
