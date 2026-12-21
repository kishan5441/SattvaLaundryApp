# Android-only deployment
## Supabase
1. Open https://supabase.com/dashboard; create a project and wait until ready.
2. SQL Editor > New query: paste `supabase/schema.sql`, Run.
3. Authentication > Users > Add user: create your private admin email/password.
4. Copy that user's UUID. SQL Editor: `insert into public.admins(user_id) values ('PASTE-UUID');`
5. Project Settings > API Keys: copy Project URL and publishable key (or legacy anon key). Do NOT copy secret/service_role.
6. Edit both config files in ZIP: replace URL and key placeholders.

## Admin site
1. Create a PUBLIC GitHub repo named KashiLaundryAdmin.
2. Upload files inside `admin/` to repo root: index.html, style.css, admin.js, supabase-config.js.
3. Settings > Pages > Deploy from branch > main > /(root) > Save.
4. Open https://YOUR-USERNAME.github.io/KashiLaundryAdmin/ and sign in.

## Customer APK
1. In existing https://github.com/kishan544/SattvaLaundryApp, upload the CONTENTS of `customer-app/` to repository root (not the customer-app folder itself).
2. Replace existing package.json, capacitor.config.json, www/index.html, www/style.css, www/app.js; add www/supabase-config.js; add/replace .github/workflows/android-build.yml.
3. Commit to main. Actions builds `Kashi-Laundry-Backend-V1-APK`.
4. Download artifact ZIP, extract app-debug.apk and install.

## Verify
Submit test booking. Confirm it appears in Supabase Table Editor > orders and in Admin dashboard. Change status to accepted and save. The customer app does not yet display server-side status; that is a future customer-login/tracking milestone.
