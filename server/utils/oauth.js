const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const { User } = require('../models');
const { getJwtSecret } = require('../middleware/authMiddleware');
const { notifyUser, notifyAdmins } = require('./notify');

// Short-lived in-memory store for one-time OAuth exchange codes (2-minute TTL)
const exchangeCodes = new Map();

// Clean up expired exchange codes periodically
setInterval(() => {
  const now = Date.now();
  for (const [code, entry] of exchangeCodes.entries()) {
    if (entry.expiresAt <= now) {
      exchangeCodes.delete(code);
    }
  }
}, 60 * 1000).unref();

const createExchangeCode = (payload) => {
  const code = crypto.randomBytes(32).toString('hex');
  exchangeCodes.set(code, {
    ...payload,
    expiresAt: Date.now() + 2 * 60 * 1000,
  });
  return code;
};

const consumeExchangeCode = (code) => {
  if (!code || typeof code !== 'string') return null;
  const entry = exchangeCodes.get(code);
  if (!entry) return null;
  exchangeCodes.delete(code);
  if (entry.expiresAt <= Date.now()) return null;
  return entry;
};

const getConfiguredProviders = () => ({
  google: Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET),
  apple: Boolean(
    process.env.APPLE_CLIENT_ID &&
    process.env.APPLE_TEAM_ID &&
    process.env.APPLE_KEY_ID &&
    process.env.APPLE_PRIVATE_KEY
  ),
  facebook: Boolean(process.env.FACEBOOK_APP_ID && process.env.FACEBOOK_APP_SECRET),
});

const getFrontendUrl = (req) => {
  if (process.env.FRONTEND_URL) {
    return process.env.FRONTEND_URL.replace(/\/+$/, '');
  }
  const proto = req.headers['x-forwarded-proto'] || req.protocol || 'http';
  const host = req.headers['x-forwarded-host'] || req.get('host');
  // In local dev, Vite runs on 3000 while Express runs on 5001
  if (host && host.includes(':5001')) {
    return `${proto}://${host.replace(':5001', ':3000')}`;
  }
  return `${proto}://${host}`;
};

const getBackendBaseUrl = (req) => {
  if (process.env.BACKEND_URL) {
    return process.env.BACKEND_URL.replace(/\/+$/, '');
  }
  const proto = req.headers['x-forwarded-proto'] || req.protocol || 'http';
  const host = req.headers['x-forwarded-host'] || req.get('host');
  return `${proto}://${host}`;
};

const getCallbackUrl = (provider, req) => {
  const envMap = {
    google: process.env.GOOGLE_CALLBACK_URL,
    apple: process.env.APPLE_CALLBACK_URL,
    facebook: process.env.FACEBOOK_CALLBACK_URL,
  };
  if (envMap[provider]) return envMap[provider];
  return `${getBackendBaseUrl(req)}/api/auth/oauth/${provider}/callback`;
};

const createStateToken = ({ provider, mode = 'login', redirectTo = '/dashboard' }) => {
  return jwt.sign(
    {
      provider,
      mode: mode === 'register' ? 'register' : 'login',
      redirectTo: redirectTo && redirectTo.startsWith('/') ? redirectTo : '/dashboard',
      nonce: crypto.randomBytes(16).toString('hex'),
    },
    getJwtSecret(),
    { expiresIn: '10m' }
  );
};

const verifyStateToken = (state, expectedProvider) => {
  if (!state) throw new Error('Missing OAuth state parameter');
  const decoded = jwt.verify(state, getJwtSecret());
  if (decoded.provider !== expectedProvider) {
    throw new Error('OAuth state provider mismatch');
  }
  return decoded;
};

// ---------------- GOOGLE OAUTH 2.0 ----------------
const getGoogleAuthUrl = ({ state, callbackUrl }) => {
  const params = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID,
    redirect_uri: callbackUrl,
    response_type: 'code',
    scope: 'openid email profile',
    state,
    access_type: 'offline',
    prompt: 'select_account',
  });
  return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
};

const exchangeGoogleCode = async ({ code, callbackUrl }) => {
  const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      code,
      client_id: process.env.GOOGLE_CLIENT_ID,
      client_secret: process.env.GOOGLE_CLIENT_SECRET,
      redirect_uri: callbackUrl,
      grant_type: 'authorization_code',
    }),
  });

  const tokenData = await tokenRes.json();
  if (!tokenRes.ok || !tokenData.access_token) {
    throw new Error(tokenData.error_description || tokenData.error || 'Failed to exchange Google authorization code');
  }

  const profileRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
    headers: { Authorization: `Bearer ${tokenData.access_token}` },
  });
  const profile = await profileRes.json();
  if (!profileRes.ok || !profile.sub) {
    throw new Error('Failed to fetch Google user profile');
  }

  return {
    provider: 'google',
    providerId: String(profile.sub),
    email: profile.email || '',
    emailVerified: Boolean(profile.email_verified),
    name: profile.name || profile.given_name || 'Dabba Roti Customer',
    avatar: profile.picture || null,
  };
};

// ---------------- SIGN IN WITH APPLE ----------------
const getAppleAuthUrl = ({ state, callbackUrl }) => {
  const params = new URLSearchParams({
    client_id: process.env.APPLE_CLIENT_ID,
    redirect_uri: callbackUrl,
    response_type: 'code',
    response_mode: 'form_post',
    scope: 'name email',
    state,
  });
  return `https://appleid.apple.com/auth/authorize?${params.toString()}`;
};

const generateAppleClientSecret = () => {
  const privateKey = process.env.APPLE_PRIVATE_KEY.replace(/\\n/g, '\n');
  const now = Math.floor(Date.now() / 1000);
  return jwt.sign(
    {
      iss: process.env.APPLE_TEAM_ID,
      iat: now,
      exp: now + 300,
      aud: 'https://appleid.apple.com',
      sub: process.env.APPLE_CLIENT_ID,
    },
    privateKey,
    {
      algorithm: 'ES256',
      header: {
        kid: process.env.APPLE_KEY_ID,
        alg: 'ES256',
      },
    }
  );
};

const verifyAppleIdToken = async (idToken) => {
  const decodedHeader = jwt.decode(idToken, { complete: true });
  if (!decodedHeader || !decodedHeader.header || !decodedHeader.header.kid) {
    throw new Error('Invalid Apple ID token header');
  }

  const jwksRes = await fetch('https://appleid.apple.com/auth/keys');
  const jwks = await jwksRes.json();
  const key = (jwks.keys || []).find((k) => k.kid === decodedHeader.header.kid);
  if (!key) {
    throw new Error('Unable to find matching Apple public key');
  }

  const publicKey = crypto.createPublicKey({ key, format: 'jwk' });
  const payload = jwt.verify(idToken, publicKey, {
    algorithms: ['RS256'],
    issuer: 'https://appleid.apple.com',
    audience: process.env.APPLE_CLIENT_ID,
  });

  return payload;
};

const exchangeAppleCode = async ({ code, callbackUrl, userJson }) => {
  const clientSecret = generateAppleClientSecret();
  const tokenRes = await fetch('https://appleid.apple.com/auth/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: process.env.APPLE_CLIENT_ID,
      client_secret: clientSecret,
      code,
      grant_type: 'authorization_code',
      redirect_uri: callbackUrl,
    }),
  });

  const tokenData = await tokenRes.json();
  if (!tokenRes.ok || !tokenData.id_token) {
    throw new Error(tokenData.error_description || tokenData.error || 'Failed to exchange Apple authorization code');
  }

  const claims = await verifyAppleIdToken(tokenData.id_token);

  let parsedName = '';
  if (userJson) {
    try {
      const parsed = typeof userJson === 'string' ? JSON.parse(userJson) : userJson;
      const first = parsed?.name?.firstName || '';
      const last = parsed?.name?.lastName || '';
      parsedName = `${first} ${last}`.trim();
    } catch {
      parsedName = '';
    }
  }

  const email = claims.email || '';
  const fallbackName = email ? email.split('@')[0] : 'Apple User';

  return {
    provider: 'apple',
    providerId: String(claims.sub),
    email,
    emailVerified: claims.email_verified === true || claims.email_verified === 'true',
    name: parsedName || fallbackName,
    avatar: null,
  };
};

// ---------------- FACEBOOK LOGIN (META OAUTH) ----------------
const getFacebookAuthUrl = ({ state, callbackUrl }) => {
  const params = new URLSearchParams({
    client_id: process.env.FACEBOOK_APP_ID,
    redirect_uri: callbackUrl,
    state,
    scope: 'email,public_profile',
    response_type: 'code',
  });
  return `https://www.facebook.com/v19.0/dialog/oauth?${params.toString()}`;
};

const exchangeFacebookCode = async ({ code, callbackUrl }) => {
  const tokenParams = new URLSearchParams({
    client_id: process.env.FACEBOOK_APP_ID,
    redirect_uri: callbackUrl,
    client_secret: process.env.FACEBOOK_APP_SECRET,
    code,
  });

  const tokenRes = await fetch(`https://graph.facebook.com/v19.0/oauth/access_token?${tokenParams.toString()}`);
  const tokenData = await tokenRes.json();
  if (!tokenRes.ok || !tokenData.access_token) {
    throw new Error(tokenData.error?.message || 'Failed to exchange Facebook authorization code');
  }

  const profileParams = new URLSearchParams({
    fields: 'id,name,email,picture.type(large)',
    access_token: tokenData.access_token,
  });
  const profileRes = await fetch(`https://graph.facebook.com/v19.0/me?${profileParams.toString()}`);
  const profile = await profileRes.json();
  if (!profileRes.ok || !profile.id) {
    throw new Error(profile.error?.message || 'Failed to fetch Facebook user profile');
  }

  return {
    provider: 'facebook',
    providerId: String(profile.id),
    email: profile.email || '',
    emailVerified: Boolean(profile.email),
    name: profile.name || 'Facebook User',
    avatar: profile.picture?.data?.url || null,
  };
};

// ---------------- USER ACCOUNT LINKING & CREATION ----------------
const findOrCreateSocialUser = async ({ provider, providerId, email, emailVerified, name, avatar }) => {
  const providerColumnMap = {
    google: 'googleId',
    apple: 'appleId',
    facebook: 'facebookId',
  };
  const providerCol = providerColumnMap[provider];
  if (!providerCol) {
    throw new Error(`Unsupported OAuth provider: ${provider}`);
  }

  // 1. Try finding existing user by provider-specific ID
  let user = await User.findOne({ where: { [providerCol]: providerId } });

  // 2. If not found, try finding by verified email for secure automatic account linking
  const normalizedEmail = email ? email.toLowerCase().trim() : '';
  if (!user && normalizedEmail) {
    const existingByEmail = await User.findOne({ where: { email: normalizedEmail } });
    if (existingByEmail) {
      if (!emailVerified) {
        throw new Error('An account with this email already exists, but the social provider did not verify your email. Please sign in with your password.');
      }
      if (existingByEmail[providerCol] && existingByEmail[providerCol] !== providerId) {
        throw new Error(`This email is already linked to a different ${provider} account.`);
      }
      // Link social provider to existing account without touching password
      existingByEmail[providerCol] = providerId;
      if (!existingByEmail.avatar && avatar) {
        existingByEmail.avatar = avatar;
      }
      await existingByEmail.save();
      user = existingByEmail;
    }
  }

  // 3. Create new customer account if not found (never store a password for social auth)
  let isNewUser = false;
  if (!user) {
    if (!normalizedEmail) {
      throw new Error(`Your ${provider} account did not share an email address. Please allow email access or register using email.`);
    }

    user = await User.create({
      name: name || 'Dabba Roti Customer',
      email: normalizedEmail,
      password: null,
      phone: '',
      role: 'customer',
      authProvider: provider,
      providerId,
      [providerCol]: providerId,
      avatar: avatar || null,
      addresses: [],
    });
    isNewUser = true;

    await notifyAdmins({
      type: 'registration',
      title: 'New Customer Registered',
      message: `${user.name} (${user.email}) registered via ${provider.charAt(0).toUpperCase() + provider.slice(1)}.`,
      metadata: { customerId: user.id, email: user.email, provider },
    });

    await notifyUser(user.id, {
      type: 'registration',
      title: 'Welcome to Dabba Roti!',
      message: `Namaste ${user.name}! Your account is active. Explore our weekly and monthly home-style tiffin plans.`,
      metadata: { customerId: user.id, provider },
    });
  }

  return { user, isNewUser };
};

module.exports = {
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
};
