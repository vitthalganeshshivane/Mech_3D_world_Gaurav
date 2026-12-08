# Mech3D World

A full-stack, enquiry-driven 3D printing and custom manufacturing platform built with React (JavaScript/JSX), Node.js, Express, MongoDB Atlas, Cloudinary, and Three.js.

## Features
- **Public Website & Dynamic Catalogue**: Backend-filtered, sorted, and paginated product catalogue with actual INR pricing, category/subcategory navigation, material/colour/dimension filters, and URL-synced filter state.
- **Interactive 3D Model Viewer**: Client-side Three.js `STLLoader` viewer with orbit/pan/zoom/reset controls, wireframe toggle, and bounding-box camera framing. STEP/STP files are stored securely on Cloudinary as raw assets (browser preview for STEP/STP requires a separate GLB conversion pipeline).
- **Enquiry-Driven Business Workflow**: No automated payment checkout. Customers submit individual product enquiries, multi-product enquiry cart submissions, or text-based custom 3D printing enquiries (no customer 3D file uploads).
- **Customer Dashboard**: Profile & password management, saved delivery addresses, wishlist, custom collections, enquiry tracking, quotation acceptance/rejection, and product review submission.
- **Administrator Portal**: Protected admin authentication, dashboard analytics, full product/category/subcategory/material/colour CRUD, Cloudinary image & 3D model uploads, machine build-plate compatibility warnings (`X=180mm`, `Y=180mm`, configurable `Z`), enquiry status workflow, versioned quotations, product-specific & negotiated payment terms, production jobs, delivery tracking, review moderation, and website settings.
- **Notifications**: In-app notifications and Web Push notifications (Service Worker + VAPID).

## Technology Stack
- **Frontend**: React 18 (JSX), Vite, React Router DOM, Tailwind CSS, Axios, Lucide React, Three.js.
- **Backend**: Node.js, Express.js, Mongoose (MongoDB Atlas), JWT, `bcryptjs`, `cloudinary`, `multer`, `express-validator`, `helmet`, `cors`, `express-rate-limit`, `web-push`.

## Prerequisites
- Node.js `>= 20.0.0` and npm
- MongoDB Atlas cluster (`MONGODB_URI`)
- Cloudinary account (`CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`)

## Installation & Setup

### 1. Backend
```bash
cd backend
npm install
cp .env.example .env
```
Edit `backend/.env` and provide your real values for:
- `MONGODB_URI` (MongoDB Atlas connection string — the server intentionally fails fast if unreachable)
- `JWT_SECRET`
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
- `ADMIN_EMAIL` and `ADMIN_PASSWORD` (optional, for initial admin bootstrap; requires password change after first login)
- `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT` (generate with `npx web-push generate-vapid-keys`)

Run the backend:
```bash
npm run dev
```

### 2. Frontend
```bash
cd frontend
npm install
cp .env.example .env
```
Run the frontend:
```bash
npm run dev
```

## Testing & Production Build
- Run backend tests:
  ```bash
  cd backend
  npm test
  ```
- Build frontend for production:
  ```bash
  cd frontend
  npm run build
  ```

## Documentation
- [System Architecture](docs/architecture.md)
- [Database Schema](docs/database-schema.md)
- [REST API Documentation](docs/api-documentation.md)
- [Implementation Status](docs/implementation-status.md)
