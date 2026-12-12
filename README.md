# NEXORA – Premium iPhone Storefront & Store Management System

**NEXORA** is a premium iPhone e-commerce storefront and store management system built using React and Vite. It provides a modern shopping experience for customers and a dedicated administration dashboard for managing products, inventory, orders, customers, sales and store operations.

The project demonstrates a complete frontend e-commerce workflow with interactive UI components, responsive layouts, animations, analytics and browser-based data persistence using LocalStorage.

---

## ✨ Key Highlights

- Premium, responsive iPhone shopping experience.
- Interactive product galleries with multiple viewing angles.
- Customer authentication and account management.
- Shopping cart and wishlist functionality.
- Simulated checkout and order tracking.
- Dedicated admin dashboard.
- Product and inventory management.
- Sales analytics and reporting.
- LocalStorage-based data persistence.
- Smooth animations and modern UI design.

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| React 18 | Frontend development |
| Vite 5 | Development server and build tool |
| JavaScript | Application logic |
| React Router DOM | Navigation and routing |
| Framer Motion | Animations and transitions |
| Context API | Global state management |
| LocalStorage | Browser-based data persistence |
| Lucide React | Icons |
| Recharts | Dashboard charts and analytics |
| CSS3 | Styling and responsive layouts |

## 🚀 Getting Started

### Prerequisites

- Node.js
- npm
- Git

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

### 2. Navigate to the Project Directory

```bash
cd NEXORA
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Start the Development Server

```bash
npm run dev
```

Open the local URL displayed in your terminal to access the application.

### 5. Build for Production

```bash
npm run build
```

To preview the production build:

```bash
npm run preview
```

---

## 🛍️ Customer Storefront Features

### Homepage
- Premium animated hero section.
- Featured iPhone collections.
- New Arrivals and Best Sellers.
- Special Offers and promotional sections.
- Product category navigation.
- Product comparison section.
- Accessories showcase.
- Why Shop With Us section.
- Customer testimonials.
- Newsletter subscription UI.

### Product Catalogue
- Product search.
- Price range filtering.
- Storage and colour filters.
- iPhone series filtering.
- Availability and condition filters.
- Discount filtering.
- Product sorting.

### Product Details
- Multiple product viewing angles.
- Interactive product image gallery.
- Full-screen image preview.
- Image zoom functionality.
- Colour and storage selection.
- Variant-based pricing.
- Delivery PIN code checker.
- Product comparison.
- Frequently Asked Questions.
- Customer reviews.

### Shopping Experience
- Shopping cart.
- Mini-cart drawer.
- Wishlist.
- Quick View modal.
- Guest-friendly shopping.
- Automatic cart and wishlist merging after login or registration.
- Simulated checkout.
- Multiple delivery options.
- Saved and new delivery addresses.
- Simulated payment methods.
- Order confirmation and success screen.

### Customer Account
- Customer registration and login.
- Profile management.
- Order history.
- Order tracking with seven progress stages.
- Order cancellation before dispatch.
- Return requests.
- Reordering.
- Loyalty points.
- Notifications.
- Password management.
- Printable A4 invoices.

---

## ⚙️ Admin Store Management Features

NEXORA includes a separate administration console for managing store operations.

### Dashboard & Analytics
- Real-time dashboard KPIs based on locally stored data.
- Daily, weekly, monthly and yearly sales analytics.
- Product and model performance charts.
- Storage-wise sales analysis.
- Order status distribution.

### Product Management
- Add new products.
- Edit existing products.
- Duplicate products.
- Delete products.
- Enable or disable products.
- Manage featured products.
- Upload custom product images.
- Image preview and missing-image detection.

### Inventory Management
- Stock management.
- Fictional IMEI and serial number registration.
- Available, sold and reserved stock tracking.
- Stock adjustment history.
- Duplicate IMEI prevention.
- IMEI assignment to orders.

### Order Management
- Complete order management workflow.
- Eleven order status stages.
- Delivery partner assignment.
- Return approval and rejection.
- CSV export.
- Customer order notifications.

### Customer Management
- Customer search.
- Customer spending history.
- Order history.
- Block and unblock customer accounts.

### Additional Administration
- Sales reports.
- GST and discount calculations.
- CSV report export.
- Coupon management.
- Category management.
- Employee directory.
- Store settings.
- Activity notifications.

---

## 🎟️ Demo Coupons

The application includes the following sample discount coupons:

| Coupon Code | Discount | Conditions |
|---|---|---|
| NEXORA5 | 5% OFF | No minimum order |
| IPHONE10 | 10% OFF | Minimum ₹75,000; maximum discount ₹15,000 |
| FLAT3000 | ₹3,000 OFF | Minimum ₹50,000 |

---

## 🏗️ Project Structure

```text
NEXORA/
│
├── public/
│   └── assets/
│       └── products/
│
├── src/
│   ├── config/
│   │   └── Store configuration
│   │
│   ├── components/
│   │   └── Reusable UI components
│   │
│   ├── context/
│   │   └── StoreContext.jsx
│   │
│   ├── data/
│   │   └── Product catalogue and seed data
│   │
│   ├── layouts/
│   │   ├── CustomerLayout.jsx
│   │   └── AdminLayout.jsx
│   │
│   ├── pages/
│   │   ├── Customer pages
│   │   └── admin/
│   │       └── Admin management pages
│   │
│   ├── styles/
│   │   ├── base.css
│   │   ├── store.css
│   │   ├── admin.css
│   │   └── upgrades.css
│   │
│   └── utils/
│       └── Formatting, validation and CSV utilities
│
├── package.json
├── index.html
└── README.md
```

---

## 💾 Data Persistence

NEXORA uses the browser's LocalStorage to maintain application data.

The application stores simulated information such as:

- Customer accounts.
- Product catalogue.
- Cart and wishlist items.
- Orders and order history.
- Inventory records.
- Store settings.
- Coupons and notifications.

Data remains available in the same browser until it is cleared or reset.

---

## ⚠️ Project Limitations

NEXORA is a **frontend-only portfolio demonstration project**.

- No real backend or database is connected.
- Authentication is simulated using browser-side storage.
- Passwords and account information are not protected by a production authentication server.
- UPI, Card, Net Banking and COD payments are simulated.
- IMEI and serial number records are fictional.
- Delivery tracking and notifications are simulated.
- Invoices are generated from locally stored information.

### Future Production Enhancements

For real-world deployment, the application can be extended with:

- Node.js and Express.js backend.
- PostgreSQL or MongoDB database.
- Secure server-side authentication using JWT or OAuth.
- Razorpay or Stripe payment gateway integration.
- Real inventory and order management APIs.
- Email and SMS notification services.
- Real delivery tracking integration.
- Cloud image storage.

---

## 🎯 Project Objective

The objective of NEXORA is to demonstrate practical frontend development skills through a complete e-commerce application.

It combines customer shopping functionality with administrative store management, providing hands-on experience in React development, component architecture, state management, routing, responsive UI design, data persistence and dashboard analytics.

## 👨‍💻 Author

**Kuppili Hemanth**
- LinkedIn: https://linkedin.com/in/kuppili-hemanth

---

⭐ If you find this project interesting, consider giving the repository a star!

**NEXORA – Experience Premium Shopping.**
