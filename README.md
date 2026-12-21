# Kashi Laundry Backend V1
1. Run `supabase/schema.sql` in Supabase SQL Editor.
2. Create one admin user in Authentication > Users.
3. Copy that user's UUID and run: `insert into public.admins(user_id) values ('UUID-HERE');`
4. Put Project URL and publishable key in both `supabase-config.js` files. Never use service_role/secret key.
5. Deploy `admin/` files to a public GitHub Pages repository.
6. Move the CONTENTS of `customer-app/` to the root of the existing SattvaLaundryApp repository (not the wrapper folder), preserving `www/` and `.github/workflows/`. Commit to main; Actions builds APK.

Security: public users can insert booking requests but cannot read orders. Only Auth users allowlisted in public.admins can read/update orders. No public sign-up. The database trigger calculates amounts from the catalog, rather than trusting the phone's price. Public inserts can still be spammed; add CAPTCHA/rate limiting or server-side intake before public advertising. Customer-side history remains device-local; customer login/tracking is a later milestone.
