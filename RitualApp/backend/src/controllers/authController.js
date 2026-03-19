const User = require('../models/User');
const { OAuth2Client } = require('google-auth-library');
const asyncHandler = require('../utils/asyncHandler');

const googleClient = new OAuth2Client(process.env.GOOGLE_WEB_CLIENT_ID);

exports.register = asyncHandler(async (req, res) => {
  const { name, email, phone, password, role } = req.body;
  const userExists = await User.findOne({ $or: [{ email }, { phone }] });
  if (userExists) {
    return res.status(400).json({ success: false, message: 'User already exists with this email or phone' });
  }
  const user = await User.create({ name, email, phone, password, role: role || 'customer' });
  const token = user.generateToken();
  const userData = user.toObject();
  delete userData.password;
  res.status(201).json({ success: true, data: { user: userData, token } });
});

exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Please provide email and password' });
  }
  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    return res.status(401).json({ success: false, message: 'Invalid credentials' });
  }
  if (!user.isActive) {
    return res.status(403).json({ success: false, message: 'Account has been deactivated' });
  }
  const token = user.generateToken();
  const userData = user.toObject();
  delete userData.password;
  res.json({ success: true, data: { user: userData, token } });
});

exports.getProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  res.json({ success: true, data: user });
});

exports.updateProfile = asyncHandler(async (req, res) => {
  const allowed = ['name', 'phone', 'avatar', 'address', 'fcmToken'];
  const updates = {};
  allowed.forEach((field) => {
    if (req.body[field] !== undefined) updates[field] = req.body[field];
  });
  const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true, runValidators: true });
  res.json({ success: true, data: user });
});

exports.registerProvider = asyncHandler(async (req, res) => {
  const { businessName, description, categories, experience, serviceAreas } = req.body;
  const user = await User.findByIdAndUpdate(
    req.user._id,
    {
      role: 'provider',
      providerProfile: {
        status: 'pending',
        businessName,
        description,
        categories,
        experience,
        serviceAreas,
      },
    },
    { new: true }
  );
  res.json({ success: true, data: user, message: 'Provider registration submitted for approval' });
});

exports.googleLogin = asyncHandler(async (req, res) => {
  const { idToken } = req.body;
  if (!idToken) {
    return res.status(400).json({ success: false, message: 'Google ID token is required' });
  }

  let payload;
  try {
    const ticket = await googleClient.verifyIdToken({
      idToken,
      audience: process.env.GOOGLE_WEB_CLIENT_ID,
    });
    payload = ticket.getPayload();
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Invalid Google token' });
  }

  const { sub: googleId, email, name, picture } = payload;

  let user = await User.findOne({ $or: [{ googleId }, { email }] });

  if (user) {
    if (!user.googleId) {
      user.googleId = googleId;
      user.authProvider = 'google';
      if (picture && !user.avatar) user.avatar = picture;
      await user.save();
    }
  } else {
    user = await User.create({
      name,
      email,
      googleId,
      authProvider: 'google',
      avatar: picture || '',
      role: 'customer',
      isVerified: true,
    });
  }

  if (!user.isActive) {
    return res.status(403).json({ success: false, message: 'Account has been deactivated' });
  }

  const token = user.generateToken();
  const userData = user.toObject();
  delete userData.password;
  res.json({ success: true, data: { user: userData, token } });
});
