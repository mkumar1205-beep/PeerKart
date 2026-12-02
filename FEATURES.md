# PeerKart — Complete Feature Inventory

**PeerKart** (also referenced in backend/API strings as **CampusMart**) is a full-stack, student-to-student campus e-commerce marketplace supporting **buying, selling, renting, and exchanging** products, along with **AI-assisted tools**, **real-time-style messaging**, **Razorpay online payments**, **Mapbox location picking**, **admin moderation**, and a **Capacitor Android mobile build**.

---

## 1. Platform Architecture & Tech Stack

- **Frontend:** React 19, Vite 8, Tailwind CSS v4, React Router v7, Axios, Lucide React icons, Mapbox GL (`mapbox-gl`).
- **Backend:** Node.js, Express 5, MongoDB with Mongoose 9, JWT authentication (`jsonwebtoken`), `bcryptjs` password hashing, `cookie-parser`, CORS.
- **Media & Communications:** Cloudinary (`cloudinary`) + Multer (`multer`) for image uploads, Nodemailer (`nodemailer`) for SMTP OTP emails.
- **Payments:** Razorpay (`razorpay`) for online checkout + Cash on Pickup option.
- **Mobile:** Capacitor 8 (`@capacitor/core`, `@capacitor/android`, `@capacitor/cli`) with Android project (`frontend/android`, app ID `com.peerkart.app`) and prebuilt `app-debug.apk`.

---

## 2. Authentication, User Accounts & Profiles

- **Student Registration & Login** (`/register`, `/login`, `POST /api/auth/register`, `POST /api/auth/login`):
  - Requires name, email, unique `studentId`, and password.
  - Supports college affiliation (defaults to `"Narula Institute of Technology"`), verification status (`isVerified`), and account active status (`isActive`).
- **Admin Login** (`/admin/login`, `POST /api/auth/admin-login`):
  - Dedicated admin authentication flow checking `role: "admin"`.
- **OTP-Based Password Recovery** (`/forgot-password`):
  - `POST /api/auth/forgot-password` — sends an OTP via SMTP (`Nodemailer`).
  - `POST /api/auth/verify-reset-otp` — verifies the reset OTP.
  - `POST /api/auth/reset-password` — resets the password.
- **User Profile Management** (`/profile`, `/profile/edit`, `GET /api/auth/me`, `PUT /api/auth/profile`):
  - View and update name, phone, bio (up to 250 chars), college, location text & coordinates (`lat`, `lng`), and profile image (uploaded via Multer).
- **Light / Dark Theme Toggle:**
  - Persistent `light` / `dark` theme preference stored in `localStorage` (`peerkart_theme`) and synced with Mapbox map styles.

---

## 3. Marketplace & Product Listings

- **Multi-Mode Listings:** Every product supports a `listingType` of **Sell**, **Rent**, or **Exchange**.
- **Product Categories:** `Books`, `Electronics`, `Cycles`, `Furniture`, `Clothing`, `Accessories`, `Sports`, `Notes`, and `Other`.
- **Product Conditions:** `New`, `Like New`, `Good`, `Fair`.
- **Browse & Filter Marketplace** (`/marketplace`, `GET /api/products`):
  - Filter by category, condition, listing type (`Sell` / `Rent` / `Exchange`), and keyword search.
  - Sort by Newest First, Oldest First, Price: Low to High, Price: High to Low, and Most Popular.
- **Product Details** (`/product/:id`, `GET /api/products/:id`):
  - Image gallery, seller info with verification badge, view counter (`views`), wishlist counter (`wishlistCount`), average rating & review count, pickup location, and contextual actions (Add to Cart, Request Rental, Propose Exchange, Chat with Seller, Report Listing).
- **Create & Manage Listings** (`/sell`, `/my-listings`, `POST /api/products`, `GET /api/products/my/listings`, `PUT /api/products/:id`, `DELETE /api/products/:id`):
  - Upload product images to Cloudinary (`POST /api/upload`).
  - Configure rental-specific parameters when listing for rent: `rentalPricePerDay`, `rentalDeposit`, `minimumRentalDays`, `maximumRentalDays`, and `rentalInstructions`.
  - Toggle availability or edit/delete own listings.
- **Interactive Location Picker (`LocationPicker.jsx`):**
  - Powered by Mapbox GL & Mapbox Geocoding API (restricted to India `country=IN`).
  - Supports address search autocomplete, interactive map pin placement, reverse geocoding, and current GPS location detection.

---

## 4. Shopping Cart, Checkout & Payments

- **Shopping Cart** (`/cart`):
  - `GET /api/cart`, `POST /api/cart`, `PUT /api/cart/item/:productId`, `DELETE /api/cart/item/:productId`, `DELETE /api/cart/clear`.
  - Add items, adjust quantities, remove items, or clear the cart.
- **Wishlist** (`/wishlist`):
  - `GET /api/wishlist`, `POST /api/wishlist`, `GET /api/wishlist/check/:productId`, `DELETE /api/wishlist/:productId`.
  - Save/unsave favorite listings and check wishlist status on product pages.
- **Checkout & Order Placement** (`/checkout`, `POST /api/orders`):
  - Select campus pickup location (with coordinates) and add order notes.
  - Supports two payment methods: **Cash on Pickup** and **Online**.
- **Razorpay Online Payment Integration:**
  - `POST /api/payments/create-order` — creates a Razorpay order for unpaid `Online` orders.
  - `POST /api/payments/verify` — verifies Razorpay signature (`razorpayOrderId`, `razorpayPaymentId`, `razorpaySignature`), marks order as `Paid`, records `paidAt`, clears cart, and sends notifications.
  - Dedicated `PaymentSuccess.jsx` and `PaymentFailure.jsx` views.

---

## 5. Order Management (Buyers & Sellers)

- **Buyer Orders** (`/orders`, `/orders/:id`, `GET /api/orders/my`, `GET /api/orders/:id`, `PUT /api/orders/:id/cancel`):
  - View order history, unique `orderNumber`, itemized breakdown, pickup location, payment status (`Pending`, `Paid`, `Failed`), and order status (`Placed`, `Confirmed`, `Ready for Pickup`, `Completed`, `Cancelled`).
  - Cancel eligible orders.
- **Seller Order Fulfillment** (`/seller-orders`, `GET /api/orders/seller`, `PUT /api/orders/seller/:id/status`):
  - View incoming orders for seller's products and update order status through the pickup lifecycle.

---

## 6. Campus Rental System

- **Availability Check** (`GET /api/rentals/availability/:id`):
  - Checks whether requested rental dates are available for a product.
- **Rental Requests & Lifecycle:**
  - `POST /api/rentals` — submit a rental request with `startDate`, `endDate`, pickup location, and message; calculates `rentalDays`, `dailyRate`, `rentalAmount`, `depositAmount`, and `totalAmount`.
  - **Renter View** (`/my-rentals`, `GET /api/rentals/my`, `PUT /api/rentals/:id/cancel`): Track rental status (`Pending`, `Approved`, `Rejected`, `Active`, `Returned`, `Cancelled`, `Completed`) and cancel pending requests.
  - **Owner View** (`/rental-requests`, `GET /api/rentals/received`):
    - `PUT /api/rentals/:id/approve` — approve request.
    - `PUT /api/rentals/:id/reject` — reject request.
    - `PUT /api/rentals/:id/start` — mark rental as active upon handoff.
    - `PUT /api/rentals/:id/return` — mark item as returned.

---

## 7. Peer-to-Peer Product Exchange

- **Propose & Manage Exchanges** (`/my-exchange-offers`, `/exchange-offers`):
  - `GET /api/exchange/my-products` — fetch user's own `Exchange`-type listings to offer in a trade.
  - `POST /api/exchange` — propose an exchange (`product`, `offeredProduct`, `message`).
  - `GET /api/exchange/my` — view sent exchange offers.
  - `GET /api/exchange/received` — view incoming exchange offers.
- **Negotiation & Counter-Offers:**
  - `PUT /api/exchange/:id/accept` — accept an offer.
  - `PUT /api/exchange/:id/reject` — reject an offer.
  - `PUT /api/exchange/:id/cancel` — cancel a sent offer.
  - `PUT /api/exchange/:id/counter` — seller proposes a `counterProduct` and `counterMessage` (sets status to `Countered`).
  - `PUT /api/exchange/:id/accept-counter` / `PUT /api/exchange/:id/reject-counter` — buyer accepts or rejects the counter-offer.

---

## 8. AI-Assisted Features (`/api/ai/*`)

> *Note: Implemented as deterministic, rule-based / heuristic services in `backend/services/` rather than trained ML models.*

1. **Smart Product Finder** (`POST /api/ai/search`, `aiSearchService.js`):
   - Parses natural-language student queries (e.g., `"cheap cycle under ₹3000 for rent"`) to extract **category**, **listingType** (`Sell`, `Rent`, `Exchange`), **maxPrice** (regex patterns for `under`, `below`, `less than`, `within`, `upto`, `budget`, `₹`), and cleaned search keywords.
   - Queries MongoDB with regex matching on `title` and `description`, with automatic fallback to category/type/price filters if keyword search returns 0 results.
2. **Fair Price Predictor** (`POST /api/ai/fair-price`, `aiPriceService.js`):
   - Evaluates listing price using condition multipliers (`New`, `Like New`, `Good`, `Fair`), category multipliers, description/title completeness bonus, and live PeerKart market averages from up to 30 similar available listings.
   - Returns rounded `fairPrice`, `priceRange` (`min`–`max`), `status` (`Very Competitive`, `Competitive`, `Fair Price`, `Slightly High`, `High`), percentage difference, and actionable pricing suggestion.
3. **Buy-vs-Rent Advisor** (`POST /api/ai/buy-vs-rent`, `aiBuyRentService.js`):
   - Compares total buy cost vs. total rent cost for a given `buyPrice`, `rentPerDay`, `durationDays`, optional `maintenanceCost`, and `rentalDeposit`.
   - Outputs `BUY`, `RENT`, or `EQUAL` recommendation, cost difference, and `breakEvenDays`.
4. **AI Exchange Matcher** (`/ai-exchange-matcher`, `POST /api/ai/exchange-matches`, `aiExchangeService.js`):
   - Scores candidate `Exchange` listings in the same category using weighted rules: **60% price similarity**, **30% condition similarity**, and **10% same-college bonus**.
   - Returns ranked matches (up to 20) with `matchScore` (0–100) and human-readable match reasons.

---

## 9. Communication, Reviews & Notifications

- **Buyer–Seller Chat** (`/chat`, `/api/chat/*`):
  - `GET /api/chat/conversations` & `POST /api/chat/conversations` — list or start product-scoped conversations between participants.
  - `GET /api/chat/conversations/:conversationId/messages` & `POST /api/chat/conversations/:conversationId/messages` — view and send messages (`text` up to 2000 chars) with `isRead` tracking.
- **In-App Notifications** (`/notifications`, Navbar bell dropdown, `/api/notifications/*`):
  - Categorized notifications (`order`, `payment`, `exchange`, `rental`, `message`, `review`, `system`, `security`) with deep links.
  - Mark single notification as read (`PUT /api/notifications/:id/read`), mark all as read (`PUT /api/notifications/read-all`), or delete (`DELETE /api/notifications/:id`).
- **Product Reviews & Ratings** (`ProductReviews.jsx`, `/api/reviews/*`):
  - View product reviews (`GET /api/reviews/product/:productId`), check review eligibility (`GET /api/reviews/eligibility/:productId`), and create/update/delete reviews (1–5 star rating, title, comment, `isVerifiedPurchase` flag).

---

## 10. Trust, Safety & Admin Moderation

- **User & Product Reporting** (`/api/reports/*`):
  - Submit reports (`POST /api/reports`) targeting a `Product`, `User`, `Order`, or `Message` with predefined reasons (`Fraud or Scam`, `Fake Product`, `Wrong Information`, `Prohibited Item`, `Inappropriate Content`, `Harassment`, `Spam`, `Payment Issue`, `Other`) and description.
  - Track own submitted reports (`GET /api/reports/my`).
- **Admin Dashboard** (`/admin/dashboard`, `GET /api/admin/dashboard`):
  - Platform-wide analytics: user counts (total, students, admins, verified, active, inactive), product counts, order counts (total, completed, pending, cancelled), and total revenue (paid online orders + completed Cash on Pickup orders).
- **Admin User Management** (`/admin/users`, `GET /api/admin/users`, `GET /api/admin/users/:id`):
  - Verify/unverify users and activate/deactivate user accounts (`PUT /api/admin/users/:id/verify`, `PUT /api/admin/users/:id/status`).
- **Admin Product Moderation** (`/admin/products`, `GET /api/products/admin/all`, `PUT /api/products/admin/:id`, `DELETE /api/products/admin/:id`):
  - View all listings, edit/moderate product details or status, and delete violating listings.
- **Admin Order Management** (`GET /api/orders/admin/all`, `GET /api/orders/admin/:id`):
  - Inspect and manage all platform orders.
- **Admin Report Resolution** (`/admin/reports`, `GET /api/reports/admin/all`, `GET /api/reports/admin/:id`, `PUT /api/reports/admin/:id`):
  - Review reports and update status (`Pending`, `Under Review`, `Resolved`, `Rejected`) with `adminNote`.

---

## 11. Informational & Utility Pages

- **Home Page** (`/`, `Home.jsx`): Hero section, quick-prompt search bar, category cards, AI feature highlights, and marketplace overview.
- **About Page** (`/about`, `About.jsx`): Project mission, overview, and team member details.
- **404 Not Found** (`*`, `NotFound.jsx`): Fallback route for unknown URLs.
- **Utility Scripts** (`backend/createAdmin.js`, `backend/seedProducts.js`): CLI scripts for creating admin accounts and seeding sample products.
