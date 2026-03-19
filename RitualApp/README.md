# RitualEdge

A complete platform to manage Indian rituals and events including pandit booking, catering, photography, venues, decoration, logistics, and more — all in one ecosystem.

## Architecture

```
RitualEdge/
├── backend/          # Node.js + Express + MongoDB API
│   └── src/
│       ├── config/       # DB connection, constants
│       ├── models/       # Mongoose schemas (User, Service, Booking, Payment, Review, Package, Notification)
│       ├── controllers/  # Business logic (auth, services, events, bookings, payments, reviews, admin)
│       ├── routes/       # Express route definitions
│       ├── middleware/    # Auth (JWT), error handling
│       ├── utils/        # Async handler, notification helpers
│       └── seeds/        # Database seed script
├── frontend/         # React Native (Expo) Mobile App
│   └── src/
│       ├── components/   # Reusable UI (Button, Input, Cards, Header, etc.)
│       ├── screens/      # App screens organized by feature
│       ├── navigation/   # React Navigation (Stack + Tab)
│       ├── services/     # API client (Axios)
│       ├── context/      # Auth context (React Context + useReducer)
│       ├── theme/        # Colors, typography, spacing
│       └── utils/        # Helpers, storage
```

## Modules (from DFD)

| Module | Description |
|--------|-------------|
| User Management | Registration, login, profile, provider registration |
| Service Management | CRUD services, search, filter, availability check |
| Event Builder | Select event → enter details → get service suggestions → confirm |
| Booking Management | Create, track, cancel bookings with multi-service support |
| Payment System | Initiate, confirm, refund payments (gateway-ready) |
| Notification System | Booking, payment, review, and system notifications |
| Review & Rating | Star ratings, comments, provider replies |
| Admin Panel | Dashboard, provider approval, user management, analytics |

## Service Categories

Pandit, Catering, Photography, Videography, Venue, Hotel, Decoration, Clothing, Tailoring, Event Supplies, Transport, Logistics, Cleaning, Online Puja

## Prerequisites

- **Node.js** v18+
- **MongoDB** (local or Atlas)
- **Expo CLI**: `npm install -g expo-cli`
- Android Studio (for Android emulator) or Expo Go app

## Backend Setup

```bash
cd RitualEdge/backend
npm install

# Configure .env file with your MongoDB URI and JWT secret
# Then start:
npm run dev

# Seed sample data:
npm run seed
```

The API runs on `http://localhost:5000`. Seed credentials:
- **Admin**: admin@ritualedge.com / admin123
- **Customer**: rahul@example.com / password123
- **Provider**: ramesh@example.com / password123

## Frontend Setup

```bash
cd RitualEdge/frontend
npm install
npx expo start
```

Scan the QR code with Expo Go or press `a` for Android emulator.

### API URL Configuration

Edit `frontend/src/services/api.js` to update the `API_BASE_URL`:
- Android Emulator: `http://10.0.2.2:5000/api`
- iOS Simulator: `http://localhost:5000/api`
- Physical Device: `http://<your-local-ip>:5000/api`

## API Endpoints

### Auth
- `POST /api/auth/register` - Register user
- `POST /api/auth/login` - Login
- `GET /api/auth/profile` - Get profile
- `PUT /api/auth/profile` - Update profile
- `POST /api/auth/register-provider` - Register as provider

### Services
- `GET /api/services` - List services (with filters)
- `GET /api/services/:id` - Service detail
- `GET /api/services/category/:category` - By category
- `GET /api/services/:id/availability` - Check availability
- `POST /api/services` - Create (provider)
- `PUT /api/services/:id` - Update
- `DELETE /api/services/:id` - Deactivate

### Event Builder
- `GET /api/events/types` - Event types
- `GET /api/events/packages/:eventType` - Packages by event
- `POST /api/events/build` - Build custom event (AI suggestions)

### Bookings
- `POST /api/bookings` - Create booking
- `GET /api/bookings/my` - My bookings
- `GET /api/bookings/:id` - Booking detail
- `PUT /api/bookings/:id/status` - Update status

### Payments
- `POST /api/payments/initiate` - Start payment
- `PUT /api/payments/:id/confirm` - Confirm payment
- `GET /api/payments/my` - My payments

### Reviews
- `POST /api/reviews` - Create review
- `GET /api/reviews/service/:serviceId` - Service reviews

### Admin
- `GET /api/admin/dashboard` - Dashboard stats
- `GET /api/admin/providers/pending` - Pending providers
- `PUT /api/admin/providers/:id/approve` - Approve provider
- `GET /api/admin/analytics/revenue` - Revenue analytics

## Monetization

- Commission on bookings (10%)
- Vendor listing fees
- Featured promotions
- Premium service subscriptions
