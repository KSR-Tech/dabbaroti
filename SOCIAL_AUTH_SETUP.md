# Social Authentication Setup Guide (Google, Apple, Facebook)

Dabba Roti supports real OAuth 2.0 / OpenID Connect authentication for **Google**, **Apple**, and **Facebook** alongside traditional email/password login and registration.

## Environment Variables

Add the following variables to `server/.env` (or the root `.env`):

```env
FRONTEND_URL=http://localhost:3000
BACKEND_URL=http://localhost:5001
```

In production, set `FRONTEND_URL` and `BACKEND_URL` to your HTTPS domain (e.g., `https://www.dabbaroti.com`).

---

## 1. Google OAuth 2.0

1. Open [Google Cloud Console](https://console.cloud.google.com/apis/credentials).
2. Create an **OAuth 2.0 Client ID** (Application type: **Web application**).
3. Add the Authorized redirect URI:
   - Local: `http://localhost:5001/api/auth/oauth/google/callback`
   - Production: `https://your-domain.com/api/auth/oauth/google/callback`
4. Set in `server/.env`:
   ```env
   GOOGLE_CLIENT_ID=your_google_client_id
   GOOGLE_CLIENT_SECRET=your_google_client_secret
   ```

---

## 2. Sign in with Apple

1. In [Apple Developer](https://developer.apple.com/account/resources/identifiers/list), register a **Services ID** (this is your `APPLE_CLIENT_ID`).
2. Enable **Sign in with Apple** on the Services ID and configure the Return URL:
   - `https://your-domain.com/api/auth/oauth/apple/callback` (Apple requires HTTPS for callbacks).
3. Create a **Key** with Sign in with Apple enabled, note the **Key ID** (`APPLE_KEY_ID`), your **Team ID** (`APPLE_TEAM_ID`), and download the `.p8` private key.
4. Set in `server/.env` (replace newlines in the `.p8` key with `\n`):
   ```env
   APPLE_CLIENT_ID=com.dabbaroti.web
   APPLE_TEAM_ID=YOUR_TEAM_ID
   APPLE_KEY_ID=YOUR_KEY_ID
   APPLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----"
   ```

---

## 3. Facebook Login (Meta OAuth)

1. Open [Meta for Developers](https://developers.facebook.com/apps/) and create an app with **Facebook Login**.
2. In **Facebook Login > Settings**, add the Valid OAuth Redirect URI:
   - Local: `http://localhost:5001/api/auth/oauth/facebook/callback`
   - Production: `https://your-domain.com/api/auth/oauth/facebook/callback`
3. Copy your **App ID** and **App Secret** into `server/.env`:
   ```env
   FACEBOOK_APP_ID=your_facebook_app_id
   FACEBOOK_APP_SECRET=your_facebook_app_secret
   ```

---

## Security & Account Linking Behavior

- **No Social Passwords Stored:** Users created via Google, Apple, or Facebook have `password: null` in the database.
- **Automatic Account Linking:** When a social provider returns a verified email matching an existing Dabba Roti account, the provider ID (`googleId`, `appleId`, or `facebookId`) is securely linked to that account without overwriting any existing password.
- **One-Time Exchange Code:** After the OAuth callback succeeds, the server issues a short-lived one-time code (2-minute TTL) so JWT tokens are never exposed in browser URLs.
