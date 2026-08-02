# EquineVital deployment

Vercel serves the static `dist/` build and deploys `api/contact.js` as the domain-independent `/api/contact` serverless function. Email is sent server-side through the official EquineVital mailbox provider using Nodemailer and SMTP.

## Required SMTP configuration

Ask the official email provider for:

- SMTP hostname
- SMTP port
- Whether the port requires implicit TLS (`true` for the usual port 465 configuration; `false` for the usual STARTTLS port 587 configuration)
- Official mailbox SMTP username
- SMTP password or provider-issued app password
- The official destination inbox
- A permitted sender address for that authenticated mailbox

In Vercel, open **Project → Settings → Environment Variables** and add:

- `SMTP_HOST`
- `SMTP_PORT`
- `SMTP_SECURE`
- `SMTP_USER`
- `SMTP_PASS`
- `CONTACT_TO_EMAIL`
- `CONTACT_FROM_EMAIL`

Apply them to **Production**, and optionally **Preview** and **Development**, then redeploy. Use `SMTP_PORT=587` with `SMTP_SECURE=false`, or `SMTP_PORT=465` with `SMTP_SECURE=true`, according to the provider. Do not guess these values.

The visitor address is used only as `Reply-To`; `From` always uses `CONTACT_FROM_EMAIL`. Secrets must never use a public/browser-prefixed environment variable.

## Verification

Run `npm test`, `npm run lint`, `npm run typecheck`, `npm run build`, `npm run check:dist`, and `npx playwright test`. Automated tests mock Nodemailer and never send real email. After deployment, submit non-personal test data and confirm receipt in `CONTACT_TO_EMAIL`. `transporter.verify()` may be used temporarily while diagnosing provider settings, but is intentionally not run on every production request.
