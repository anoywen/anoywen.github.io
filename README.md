# MotoParts Hub — Motorcycle Parts Marketplace (Philippines)

MotoParts Hub is a full-stack peer-to-peer motorcycle parts marketplace built for riders and mechanics in the Philippines (priced in PHP ₱). Every registered account can both **buy** parts and **sell** parts.

---

## Quick Start (Local Setup)

1. **Install dependencies**
   ```bash
   npm install
   ```
2. **Seed the SQLite database** (automatically runs on first boot, or reset anytime):
   ```bash
   npm run seed
   ```
3. **Run unit tests**
   ```bash
   npm test
   ```
4. **Start the full-stack app** (Express API + Vite React frontend on port 3000):
   ```bash
   npm run dev
   ```
   Open **http://localhost:3000** in your browser.

---

## Demo Account Logins

All 3 seeded demo users share the password **`demo1234`** (and have 1-click quick-fill buttons on the Sign In page):

| Role / Persona | Email | Password | What to test |
| :--- | :--- | :--- | :--- |
| **Juan Dela Cruz** (Manila) | `juan@motoparts.ph` | `demo1234` | Has delivered orders with 2 unreviewed items ready for "Write a review", plus a pending sold order (`NCY Motorsports N-20 Racing Drive Pulley Set`) to mark as Delivered |
| **Marco Santos** (Cebu) | `marco@motoparts.ph` | `demo1234` | Lists 31 parts across Taiwan, Malaysia, Thailand, Indonesia, and Philippines brands |
| **Carlo Mendoza** (QC) | `carlo@motoparts.ph` | `demo1234` | Lists 31 parts and can leave buyer reviews or sell new listings |

---

## Folder Structure

- `server.ts` — Express server entry point (mounts `/api/*`, `/uploads`, and Vite dev middleware on port 3000).
- `server/schema.sql` — SQLite schema defining all 13 relational tables (`users`, `categories`, `countries`, `brands`, `products`, `product_images`, `cart_items`, `orders`, `order_items`, `reviews`, `review_images`, `review_helpful_votes`, `review_reports`).
- `server/db.ts` — SQLite connection (`data/motoparts.db`), WAL mode, and `recalculateProductRating()`.
- `server/seed.ts` — Seeds 3 demo users, 9 categories, 5 directory origin countries (+ Unverified fallback), 19 verified Southeast Asian & Taiwanese brands, 93 motorcycle parts from `data/products.json`, sample orders, and 20 varied reviews.
- `server/seed_catalog.sql` — Standalone SQL seed script for `countries`, `brands`, `categories`, `products`, and `product_images` (`/uploads/seed/*.jpg`).
- `data/products.json` — Complete 93-part JSON catalog across 19 brands from the Southeast Asia & Taiwan Motorcycle Parts Directory with estimated PHP prices, variant specs, compatibility, confidence levels, and verification notes.
- `CATALOG_REVIEW.md` — Review table, 93-image preparation checklist, and directory mapping summary.
- `server/middleware/` — `auth.ts` (JWT bearer guard) and `upload.ts` (Multer JPG/PNG validation, 3 MB limit, `/uploads` storage).
- `server/routes/` — Modular REST endpoints for `auth`, `products` (including `/api/brands` and `/api/countries`), `cart`, `orders`, and `reviews`.
- `server/utils/marketplace.ts` & `marketplace.test.ts` — Pure validation, XSS escaping, rating breakdown, and unit tests.
- `src/` — React + Vite frontend (`context/AuthContext.tsx`, `components/`, `pages/`, `types.ts`, `utils/format.ts`).

---

## Plain-English Explanation of How Each Part Works

1. **Authentication (bcrypt + JWT)**: When you register or sign in, the backend hashes your password with `bcryptjs` and signs a JSON Web Token (JWT). The React app keeps the token in memory and sends it in the `Authorization: Bearer` header on protected requests.
2. **Product Catalog & Filtering**: The storefront queries `GET /api/products` with URL search parameters (`category`, `brand`, `country`, `q`, `condition`, `minPrice`, `maxPrice`, `minRating`, `sort`, `page`), so refreshing or sharing a filtered URL preserves your view.
3. **Cart & Stock Protection**: Cart items live in the SQLite `cart_items` table per user. The server refuses to let you add your own listing or exceed the seller's remaining stock.
4. **Atomic Checkout & Orders**: When you click **Place order**, `POST /api/orders` runs inside a SQLite transaction: it re-checks live stock, creates `orders` and `order_items`, deducts `products.stock`, and clears your cart—rolling everything back if any item runs out of stock.
5. **Image Uploads (Multer)**: Listing photos (up to 5) and review photos (up to 2) are checked for `.jpg`/`.png` MIME + extension and a 3 MB max size, then stored locally in `/uploads` (seeded catalog placeholders live in `/uploads/seed/`).
6. **Verified Reviews & Ratings**: Only buyers whose order status is `delivered` can submit a review (`POST /api/products/:id/reviews`). Every review creation, edit, or deletion triggers `recalculateProductRating()` so `avg_rating` and `review_count` stay accurate.

---

## 5 Questions Your Teacher Might Ask (with Answers)

1. **How do you prevent a user from reviewing a product they never bought?**
   > The frontend hides the review form unless eligible, and more importantly, the backend `POST /api/products/:id/reviews` endpoint queries the `orders` and `order_items` tables on the server to confirm the logged-in user has a `delivered` order containing that exact `product_id`, and `UNIQUE(user_id, product_id)` prevents duplicate reviews.
2. **What happens if two buyers try to check out the last item in stock at the same time?**
   > Checkout runs inside a synchronous SQLite transaction (`db.transaction`) using an atomic conditional update (`UPDATE products SET stock = stock - ? WHERE id = ? AND stock >= ?`). If `changes === 0`, the transaction throws and rolls back so stock can never go negative.
3. **How do you protect against SQL injection and Cross-Site Scripting (XSS)?**
   > Every SQLite query uses parameterized prepared statements (`?` placeholders) rather than string concatenation. User inputs like review comments are trimmed, length-capped, and angle-bracket escaped on the server, and React renders all strings through safe text bindings without `dangerouslySetInnerHTML`.
4. **Why store passwords with `bcrypt` instead of plain text or SHA-256?**
   > `bcrypt` automatically generates a unique random salt per password and uses an intentionally slow hashing cost factor, making rainbow-table and brute-force attacks impractical if the database file is leaked.
5. **How do you ensure a user can't edit or delete someone else's listing or review?**
   > Every `PUT`, `DELETE`, and status `PATCH` route runs `requireAuth` to verify the JWT first, then compares the record's `seller_id` or `user_id` in SQLite against `req.user.id`, returning HTTP `403 Forbidden` if they do not match.
