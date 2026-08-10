# Item Search Agent — chatbot with Microsoft sign-in

A Next.js app deployable on Vercel:

1. A visitor lands on `/` and sees a **sign-in gate** — no chat is visible
   yet.
2. Clicking "Sign in with Microsoft" redirects to the real Microsoft login
   page (`login.microsoftonline.com`), where the user enters their org
   credentials (MFA etc. handled entirely by Microsoft).
3. On success, NextAuth reads the user's name/email from their profile and
   creates a session. The app now renders the chat UI.
4. Every chat message hits `/api/chat`, which first checks the user has a
   valid session (401 if not), then calls your Azure AI Foundry Agent using
   a **separate, backend-only** service-principal token (client credentials
   flow) — the same app registration, used a different way. See
   `WHY_TWO_AUTH_FLOWS.md`-style note below if that seems odd.

## 1. Create the Entra ID app registration

Azure Portal → **Microsoft Entra ID** → **App registrations** → **New
registration**.

- **Redirect URI** (type: Web):
  `http://localhost:3000/api/auth/callback/azure-ad` for local dev, and add
  your Vercel URL later, e.g.
  `https://your-app.vercel.app/api/auth/callback/azure-ad`.
- **Certificates & secrets** → New client secret → copy the value
  immediately (shown once).
- **API permissions** → Add → Microsoft Graph → Delegated permissions →
  `openid`, `profile`, `email`, `User.Read` → **Grant admin consent**.
- On your **Foundry project** → Access control (IAM) → Add role assignment
  → give this app's service principal the **Azure AI Developer** role (or
  whatever role your Foundry setup requires).

## 2. Configure environment variables

Copy `.env.local.example` to `.env.local` and fill in the values (see
inline comments for where each one comes from). Add the same values in
**Vercel → Project → Settings → Environment Variables** before deploying.

Optionally set `ALLOWED_USERS` to restrict sign-in to specific people or an
entire email domain, even though everyone in the tenant can technically
authenticate.

## 3. Run locally

```bash
npm install
npm run dev
```

Visit `http://localhost:3000` — you should be redirected to sign in before
you can chat.

## 4. Deploy to Vercel

```bash
vercel deploy
```

Set the environment variables in the Vercel dashboard, and make sure
`NEXTAUTH_URL` matches your production URL and that URL's callback is added
as a redirect URI on the app registration.

## Notes on the Foundry REST calls

`lib/foundry.ts` talks to the Foundry Agents REST API directly (thread →
message → run → poll → read reply), which mirrors the OpenAI
Assistants-style API Foundry Agents is built on. Foundry Agent Service is a
newer, fast-moving product — **double-check the exact endpoint paths, the
`api-version` value, and response shapes against the current Microsoft
Learn docs** before relying on this in production; a minor version bump
could change field names.
