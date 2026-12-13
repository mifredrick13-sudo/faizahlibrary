# FAIZAH Digital Library — Expanded platform preview

A responsive Malawi-first digital library website starter.

## Project files

- `index.html` — website structure and page content
- `styles.css` — responsive design and visual identity
- `app.js` — sample catalogue, search, filters, local saved list, quiz, study helper and preview interactions
- `manifest.webmanifest` and `sw.js` — installable PWA foundation and static asset cache
- `assets/fdl-icon.svg` — app icon
- `privacy.html` and `terms.html` — preliminary policy pages
- `supabase/schema.sql` — initial database schema and row-level security foundation

## What works in this expanded preview

- Responsive homepage for mobile and desktop
- Education-level navigation
- Sample catalogue cards
- Search by title, class, level and subject
- Level and subject filters
- Login/register preview modal (not connected to authentication)
- Student centre with a saved-resource count stored locally on the current device
- Three-question interactive sample quiz with instant explanations
- Three original sample learning activities with print / save-as-PDF option
- Teacher resource suggestion form preview (does not send or upload data)
- Offline study-guidance helper with fixed topic suggestions (not a real AI service)
- Education news links to official sources
- Donation information requests via WhatsApp; no payment processing or public receiving details
- PWA manifest and service-worker foundation for installation on supported devices
- Preliminary privacy and terms pages
- Mobile navigation

The catalogue entries are demonstrations, not real downloadable textbooks. No copyrighted books are included. Only publish materials that are public domain, openly licensed, or explicitly authorised by the rights holder.

## Test locally

Open `index.html` in a modern browser. For best results, use a local static server or the Netlify deploy preview.

## Deploy to Netlify using GitHub

1. Create a new GitHub repository named `faizah-digital-library`.
2. Extract this ZIP on your device.
3. Open the extracted `faizah-digital-library` folder.
4. Upload the contents of that folder to the ROOT of the GitHub repository.
   - `index.html` must be at the repository root.
   - `styles.css` and `app.js` must be beside `index.html`.
   - The `supabase` folder must also be at the root.
   - Do not upload only the ZIP file.
   - Do not create an extra nested `faizah-digital-library/faizah-digital-library/` folder in the repository.
5. Commit the files to the main branch.
6. In Netlify choose **Add new site → Import an existing project**.
7. Connect GitHub and select `faizah-digital-library`.
8. Build command: leave blank.
9. Publish directory: `.` (a single dot).
10. Deploy the site.

This is a static site, so no build command is needed.

## Next production setup

### Supabase
1. Create a Supabase project.
2. Open SQL Editor.
3. Review and run `supabase/schema.sql`.
4. Configure storage buckets for approved book files and cover images.
5. Add strict staff/admin access policies before allowing uploads.
6. Connect Supabase Auth and database queries in the frontend only with the public anon/publishable key.
7. Never put the `service_role` key in browser code.

The current HTML preview does not yet connect to Supabase.

### Payments
Payments are not active. Before accepting payments, choose a supported provider, build a trusted server-side integration, verify provider webhooks and test refunds/failures. Never collect or store card numbers in this website.

### Malawi curriculum data
Confirm the current official class, subject, pathway and syllabus structure with the Malawi Institute of Education and relevant authorities before populating the production catalogue. Curriculum structures can change.

## Before public launch
- Upload only books owned by FAIZAH or covered by documented permission / redistribution licences.
- Contact details configured in the footer: fdigitallibrary@gmail.com, WhatsApp +265 992 214 400, and the supplied Facebook page link. Add privacy/terms pages before public launch.
- Configure account security, password reset and staff permissions.
- Test on Android, iPhone, tablet and desktop.
- Test accessibility, backups and recovery.


## Donations (prepared, not yet accepting payments)

The homepage includes a Support the Mission section with separate mobile-money and bank-transfer request links. It does not yet collect or process money. The buttons open WhatsApp so a donor can request verified payment instructions. Before publishing actual receiving details, confirm the account holder/organisation name, Airtel Money and TNM Mpamba merchant or receiving numbers, and bank name, account name, account number, branch and currency. Obtain consent before publishing any personal account or phone number.

For automated checkout, evaluate a Malawi payment provider such as PayChangu. Its help centre currently lists Airtel Money, TNM Mpamba and bank-transfer payment methods. Create and verify the merchant account, confirm eligibility for donation collection, current transaction and payout fees, settlement arrangements and refund/dispute handling directly with the provider. Only then add a hosted payment link or a secure server-side integration. Never put API secret keys in browser JavaScript or collect PINs, passwords, or card details on this static site. A payment success message must be based on the provider's verified server-side notification, not a browser redirect.


## Expanded platform features — important limitations

This ZIP is a feature-rich static website preview, not a fully connected production platform. Several features are demonstrations and must not be advertised as live services yet:

- **Student accounts:** login and registration are visual previews only. Connect and test Supabase Auth, email verification, password reset, user profiles and role-based access before creating real accounts.
- **Saved resources:** the current student-centre demo stores saved book IDs in the visitor's browser local storage. It does not sync across devices and can be cleared by the visitor.
- **Quizzes:** one sample science/maths quiz is interactive in the browser. It is not an official MANEB assessment and does not store scores in a student account.
- **Teacher portal:** the suggestion form is a front-end preview; it does not submit, upload or email anything. Add authenticated teacher roles, moderation, secure file storage, validation and malware scanning before accepting uploads.
- **Study materials:** the fractions, living-things and comprehension activities are original starter examples. They are not official past papers or approved curriculum materials.
- **Study assistant:** this is a deterministic offline study-guidance demo, not an AI model. A real AI tutor requires a secure server-side API integration, cost controls, abuse prevention, privacy notices and answer/source review. Never expose an AI provider secret key in browser JavaScript.
- **Education news:** links lead to official external sources; there is no automatic news feed or editorial CMS yet.
- **Donations:** the page only lets a donor request instructions through WhatsApp. It does not accept or process money. Bank and mobile-money details are intentionally not published. Activate payments only after dedicated organisational accounts and a verified payment provider are ready.
- **Mobile app:** the site has a PWA foundation and can be installable on supported browsers after HTTPS deployment. This is not a native Play Store or App Store app. Offline use is limited to cached site files; external books and resources still need internet access.
- **Privacy and terms:** the included pages are preliminary templates, not legal advice. Have them reviewed and expanded before enabling accounts, uploads, analytics, AI or payments.

## Before production launch

1. Connect Supabase Auth, database and storage; review every RLS policy and test with separate student, teacher and admin accounts.
2. Add a trusted admin invitation/role assignment process. Never allow users to make themselves administrators.
3. Create a moderation workflow for teacher submissions and copyright/licence checks for every resource.
4. Add a real CMS for education news and library records so ordinary content updates do not require code edits.
5. Connect a secure AI service only if budget and privacy controls are approved.
6. Verify donation accounts and payment provider eligibility; verify payments server-side.
7. Test the PWA installation, offline behaviour, accessibility, security, backups and mobile layouts.
8. Verify Malawi curriculum structures and examination classifications with MIE and MANEB before claiming official alignment.


## Connect Supabase authentication

1. In Supabase, open **Project Settings → API Keys** (or **Data API** for the Project URL). Copy the **Project URL** and the **Publishable key**. The older `anon` public key can also be used if that is what the project shows. Never use a `service_role` or secret key in a browser website.
2. Open `supabase-config.js` and replace `PASTE_YOUR_SUPABASE_PROJECT_URL_HERE` and `PASTE_YOUR_SUPABASE_PUBLISHABLE_KEY_HERE` with those two values. Keep the quotation marks.
3. Save the file and deploy the whole folder.
4. Test Create account with an email address you can access. If email confirmation is enabled in Supabase Authentication settings, open the confirmation email before signing in.

The login and registration form uses Supabase Auth. Registration sends the learner's full name as auth user metadata (`full_name`). A profile row is only created if the database has a suitable Auth-user trigger; verify this in the Supabase database before relying on profile features. This update does not yet connect catalogue favourites, reading progress, teacher submissions, donations, or payment processing to database tables.


## Admin-only book uploads (December 2026 update)

The site now includes an administrator workspace backed by the existing `public.resources` table. It supports PDF and optional cover uploads to the public `fdl-books` Supabase Storage bucket, metadata for education level/class/subject, draft/publish status, editing, unpublishing, and deleting book records. Published resources are read from Supabase and grouped into subject shelves.

### Required one-time Supabase setup

1. Confirm the owner has already created an account and signed in to FAIZAH at least once so a row exists in `public.profiles`.
2. Open `ADMIN_SETUP.sql` and replace `REPLACE_WITH_YOUR_LOGIN_EMAIL` with the email used for the FAIZAH login.
3. Run the complete SQL file in the Supabase SQL Editor. Check the update result: it should affect exactly one profile row.
4. Sign out and sign back in to FAIZAH. The **Admin library** link should appear only for a profile whose `role` is `admin`.
5. If the SQL reports that `profiles.role` or the `admin` role does not exist, stop and inspect the actual profile schema/role type before changing anything. Do not change policies or expose a service-role key.

The admin panel checks `profiles.role` in the browser, while the SQL policies enforce the same role on the database and Storage. Hiding the interface alone is not security. The `fdl-books` bucket is public for reading, but only authenticated admins can upload, update or delete objects after the SQL policies are installed.

### Upload workflow

Use Admin library → Upload a new book. Choose a PDF, title, education level and subject; select a class only for Primary or Secondary where applicable. Enter the licence/permission basis and attribution. Choose draft or publish. Only publish materials you own or have permission to redistribute. College and University resources are categorised by subject; Primary uses Standards 1–8 and Secondary uses Forms 1–4 when those class records exist in the database.

### Important implementation notes

- The website uses the existing `resources` columns: `title`, `description`, `resource_type`, `level_id`, `class_id`, `subject_id`, `author`, `publisher`, `cover_image_url`, `storage_path`, `license_name`, `license_url`, `attribution`, `status`, and `created_by`.
- The code assumes `profiles` contains `id` and `role`, and that `education_levels`, `subjects`, and `classes` have `id` plus `name` (and classes have a class name). These must match the actual database.
- Supabase Storage public URLs are used for the reader. The reader remains embedded in FAIZAH, but the PDF bytes are served by Supabase Storage.
- No admin account is hardcoded in frontend JavaScript. Never place a Supabase service-role/secret key in `supabase-config.js`.


## Current catalogue policy

The public book catalogue starts empty. No third-party textbooks are bundled or pre-listed as FAIZAH books. Only books uploaded and published by an authorised FDL administrator appear in the public catalogue. Before uploading, record the copyright owner, licence or written permission, and required attribution. External services used for site infrastructure (such as Supabase and its JavaScript CDN) are not book providers or content partners.


## Past papers and education news (added)

1. In Supabase run `admin_setup.sql` (if not done), then `supabase/past_papers_news_setup.sql`.
2. Deploy the whole folder (new file: `content-manager.js`).
3. Sign in as admin -> Admin library -> use the **Publish a past paper** and **Publish education news** forms. Tick *Publish immediately* (or use the Publish button in the list).
4. Published papers appear under **Past papers**, and news under **Education news**, for all visitors.

Past papers are stored in `public.resources` (`resource_type = 'past_paper'`, `exam_year`, `paper_type`); news in `public.posts` (`category`, `featured_image_url`).

## Author / teacher submissions (added)
Run `supabase/author_submissions_setup.sql` once. The "Share your book or resource" form (Teachers section) sends submissions to `public.author_submissions`. Visitors can only send; only admins can read them (Admin library -> Submissions). Approve a submission, then publish the file with the normal book / past paper forms.
