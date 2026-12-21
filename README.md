# AllServe

AllServe is a service marketplace built with Next.js, Express, TypeScript, MongoDB, Socket.IO, and Razorpay test payments.

## Project layout

- `frontend/` — Next.js App Router client
- `backend/` — Express + TypeScript API and Socket.IO server
- `ALLSERVE_COMPLETION_PLAN.md` — implementation scope
- `ALLSERVE_PROGRESS.md` — live task status
- `ARCHITECTURE.md` — system and order lifecycle notes
- `POSTMAN_COLLECTION.json` — API smoke-flow collection

## Local setup

### Backend

```bash
cd backend
npm install
cp .env.example .env
npm run build
npm start
```

Set these values in `backend/.env`:

- `DB_URL`
- `JWT_SECRET`
- `REFRESH_SECRET`
- Cloudinary values
- Google OAuth values if Google login is enabled
- Email values if OTP email is enabled
- `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` for test payments

Razorpay keys are optional for boot. Payment creation returns a configuration error until they exist.

### Frontend

```bash
cd frontend
npm install
npm run build
npm start
```

Set `frontend/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1
NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_test_...
```

## Core flows

1. Register and verify a customer or provider.
2. Admin approves the provider.
3. Provider creates a service and availability.
4. Customer creates a direct, inspection, or custom order.
5. Provider accepts and completes work.
6. Provider generates an invoice.
7. Customer pays through Razorpay test checkout.
8. Customer leaves a review.
9. Notifications and chat update the other participant.

## Manual verification

There are no automated tests in this project by design. Use the Postman collection for API smoke flows and the browser for complete customer/provider journeys. Never commit real credentials or production payment keys.

## Quality checks

```bash
# backend
cd backend && npm run build

# frontend
cd frontend && npx tsc --noEmit && npm run lint
```

Frontend lint currently reports non-blocking unused-code and hook warnings inherited from older screens. Build and type checking must pass before release.
