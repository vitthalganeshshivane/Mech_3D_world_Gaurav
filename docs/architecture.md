# Mech3D World — System Architecture

## 1. Overview
Mech3D World is an enquiry-driven 3D printing and custom manufacturing platform. Unlike conventional direct-checkout e-commerce stores, customers browse products with transparent pricing, save wishlists and custom collections, build an enquiry cart or submit individual/custom 3D printing enquiries, and collaborate with the administrator through quotations, negotiated payment terms, production tracking, and delivery updates.

## 2. Inspection Findings
- **Workspace state**: Initialized in an empty workspace (`c:\Users\Dell\Desktop\Dev\projects\Gaurav\Mech3dWorld`).
- **Node.js / npm**: Node.js `v24.19.0`, npm `12.0.2`.
- **`design.md` status**: Not present in the workspace at inspection time. Per the master specification, a restrained, precision-engineering industrial visual system (clean slate/charcoal surfaces, crisp borders, high-contrast typography, and safety-amber/blueprint-blue accents) is used as a placeholder design language until `design.md` is supplied.
- **Unconfigured external credentials**: `MONGODB_URI`, `CLOUDINARY_*`, `JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and `VAPID_*` keys are not yet provisioned; `.env.example` files and strict startup validation checks will be provided.

## 3. High-Level Architecture
```
+-------------------------------------------------------------------+
|                        Frontend (React + Vite)                    |
|  - Public Storefront (Catalog, Product Detail, 3D Viewer, Custom) |
|  - Customer Dashboard (Cart, Wishlist, Collections, Enquiries)    |
|  - Admin Panel (Catalog, Uploads, Enquiries, Quotations, Prod.)   |
|  - Service Worker (Web Push Notifications)                        |
+---------------------------------+---------------------------------+
                                  | HTTPS / REST JSON (Axios + JWT)
                                  v
+-------------------------------------------------------------------+
|                     Backend (Node.js + Express)                   |
|  - Auth & RBAC Middleware (Customer vs Admin)                     |
|  - Validation (express-validator) & Security (Helmet, CORS, RL)   |
|  - Controllers & Services (Enquiry, Quotation, Push, Upload)      |
+-----------------+-------------------------------+-----------------+
                  |                               |
                  v                               v
+---------------------------------+ +-------------------------------+
|      MongoDB Atlas (Mongoose)   | |    Cloudinary (Media & CAD)   |
|  - Strict connection (no mock)  | |  - Product images & galleries |
|  - Snapshots for enquiries      | |  - STL / STEP / STP raw files |
+---------------------------------+ +-------------------------------+
```

## 4. Technology Stack
- **Frontend**: React.js (JSX only, no TypeScript), Vite, React Router DOM, Tailwind CSS, Axios, React Context, Lucide React, Three.js / React Three Fiber (`@react-three/fiber`, `@react-three/drei`).
- **Backend**: Node.js (`.js` only, no TypeScript), Express.js, Mongoose, `jsonwebtoken`, `bcryptjs`, `cloudinary`, `multer`, `express-validator`, `helmet`, `cors`, `express-rate-limit`, `web-push`.
- **Database**: MongoDB Atlas via `MONGODB_URI` (strict fail-fast if connection fails; no silent fallback to local/in-memory/mock data).

## 5. Key Architectural Decisions
1. **Strict Role Separation**: Separate `User` (customer) and `Admin` models and distinct JWT verification/authorization guards (`requireCustomer`, `requireAdmin`). No public admin registration.
2. **Bootstrap Admin**: Optional environment-driven initial admin creation (`ADMIN_EMAIL`, `ADMIN_PASSWORD`) hashed with `bcryptjs`, flagged with `mustChangePassword: true` on first login.
3. **Price & Product Snapshots**: Enquiries and quotations store immutable snapshots of product details, unit prices, and payment terms at submission/creation time so later product edits or archival do not corrupt historical records.
4. **Machine Build Volume Validation**: Initial machine limits are `X = 180 mm`, `Y = 180 mm`, `Z = null` (not yet provided). Products exceeding configured limits trigger an admin warning rather than hard rejection, supporting multi-part manufacturing.
5. **3D Model Strategy**:
   - **STL**: Client-side rendering using Three.js `STLLoader` with auto-centering, bounding-box camera framing, orbit/pan/zoom/reset controls, and resource cleanup.
   - **STEP / STP**: Stored securely as raw files on Cloudinary. Browser rendering requires conversion to GLB/mesh; any conversion pipeline will only be marked active after actual verification.
6. **Security**: Server-side price/total calculation, ownership checks on every customer resource, NoSQL injection sanitization, rate limiting on auth routes, and no secrets in frontend code.
