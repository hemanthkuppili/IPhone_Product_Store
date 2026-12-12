<<<<<<< HEAD
# NEXORA — Premium iPhone Storefront & Store Management System

NEXORA is a complete frontend React + Vite e-commerce storefront and store administration console built as an interactive portfolio demonstration. It persists state locally in browser `LocalStorage` without a backend or database.

## Tech Stack
- React 18 + Vite 5
- React Router DOM v6
- Framer Motion (UI animations, page transitions, confetti, drawers, parallax)
- Lucide React icons
- Recharts (interactive revenue, model, storage & status charts)
- Context API + LocalStorage persistence

## Installation & Running Locally
```bash
npm install
npm run dev
```

Build for production:
```bash
npm run build
npm run preview
```

## Demo Accounts
Configured in `src/config/storeConfig.js`:

- **Customer Demo:** `demo@nexora.test` / `demo123`
- **Store Admin Demo:** `admin@nexora.test` / `admin123`

You can also register new customer accounts or reset a demo password via the Forgot Password simulation.

## Demo Coupons
- `NEXORA5` — 5% off (no minimum order)
- `IPHONE10` — 10% off (min order ₹75,000, max discount ₹15,000)
- `FLAT3000` — ₹3,000 flat off (min order ₹50,000)

## Implemented Features
### Customer Storefront
- Animated hero with model & finish switching, scroll progress indicator, showcase tabs (Featured, New Arrivals, Best Sellers, Special Offers), category cards, comparison banner, accessories, Why Shop With Us, customer reviews, newsletter, and footer.
- Shop page with search, price range, storage, colour, series, availability, condition (New / Refurbished / Used), discount filter, and sorting.
- Product Details page with studio photography across angles (Back, Front, Side, Camera, 360°), hover zoom, full-screen preview, colour & storage variant pricing, PIN delivery check, inline quick comparison, FAQs, and customer review submission.
- Guest-friendly Cart, Mini-Cart Drawer, Quick View Modal, and Wishlist with automatic cart & wishlist merging upon login/registration.
- Checkout simulation (saved/new addresses, delivery options, gift message, order notes, simulated UPI/Card/Net Banking/COD, duplicate-order guard, payment animation) and celebratory Order Success screen with confetti.
- Customer Profile & Order Tracking (7-stage order progress, cancellation before dispatch, return requests, reorder, loyalty points, notifications, profile avatar & password change, printable A4 invoices).
- About Us brand story page and Contact Us page.

### Admin Store Management
- Separate Admin Login and collapsible sidebar dashboard with real-time KPIs and Recharts analytics (Daily, Weekly, Monthly, Yearly, Model, Storage, Status Distribution).
- Product CRUD (Add, Edit, Duplicate, Delete, Enable/Disable, Featured toggle, custom image upload & preview, missing-image detector).
- Inventory & Fictional IMEI/Serial Register (available/sold/reserved tracking, stock adjustment history, duplicate IMEI prevention, assigning fictional IMEIs to orders).
- Order Management (full 11-status workflow, delivery partner assignment, return approval/rejection, CSV export, automatic customer notifications).
- Customer Management (search, spending & order history, block/unblock accounts).
- Sales Reports (filters, GST/discount totals, CSV export, print), Coupons, Categories (reorder/rename/add/remove), Employees Directory, Store Settings, and Activity Notifications.

## Portfolio & Production Limitations
This is a **frontend-only portfolio project**:
- **No real payments are processed** (UPI/Card/Net Banking/COD are simulated).
- **Authentication, passwords, IMEIs, invoices, notifications, emails, and delivery tracking** are browser-local simulations (`nx_*` LocalStorage keys).
- For production deployment, a real backend API (e.g., Node/PostgreSQL), server-side JWT/OAuth authentication, PCI-compliant payment gateway (Razorpay/Stripe), server-validated inventory transactions, and real transactional email/SMS services are required.

## Folder Structure
- `src/config/` — centralized branding, demo credentials, status flows & payment options
- `src/utils/` — formatting, CSV export, and form/password validators
- `src/data/` — product catalogue, verified image mappings, seed orders & records
- `src/context/` — `StoreContext.jsx` shared state and LocalStorage persistence
- `src/components/` — reusable UI, Hero, ProductCard, ProductGallery, CartDrawer, AuthModal, ErrorBoundary
- `src/layouts/` — `CustomerLayout.jsx` and `AdminLayout.jsx`
- `src/pages/` — Customer pages and `src/pages/admin/` management console pages
- `src/styles/` — `base.css`, `store.css`, `admin.css`, `upgrades.css`
=======
# IPhone_Product_Store
>>>>>>> 0b5521ce5449841130ade1e3f445edf575c2da49
