# Sterling Grace Cleaning Services: Website

Next.js 16 (App Router) + TypeScript + Tailwind CSS v4 + MongoDB Atlas (Mongoose) + Framer Motion.

## 1. Local setup
```bash
npm install --legacy-peer-deps
cp .env.example .env.local      # fill in the values
npm run seed                    # services, page content, settings (safe to re-run)
npm run create-admin            # creates admin from ADMIN_EMAIL / ADMIN_INITIAL_PASSWORD
npm run dev                     # http://localhost:3000, admin at /admin
```
`npm run seed` and `npm run create-admin` read `.env`. Copy `.env.local` to `.env` first, or export the variables.

## 2. Environment variables
| Name | Purpose |
|---|---|
| `MONGODB_URI` | MongoDB Atlas connection string |
| `AUTH_SECRET` | 32+ random characters. Used to hash session tokens |
| `NEXT_PUBLIC_SITE_URL` | Final site URL (canonical links, sitemap, structured data) |
| `ADMIN_EMAIL`, `ADMIN_INITIAL_PASSWORD` | Used only by `create-admin`. Remove the password once setup is done |

Never commit real credentials. `.env*` is git-ignored except `.env.example`.

## 3. MongoDB Atlas
1. Create a cluster, a database user, and allow network access (for Vercel, use `0.0.0.0/0`, or use Atlas's Vercel integration).
2. Copy the driver connection string into `MONGODB_URI`. Include a database name, e.g. `/sterling-grace`.
3. Run `npm run seed` to create indexes, including the session TTL index and the unique slug, reference and upload indexes.

## 4. Commands
| Command | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm run lint` / `npm run typecheck` / `npm test` | Quality checks (Vitest: validation, auth/CSRF, rate limit, upload safety) |
| `npm run build` && `npm start` | Production build and serve |
| `npm run check` | All of the above |

## 5. Deploy to Vercel
1. Push to GitHub and import the repo in Vercel.
2. Add `MONGODB_URI`, `AUTH_SECRET`, `NEXT_PUBLIC_SITE_URL` in Project > Settings > Environment Variables.
3. Install command: `npm install --legacy-peer-deps`. Deploy.
4. Run `npm run seed` and `npm run create-admin` once from your machine against the production database.

The site still renders without a database (it falls back to the default content), but forms and admin need MongoDB.

## 6. Replacing images
- **Through the admin (recommended):** Admin > Website Content (hero, about, CTA images), Services (each service image), Gallery, Settings (logos, share image). Uploads are stored in MongoDB, so they survive redeployments. They are compressed in the browser before upload, and old files are deleted once nothing references them.
- **Bundled defaults:** replace files in `public/images/**` with the same names. The hero and about photos are cropped from the client reference design. Service and gallery placeholders are temporary Unsplash photos defined in `src/config/site.ts`. Replace them with approved client photography before launch.

## 7. Managing bookings
Admin > Bookings: search, filter by status, service or date, open a request to call the customer, add internal notes, **Confirm**, set a rescheduled date and time, **Mark Completed**, **Cancel**, or delete it. New requests always start as *Pending* and are not confirmed until staff update them.
Reviews submitted on the website are *pending* and stay hidden until approved in Admin > Testimonials.

## 8. Content to confirm with the client before launch
- Service list and descriptions (proposed, editable in Admin > Services)
- Email, address, business hours, social links (hidden until set in Admin > Settings)
- Approved team photography to replace stock placeholders
