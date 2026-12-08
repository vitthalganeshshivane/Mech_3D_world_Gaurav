# Mech3D World — REST API Documentation

Base URL: `/api`

Standard Response Envelope:
- Success: `{ "success": true, "message": "...", "data": ... }`
- Error: `{ "success": false, "message": "...", "errors": [...] }`

## 1. Health & Public Settings
- `GET /api/health` — Returns server & MongoDB connection status (`503` if DB disconnected).
- `GET /api/settings/public` — Returns public website settings (business name, WhatsApp number if configured, currency, machine X/Y/Z config, policies).
- `GET /api/seo/sitemap.xml` — Dynamic XML sitemap of public pages and published products.

## 2. Customer Authentication (`/api/auth`)
- `POST /api/auth/register` — Register customer (`fullName`, `email`, `mobile`, `password`, `confirmPassword`). Rate-limited.
- `POST /api/auth/login` — Customer login (`email`, `password`). Rate-limited.
- `GET /api/auth/me` — Get current customer profile (Customer Auth).
- `PUT /api/auth/profile` — Update `fullName`, `email`, `mobile` (Customer Auth).
- `PUT /api/auth/change-password` — Change password (`currentPassword`, `newPassword`, `confirmPassword`) (Customer Auth).

## 3. Admin Authentication (`/api/admin/auth`)
- `POST /api/admin/auth/login` — Admin login (`email`, `password`). Rate-limited.
- `GET /api/admin/auth/me` — Get current admin profile (Admin Auth).
- `PUT /api/admin/auth/change-password` — Change admin password & clear `mustChangePassword` flag (Admin Auth).

## 4. Catalog (Public & Admin)
- `GET /api/products` — List published products with pagination, search, category, subcategory, material, colour, price range, dimensions, customizable, featured, made-to-order, availability, and sorting.
- `GET /api/products/:slug` — Public product details + approved reviews + related products.
- `GET /api/categories` — List active categories (public) or all (`?includeAll=true` for Admin).
- `POST /api/categories` — Create category (Admin).
- `PUT /api/categories/:id` — Update category (Admin).
- `DELETE /api/categories/:id` — Archive/delete category if no active products reference it (Admin).
- `GET /api/subcategories` — List subcategories (filterable by `categoryId`).
- `POST/PUT/DELETE /api/subcategories/:id` — Admin CRUD.
- `GET /api/materials` | `POST/PUT/DELETE /api/materials/:id` — Public active list / Admin CRUD.
- `GET /api/colours` | `POST/PUT/DELETE /api/colours/:id` — Public active list / Admin CRUD.

## 5. Admin Products & Uploads (`/api/admin/products`, `/api/admin/uploads`)
- `GET /api/admin/products` — List all products (including drafts/archived) with search & filters (Admin).
- `GET /api/admin/products/:id` — Get product by ID for editing (Admin).
- `POST /api/admin/products` — Create product (Admin). Checks machine build-volume warnings.
- `PUT /api/admin/products/:id` — Update product (Admin). Validates price before publishing.
- `DELETE /api/admin/products/:id` — Soft-delete/archive product (Admin).
- `POST /api/admin/uploads/image` — Upload image to Cloudinary (`multipart/form-data`) (Admin).
- `POST /api/admin/uploads/model` — Upload STL / STEP / STP to Cloudinary as raw resource (Admin).
- `DELETE /api/admin/uploads/asset` — Delete Cloudinary asset by `publicId` & `resourceType` (Admin).

## 6. Customer Cart, Wishlist, Collections, Addresses
- `GET /api/cart` — Get customer cart with live product validation (Customer).
- `POST /api/cart/items` — Add/update product in cart (Customer).
- `PUT /api/cart/items/:itemId` — Update quantity/material/colour/notes (Customer).
- `DELETE /api/cart/items/:itemId` — Remove item from cart (Customer).
- `DELETE /api/cart` — Clear cart (Customer).
- `GET /api/wishlist` | `POST /api/wishlist/:productId` | `DELETE /api/wishlist/:productId` (Customer).
- `GET /api/collections` | `POST /api/collections` | `PUT /api/collections/:id` | `DELETE /api/collections/:id` (Customer).
- `POST /api/collections/:id/products/:productId` | `DELETE /api/collections/:id/products/:productId` (Customer).
- `GET /api/addresses` | `POST /api/addresses` | `PUT /api/addresses/:id` | `DELETE /api/addresses/:id` (Customer).

## 7. Enquiries, Quotations, Production & Delivery
- `POST /api/enquiries/individual` — Submit individual product enquiry (Customer).
- `POST /api/enquiries/cart` — Validate cart & submit multi-product enquiry, then clear cart (Customer).
- `POST /api/enquiries/custom` — Submit custom 3D printing enquiry (text specs only, no 3D file upload) (Customer).
- `GET /api/enquiries/my` — List customer's own enquiries (Customer).
- `GET /api/enquiries/my/:id` — Get customer's enquiry detail + quotation + production + delivery (Customer).
- `GET /api/admin/enquiries` — Filterable/paginated list of all enquiries (Admin).
- `GET /api/admin/enquiries/:id` — Full enquiry detail (Admin).
- `PUT /api/admin/enquiries/:id/status` — Update status + record history + trigger customer in-app & push notification (Admin).
- `PUT /api/admin/enquiries/:id/payment-terms` — Override/record payment terms for enquiry (Admin).
- `POST /api/quotations` — Create/revise quotation for enquiry (Admin).
- `PUT /api/quotations/:id/respond` — Customer explicit Accept/Reject quotation (Customer).
- `GET/POST/PUT /api/production` — Manage production jobs (Admin).
- `GET/POST/PUT /api/deliveries` — Manage delivery records (Admin).

## 8. Reviews, Notifications, Push & Admin Overview
- `GET /api/reviews/public` — Approved reviews (homepage/product) (Public).
- `POST /api/reviews` — Submit review (`Pending Approval`) (Customer).
- `GET /api/admin/reviews` | `PUT /api/admin/reviews/:id/moderate` | `DELETE /api/admin/reviews/:id` (Admin).
- `GET /api/notifications` | `PUT /api/notifications/:id/read` | `PUT /api/notifications/read-all` | `DELETE /api/notifications/:id` (Customer / Admin).
- `GET /api/push/vapid-public-key` | `POST /api/push/subscribe` | `POST /api/push/unsubscribe` (Customer / Admin).
- `GET /api/admin/dashboard` — Real DB-driven counts & recent activity (Admin).
- `GET /api/admin/customers` — List registered customers & enquiry counts (Admin).
- `PUT /api/admin/settings` — Update website settings & machine config (Admin).
