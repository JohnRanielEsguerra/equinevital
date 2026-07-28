# EquineVital deployment

Vercel serves the static `dist/` build and deploys `api/contact.js` as the
`/api/contact` serverless function. Email delivery remains intentionally
disabled until all three required email values are configured.

## Required configuration

1. Create or select a Resend account.
2. Verify the sender domain in Resend.
3. Set these server-only environment variables:
   - `CONTACT_RECIPIENT_EMAIL` to the destination mailbox.
   - `CONTACT_FROM_EMAIL` to an address on the verified sender domain.
   - `RESEND_API_KEY` to a restricted Resend API key.
4. Deploy with Vercel.

Contact rate limiting is bounded in memory and is best-effort per warm
serverless instance. It is not complete anti-spam protection across instances.

## Release checks

Run:

```text
npm.cmd run build
npm.cmd run lint
npm.cmd run typecheck
npm.cmd test
npm.cmd run test:contact
```

Then submit non-personal test data through the deployed form and confirm both
the Resend acceptance log and delivery to the configured recipient.
Do not report delivery as verified until one of those checks succeeds.
