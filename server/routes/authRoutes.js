const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const { User } = require('../models');
const { protect, getJwtSecret } = require('../middleware/authMiddleware');
const { notifyUser, notifyAdmins } = require('../utils/notify');
const {
  createExchangeCode,
  consumeExchangeCode,
  getConfiguredProviders,
  getFrontendUrl,
  getCallbackUrl,
  createStateToken,
  verifyStateToken,
  getGoogleAuthUrl,
  exchangeGoogleCode,
  getAppleAuthUrl,
  exchangeAppleCode,
  getFacebookAuthUrl,
  exchangeFacebookCode,
  findOrCreateSocialUser,
} = require('../utils/oauth');

const formatUserResponse = (user) => ({
  _id: user._id,
  id: user.id,
  name: user.name,
  email: user.email,
  phone: user.phone || '',
  role: user.role,
  avatar: user.avatar || null,
  authProvider: user.authProvider || 'local',
  addresses: user.addresses || [],
});

const generateToken = (id) => {
  return jwt.sign({ id }, getJwtSecret(), {
    expiresIn: process.env.JWT_EXPIRE || '30d',
  });
};

// @route   POST /api/auth/register
// @desc    Register a new customer
// @access  Public
router.post('/register', async (req, res) => {
  try {
    // Expect optional planId to indicate selected plan during registration
    const { name, email, password, phone, street, area, city, pincode, landmark, planId } = req.body;

    if (!name || !email || !phone) {
      return res.status(400).json({ success: false, message: 'Please provide name, email, and phone number' });
    }

    if (password && String(password).length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 8 characters long' });
    }

    const emailLower = email.toLowerCase().trim();

    const userExists = await User.findOne({ where: { email: emailLower } });
    if (userExists) {
      return res.status(400).json({ success: false, message: 'An account with this email already exists' });
    }

    const addresses = street ? [{
      _id: 'addr_' + Date.now(),
      street,
      area: area || '',
      city: city || 'Mohali',
      pincode: pincode || '',
      landmark: landmark || '',
      isDefault: true
    }] : [];

    const user = await User.create({
      name,
      email: emailLower,
      password: password || null,
      phone,
      role: 'customer',
      addresses
    });

    // Notify admin & send registration confirmation to customer
    await notifyAdmins({
      type: 'registration',
      title: 'New Customer Registered',
      message: `${user.name} (${user.email}, ${user.phone}) has registered on Dabba Roti.`,
      metadata: { customerId: user.id, email: user.email }
    });

    await notifyUser(user.id, {
      type: 'registration',
      title: 'Welcome to Dabba Roti!',
      message: `Namaste ${user.name}! Your account is active. Explore our weekly and monthly home-style tiffin plans.`,
      metadata: { customerId: user.id }
    });

    return res.status(201).json({
      success: true,
      user: {
        _id: user._id,
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        addresses: user.addresses
      },
      token: generateToken(user.id)
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ success: false, message: 'Registration failed: ' + error.message });
  }
});

// @route   POST /api/auth/login
// @desc    Authenticate user & get token
// @access  Public
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide email and password' });
    }

    const emailLower = email.toLowerCase().trim();

    const user = await User.findOne({ where: { email: emailLower } });
    if (user && !user.password) {
      return res.status(401).json({
        success: false,
        message: 'This account has no password set. Please sign in with Google, Apple, or Facebook, or use "Forgot Password?" to set a password.',
      });
    }
    if (user && (await user.matchPassword(password))) {
      return res.json({
        success: true,
        user: formatUserResponse(user),
        token: generateToken(user.id)
      });
    } else {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ success: false, message: 'Login failed: ' + error.message });
  }
});

// @route   GET /api/auth/profile
// @desc    Get user profile
// @access  Private
router.get('/profile', protect, async (req, res) => {
  try {
    res.json({
      success: true,
      user: {
        _id: req.user._id,
        id: req.user.id,
        name: req.user.name,
        email: req.user.email,
        phone: req.user.phone,
        role: req.user.role,
        addresses: req.user.addresses
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   PUT /api/auth/profile
// @desc    Update user profile
// @access  Private
router.put('/profile', protect, async (req, res) => {
  try {
    const { name, phone, password } = req.body;

    const user = await User.findByPk(req.user.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    if (name) user.name = name;
    if (phone) user.phone = phone;
    if (password) user.password = password;

    await user.save();
    return res.json({
      success: true,
      user: {
        _id: user._id,
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        addresses: user.addresses
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   POST /api/auth/address
// @desc    Add delivery address
// @access  Private
router.post('/address', protect, async (req, res) => {
  try {
    const { street, area, city, pincode, landmark, isDefault } = req.body;
    if (!street || !pincode) {
      return res.status(400).json({ success: false, message: 'Street and Pincode are required' });
    }

    const newAddr = {
      _id: 'addr_' + Date.now(),
      street,
      area: area || '',
      city: city || 'Mohali',
      pincode,
      landmark: landmark || '',
      isDefault: Boolean(isDefault)
    };

    const user = await User.findByPk(req.user.id);
    const existingAddresses = [...(user.addresses || [])];

    if (isDefault) {
      existingAddresses.forEach(a => a.isDefault = false);
    }
    existingAddresses.push(newAddr);

    user.addresses = existingAddresses;
    await user.save();

    return res.json({ success: true, addresses: user.addresses });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ==========================================
// SOCIAL OAUTH 2.0 (Google, Apple, Facebook)
// ==========================================

// @route   GET /api/auth/oauth/providers
// @desc    Return which OAuth providers have credentials configured
// @access  Public
router.get('/oauth/providers', (req, res) => {
  return res.json({
    success: true,
    providers: getConfiguredProviders(),
  });
});

// @route   GET /api/auth/oauth/:provider
// @desc    Initiate OAuth 2.0 redirect for Google, Apple, or Facebook
// @access  Public
router.get('/oauth/:provider', (req, res) => {
  const provider = String(req.params.provider || '').toLowerCase();
  const mode = req.query.mode === 'register' ? 'register' : 'login';
  const redirectTo = typeof req.query.redirect === 'string' ? req.query.redirect : '/dashboard';
  const frontendUrl = getFrontendUrl(req);
  const fallbackPage = mode === 'register' ? '/register' : '/login';

  const configured = getConfiguredProviders();
  if (!['google', 'apple', 'facebook'].includes(provider)) {
    return res.redirect(`${frontendUrl}${fallbackPage}?oauth_error=${encodeURIComponent('Unsupported authentication provider.')}`);
  }

  if (!configured[provider]) {
    const providerLabel = provider.charAt(0).toUpperCase() + provider.slice(1);
    return res.redirect(
      `${frontendUrl}${fallbackPage}?oauth_error=${encodeURIComponent(
        `${providerLabel} Sign-In is not configured yet. Please add the required ${providerLabel} OAuth credentials to server/.env (see SOCIAL_AUTH_SETUP.md).`
      )}`
    );
  }

  const state = createStateToken({ provider, mode, redirectTo });
  const callbackUrl = getCallbackUrl(provider, req);

  if (provider === 'google') {
    return res.redirect(getGoogleAuthUrl({ state, callbackUrl }));
  }
  if (provider === 'apple') {
    return res.redirect(getAppleAuthUrl({ state, callbackUrl }));
  }
  return res.redirect(getFacebookAuthUrl({ state, callbackUrl }));
});

// Shared callback handler
const handleOAuthCallback = async (req, res, provider) => {
  const frontendUrl = getFrontendUrl(req);
  const params = req.method === 'POST' ? req.body : req.query;
  const { code, state, error, error_description, user: appleUserJson } = params;

  let mode = 'login';
  let redirectTo = '/dashboard';
  try {
    if (state) {
      const decodedState = verifyStateToken(state, provider);
      mode = decodedState.mode || 'login';
      redirectTo = decodedState.redirectTo || '/dashboard';
    }
  } catch (stateErr) {
    return res.redirect(
      `${frontendUrl}/login?oauth_error=${encodeURIComponent('Invalid or expired authentication session. Please try again.')}`
    );
  }

  const fallbackPage = mode === 'register' ? '/register' : '/login';

  if (error) {
    const isCancelled = ['access_denied', 'user_cancelled_authorize', 'user_denied'].includes(error);
    const msg = isCancelled
      ? `${provider.charAt(0).toUpperCase() + provider.slice(1)} authentication was cancelled.`
      : error_description || `Authentication failed (${error}).`;
    return res.redirect(`${frontendUrl}${fallbackPage}?oauth_error=${encodeURIComponent(msg)}`);
  }

  if (!code) {
    return res.redirect(`${frontendUrl}${fallbackPage}?oauth_error=${encodeURIComponent('Missing authorization code from provider.')}`);
  }

  try {
    const callbackUrl = getCallbackUrl(provider, req);
    let socialProfile;
    if (provider === 'google') {
      socialProfile = await exchangeGoogleCode({ code, callbackUrl });
    } else if (provider === 'apple') {
      socialProfile = await exchangeAppleCode({ code, callbackUrl, userJson: appleUserJson });
    } else if (provider === 'facebook') {
      socialProfile = await exchangeFacebookCode({ code, callbackUrl });
    }

    const { user, isNewUser } = await findOrCreateSocialUser(socialProfile);
    const exchangeCode = createExchangeCode({
      userId: user.id,
      isNewUser,
      provider,
    });

    const targetRedirect = user.role === 'admin' ? '/admin' : redirectTo;
    return res.redirect(
      `${frontendUrl}/auth/callback?code=${encodeURIComponent(exchangeCode)}&redirect=${encodeURIComponent(targetRedirect)}`
    );
  } catch (err) {
    console.error(`OAuth callback error (${provider}):`, err.message);
    return res.redirect(`${frontendUrl}${fallbackPage}?oauth_error=${encodeURIComponent(err.message || 'Social authentication failed.')}`);
  }
};

router.get('/oauth/google/callback', (req, res) => handleOAuthCallback(req, res, 'google'));
router.post('/oauth/apple/callback', (req, res) => handleOAuthCallback(req, res, 'apple'));
router.get('/oauth/apple/callback', (req, res) => handleOAuthCallback(req, res, 'apple'));
router.get('/oauth/facebook/callback', (req, res) => handleOAuthCallback(req, res, 'facebook'));

// @route   POST /api/auth/oauth/exchange
// @desc    Exchange short-lived one-time code for JWT & user profile
// @access  Public
router.post('/oauth/exchange', async (req, res) => {
  try {
    const { code } = req.body;
    const entry = consumeExchangeCode(code);
    if (!entry) {
      return res.status(400).json({ success: false, message: 'Authentication session expired or invalid. Please sign in again.' });
    }

    const user = await User.findByPk(entry.userId);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User account not found.' });
    }

    return res.json({
      success: true,
      user: formatUserResponse(user),
      token: generateToken(user.id),
      isNewUser: Boolean(entry.isNewUser),
      provider: entry.provider,
    });
  } catch (error) {
    console.error('OAuth exchange error:', error);
    return res.status(500).json({ success: false, message: 'Failed to complete social sign-in.' });
  }
});

// ==========================================
// FORGOT & RESET PASSWORD
// ==========================================

// @route   POST /api/auth/forgot-password
// @desc    Generate password reset token for an existing account
// @access  Public
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ success: false, message: 'Please enter your email address' });
    }

    const emailLower = email.toLowerCase().trim();
    const user = await User.findOne({ where: { email: emailLower } });

    const genericResponse = {
      success: true,
      message: 'If an account exists with that email, a password reset link has been generated.',
    };

    if (!user) {
      return res.json(genericResponse);
    }

    const rawToken = crypto.randomBytes(32).toString('hex');
    const hashedToken = crypto.createHash('sha256').update(rawToken).digest('hex');

    user.resetPasswordToken = hashedToken;
    user.resetPasswordExpires = new Date(Date.now() + 15 * 60 * 1000);
    await user.save();

    if (process.env.NODE_ENV !== 'production') {
      genericResponse.devResetPath = `/reset-password?token=${rawToken}`;
    }

    return res.json(genericResponse);
  } catch (error) {
    console.error('Forgot password error:', error);
    return res.status(500).json({ success: false, message: 'Could not process password reset request.' });
  }
});

// @route   POST /api/auth/reset-password
// @desc    Reset user password using valid token
// @access  Public
router.post('/reset-password', async (req, res) => {
  try {
    const { token, password } = req.body;
    if (!token || !password) {
      return res.status(400).json({ success: false, message: 'Reset token and new password are required.' });
    }

    if (String(password).length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 8 characters long.' });
    }

    const hashedToken = crypto.createHash('sha256').update(String(token)).digest('hex');
    const user = await User.findOne({ where: { resetPasswordToken: hashedToken } });

    if (!user || !user.resetPasswordExpires || new Date(user.resetPasswordExpires) < new Date()) {
      return res.status(400).json({ success: false, message: 'Invalid or expired password reset link. Please request a new one.' });
    }

    user.password = password;
    user.resetPasswordToken = null;
    user.resetPasswordExpires = null;
    await user.save();

    return res.json({
      success: true,
      message: 'Your password has been updated. You can now sign in with your new password.',
    });
  } catch (error) {
    console.error('Reset password error:', error);
    return res.status(500).json({ success: false, message: 'Failed to reset password.' });
  }
});

module.exports = router;
