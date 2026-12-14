# IRONFORGE Gym — Full-Stack Gym & Fitness Website

A premium, dark, cinematic gym website with 20 working modules. This published build is a
**static front-end with a browser-based data layer** (localStorage) so every feature — auth,
bookings, payments, attendance, admin CRUD — works immediately in the preview with no server.

## Demo accounts
- Admin: `admin@ironforge.fit` / `Admin@123`
- Members: register freely on `register.html`.

## Modules
Home · About · Membership (4 plans) · Programs + detail pages · Trainers + booking · Class
booking (live capacity) · Weekly scheduler (CRUD) · Exercise library (search + 8 muscle-group
filters) · Nutrition plans · 5 fitness calculators (BMI, BMR, TDEE, body fat, protein) ·
Auth (register/login/logout/reset) · Member dashboard · Attendance check-in/out · Payments
(demo gateway, receipts, history) · Reviews with moderation · Blog + article pages · Contact
(saved to admin inbox) · FAQ · Notifications · Admin dashboard (stats, revenue chart, full CRUD,
review moderation, announcements).

## Data model (localStorage keys, prefixed `if_`)
users, plans, programs, trainers, exercises, classes, bookings, schedule, attendance,
payments, reviews, messages, notifications, blog, faqs, nutrition, facilities, session.
Relationships are by `id` (e.g. `bookings.userId → users.id`, `payments.planId → plans.id`).

## Going to production
1. **Backend:** replace `js/core.js` DB/Auth with a Node/Express or Next.js API using
   PostgreSQL (Supabase). Mirror the key names as tables; use prepared statements and
   server-side sessions/JWT; enforce role checks on every admin route.
2. **Payments:** create a Stripe account, set `STRIPE_SECRET_KEY` and `STRIPE_PUBLISHABLE_KEY`
   as environment variables, and swap the demo handler in `js/member.js` (page `payments`)
   for a Stripe Checkout redirect + webhook that activates membership on `checkout.session.completed`.
   No real payment is processed in this demo build — transactions are labelled "demo".
3. **Images:** every visual is an original SVG/CSS placeholder labelled "replace with photo".
   Drop real gym photography into an `images/` folder and swap the `.ph` blocks.

## Run locally
Open `index.html` in a browser, or serve the folder (`npx serve .`). Clear data via
DevTools → Application → Local Storage → delete `if_*` keys to re-seed.

Status: COMPLETED