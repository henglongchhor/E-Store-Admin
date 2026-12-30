# E-Store Admin (`estore-admin`)

React + TypeScript + Vite administration portal for the E-Store backend (`https://estore-api-7oid.onrender.com`), secured with Cloud-IAM Keycloak (OAuth2 Authorization Code + PKCE, RS256 JWT).

## Configuration

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Default environment variables:

```env
VITE_API_BASE_URL=https://estore-api-7oid.onrender.com
VITE_KEYCLOAK_URL=https://lemur-8.cloud-iam.com
VITE_KEYCLOAK_REALM=estore-keycloak-longchhor
VITE_KEYCLOAK_CLIENT_ID=estore-admin
VITE_KEYCLOAK_AUDIENCE=estore-api
```

> **Note on Cloud-IAM Keycloak URL**: `src/auth/keycloak.ts` automatically appends `/auth` when needed so `keycloak-js` connects to the Cloud-IAM issuer `https://lemur-8.cloud-iam.com/auth/realms/estore-keycloak-longchhor`.

## Local Development

```bash
npm install
npm run dev
```

Build and lint:

```bash
npm run build
npm run lint
```

## Authentication & Security Flow

- **Login-only**: No self-registration route or button exists in the admin app. Unauthenticated users are automatically redirected to Keycloak via `onLoad: 'login-required'` with PKCE (`S256`).
- **In-memory tokens & proactive refresh**: Tokens are managed in memory by `keycloak-js` and React context (not `localStorage`) and automatically refreshed with `updateToken(30)` before expiry.
- **401 retry & redirect**: `src/services/apiClient.ts` attaches `Authorization: Bearer <token>` on every API request. On `401 Unauthorized`, it forces one token refresh and retries the request once; if still unauthorized, it redirects to Keycloak login.
- **Role enforcement**: `ProtectedRoute.tsx` requires the `ADMIN` role from `realm_access.roles` or `resource_access['estore-api'].roles`. Authenticated users without `ADMIN` see `AccessDenied` with a logout button and cannot access `/dashboard`, `/categories`, `/products`, or `/orders`.
- **Logout**: Calls `keycloak.logout({ redirectUri: window.location.origin })`.

## Keycloak Admin Console Checklist

Before signing in locally or in production, configure the Keycloak realm **`estore-keycloak-longchhor`** at `https://lemur-8.cloud-iam.com`:

1. **Create public client `estore-admin`**
   - Go to **Clients → Create client**.
   - **Client type**: `OpenID Connect`
   - **Client ID**: `estore-admin`
   - **Client authentication**: `Off` (public client, no client secret)
   - **Standard flow**: `On` (Authorization Code + PKCE)
   - **Direct access grants**: `Off` (recommended for browser SPA)

2. **Configure Redirect URIs & Web Origins**
   - **Valid redirect URIs**:
     - `http://localhost:5173/*`
     - Add your production domain later (e.g. `https://admin.yourdomain.com/*`)
   - **Valid post logout redirect URIs**:
     - `http://localhost:5173/*`
     - Add your production domain later (e.g. `https://admin.yourdomain.com/*`)
   - **Web origins**:
     - `http://localhost:5173`
     - Add your production domain later (e.g. `https://admin.yourdomain.com`)

3. **Add Audience Mapper (`estore-api-audience`)**
   - Open client **`estore-admin`** → **Client scopes** → click **`estore-admin-dedicated`** → **Add mapper → By configuration → Audience**.
   - **Name**: `estore-api-audience`
   - **Included Custom Audience**: `estore-api`
   - **Add to ID token**: `Off`
   - **Add to access token**: `On`
   - Save. This ensures the RS256 access token includes `"aud": "estore-api"` required by `estore-api`.

4. **Disable Self-Registration / Restrict `ADMIN` Role**
   - Go to **Realm settings → Login** and keep **User registration** set to **`Off`** (or if customers self-register in the same realm, ensure `ADMIN` is **never** assigned as a default role).
   - Assign the `ADMIN` role only to authorized administrator accounts (via **Realm roles** or client `estore-api` roles).
