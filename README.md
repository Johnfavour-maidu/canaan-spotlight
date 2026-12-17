# Canaan Spotlight
 
The default deployment is a non-commercial demo. It accepts no payments or real submissions. Keep ENABLE_PAID_ADVERTS unset on Hobby. The following service setup applies only on commercial-eligible hosting with ENABLE_PAID_ADVERTS=true.

## Local preview

Use Node 24 and npm ci, then npm run dev. With no credentials, demo content is visible and submissions are disabled. For production checks run npm run build and npm start -- -H 127.0.0.1 -p 3001. In another terminal run node test.mjs on Linux and node dbtest.mjs for the local PostgreSQL test.

## Connect services

1. Use a new Supabase project. Run schema.sql once in SQL Editor. It creates private storage, tables with row-level security and demo records. In Authentication create and confirm the admin user and disable public registrations. Use a strong unique password. Only the user ID configured as ADMIN_UUID can access moderation.
2. Use a commercial-eligible Vercel team. Import the private GitHub repository as Next.js with main as production. Set variables from .env.example in project settings before launch. SUPABASE_URL is the project URL. SUPABASE_ANON_KEY and SUPABASE_SERVICE_ROLE_KEY are the corresponding Supabase API keys. Keep all keys server-side. Never send them in chat or commit them. Use separate test infrastructure for previews.
3. Set SITE_URL to the public HTTPS origin and PAYSTACK_SECRET_KEY to a test secret only. Redeploy after changes. The checkout returns to Advertise. Click Verify to confirm the reference, test status, currency, amount and email on the server. A test receipt never satisfies the real payment requirement. Live Paystack is intentionally disabled.
4. Check the legal drafts, bank instructions, team, sample profiles and email in settings.mjs. Review the generated campus illustration and sample photography before launch. Photos for sample listings are from Unsplash. Replace them when adding real adverts.
5. Test an unpaid submission, bad and valid uploads, receipt privacy, login, rejection, approval, expiration, renewal and test checkout on a protected staging deployment before accepting customer information.

## Operations

Open /admin and sign in. Expand a listing, review content and compare the receipt with actual deposits. Mark real payment received, select approved and save. A blank expiry starts a 30-day period on first approval. Use Feature to display the listing on Home. To renew, verify the owner and fresh payment, then extend expiry by 30 days from the later of today or the prior expiry. Dates use Lagos time. Renew on the public profile opens WhatsApp. After expiry the owner can contact the team directly. Reject hides a listing. Remove deletes its record and attempts to delete associated media. Periodically check private storage for orphaned replacements. Sample profiles are exempt from expiry and have no working contacts. Remove them before opening for business.

Expand Bank details, categories and team to enable bank transfer, rename or add categories and replace the four sample team entries. Uncheck Sample after replacing each. Counts represent events, not unique people. Admin sessions last up to 55 minutes. Signed image links last an hour. Refresh to renew image access.
