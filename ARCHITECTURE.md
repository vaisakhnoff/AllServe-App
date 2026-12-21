# AllServe Architecture

## Runtime

```text
Next.js browser
   | REST /api/v1 + Socket.IO
Express API
   | routes -> controllers -> services -> repositories
MongoDB
```

The backend is a modular monolith. Dependency injection is explicit in `backend/src/di.ts`. Each module owns its model, DTO, repository, service, controller, and routes. Controllers parse Zod DTOs and return the standard response envelope. Services own business rules. Repositories own persistence.

## Backend module boundaries

- Auth: user/provider/admin login, OTP, OAuth, access/refresh tokens.
- Discovery: categories, providers, services, location filters.
- Availability: weekly schedules, leaves, materialized slots, locks.
- Orders: direct instant/scheduled, inspection, and custom flows.
- Quotations: submit, revise, accept, reject, request modification.
- Invoices/payments: provider invoice generation, Razorpay order/signature verification, online/cash settlement.
- Wallet: refund balance and transaction history only.
- Reviews: one review per completed order and provider rating aggregation.
- Notifications/messaging: persisted notifications and Socket.IO chat/presence.
- Analytics: admin and provider aggregation endpoints.

## Order lifecycle

```text
direct:
awaiting_provider_response -> accepted -> in_progress -> work_completed
-> awaiting_payment -> completed

inspection:
awaiting_provider_response -> inspection_accepted -> inspection_completed
-> quotation_submitted -> quotation_accepted -> in_progress
-> work_completed -> awaiting_payment -> completed

custom:
awaiting_provider_response -> quotation_submitted -> quotation_accepted
-> in_progress -> work_completed -> awaiting_payment -> completed
```

Cancellation and provider rejection use the existing order status values. Paid online invoices can be claimed once for wallet refund. Wallet credits have a unique invoice guard.

## Payment safety

1. Backend creates a Razorpay order from invoice total in paise.
2. Frontend opens Razorpay Checkout.
3. Backend verifies HMAC SHA-256 and fetches the Razorpay payment.
4. Backend checks order ID, amount, and captured status.
5. Existing invoice settlement marks invoice paid and order completed.
6. Refund endpoint conditionally claims a paid invoice, then credits the wallet.

The browser key is public. The Razorpay secret stays in backend environment variables.

## Notifications

Authenticated sockets join `user:<userId>` and conversation rooms. Persisted notifications use `/api/v1/notifications`. New notification events emit `notification:new`; chat uses existing `message:*` events.

## Frontend conventions

Pages use Next.js client components with local state and `useEffect` data loading. API modules are thin typed Axios wrappers. Redux stores auth and location. Tailwind classes and existing theme variables provide visual consistency.
