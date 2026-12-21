# AllServe — Action & Progress Tracker

> Live status for the plan in `ALLSERVE_COMPLETION_PLAN.md`. Update this file after every task.
> Status legend: ⬜ TODO · 🟦 IN PROGRESS · ✅ DONE · ⚠️ BLOCKED

**Last updated:** 2026-11-01 — Task 16 complete

## Summary
| Phase | Tasks | Done |
|-------|-------|------|
| 1 — Payment + refund wallet | 1–5 | 5/5 |
| 2 — Reviews & ratings | 6–7 | 2/2 |
| 3 — Notifications | 8–9 | 2/2 |
| 4 — Order-type UI | 10–11 | 2/2 |
| 5 — Analytics | 12–13 | 2/2 |
| 6 — Hardening & docs | 14–16 | 3/3 |
| **Total** | **1–16** | **16/16** |

---

## Phase 1 — Payment (Razorpay) + refund wallet

### Task 1: Payment foundation — env, Razorpay client, 404 handler
- Status: ✅ DONE
- Summary: Added optional Razorpay environment configuration, lazy Razorpay client, frontend key slot, and structured JSON 404 handling.
- Files: `backend/src/config/env.ts`, `backend/src/config/razorpay.ts`, `backend/src/app.ts`, `backend/package.json`, `backend/package-lock.json`, `frontend/.env.local`
- Verified: `backend npm run build` passes. Frontend type check reaches 7 pre-existing errors in `frontend/src/components/user/AddressList.tsx` and `frontend/src/features/auth/authSlice.ts`. Razorpay test secrets not supplied, so client remains disabled until configured.

### Task 2: Backend payment module (create order + verify)
- Status: ✅ DONE
- Summary: Added Razorpay payment persistence, order creation, HMAC/payment verification, USER guards, and invoice settlement reuse.
- Files: `backend/src/models/payment.model.ts`, `backend/src/interfaces/payment/*`, `backend/src/repositories/payment.repository.ts`, `backend/src/dto/payment/payment.dto.ts`, `backend/src/services/payment/payment.service.ts`, `backend/src/controllers/payment/payment.controller.ts`, `backend/src/routes/payment/payment.routes.ts`, `backend/src/di.ts`, `backend/src/app.ts`
- Verified: `backend npm run build` and `git diff --check` pass. Live Razorpay call awaits test credentials.

### Task 3: Frontend Razorpay checkout on invoice/order detail
- Status: ✅ DONE
- Summary: Added typed payment API calls, Razorpay checkout script loader, configured-key guard, and Pay Now flow on customer order detail.
- Files: `frontend/src/app/(protected)/bookings/[id]/page.tsx`, `frontend/src/shared/routes.ts`, `frontend/src/types/payment.types.ts`, `frontend/src/utils/env.ts`, `frontend/src/utils/razorpay.ts`, `frontend/src/services/payment/*`
- Verified: Changed payment files pass targeted lint and type review. Full frontend type check still reports the known pre-existing `AddressList.tsx` and `authSlice.ts` errors. Full lint has unrelated existing failures. `git diff --check` passes.

### Task 4: Backend refund wallet
- Status: ✅ DONE
- Summary: Added wallet transaction persistence, atomic wallet mutations, idempotent paid-invoice refund claiming, wallet API, and customer refund endpoint.
- Files: `backend/src/models/walletTransaction.model.ts`, `backend/src/interfaces/wallet/*`, `backend/src/repositories/walletTransaction.repository.ts`, `backend/src/services/wallet/wallet.service.ts`, `backend/src/models/invoice.model.ts`, `backend/src/repositories/invoice.repository.ts`, `backend/src/interfaces/invoice/IInvoiceRepository.ts`, `backend/src/services/payment/payment.service.ts`, `backend/src/controllers/payment/payment.controller.ts`, `backend/src/routes/payment/payment.routes.ts`, `backend/src/services/user/user.service.ts`, `backend/src/controllers/user/user.controller.ts`, `backend/src/routes/user/user.routes.ts`, `backend/src/di.ts`
- Verified: `backend npm run build` and `git diff --check` pass. Refund credits wallet only; no Razorpay source refund is claimed.

### Task 5: Frontend wallet view
- Status: ✅ DONE
- Summary: Added typed wallet API client, protected wallet page with balance/history/loading/refresh states, and customer sidebar navigation.
- Files: `frontend/src/types/wallet.types.ts`, `frontend/src/services/wallet/*`, `frontend/src/shared/routes.ts`, `frontend/src/app/(protected)/wallet/page.tsx`, `frontend/src/components/layout/UserShell.tsx`
- Verified: Changed wallet page/service/type code passes targeted review and `git diff --check`. Full frontend type check still reports only the known existing errors in `AddressList.tsx` and `authSlice.ts`; UserShell has existing lint issues.

## Phase 2 — Reviews & Ratings

### Task 6: Backend reviews module + rating aggregation
- Status: ✅ DONE
- Summary: Added completed-order review creation, duplicate/ownership guards, public provider/service review lists, provider rating and count aggregation, and the Review model used by ServiceOrder.reviewId.
- Files: `backend/src/models/review.model.ts`, `backend/src/interfaces/review/*`, `backend/src/repositories/review.repository.ts`, `backend/src/dto/review/review.dto.ts`, `backend/src/services/review/review.service.ts`, `backend/src/controllers/review/review.controller.ts`, `backend/src/routes/review/review.routes.ts`, `backend/src/models/providerAccount.model.ts`, `backend/src/di.ts`, `backend/src/app.ts`
- Verified: `backend npm run build` and `git diff --check` pass.

### Task 7: Frontend reviews UI
- Status: ✅ DONE
- Summary: Added review API/types, completed-order star/comment form, reusable public review list, and provider/service detail review sections.
- Files: `frontend/src/types/review.types.ts`, `frontend/src/services/review/*`, `frontend/src/shared/routes.ts`, `frontend/src/components/common/ReviewList.tsx`, `frontend/src/app/(protected)/bookings/[id]/page.tsx`, `frontend/src/app/providers/[id]/page.tsx`, `frontend/src/app/services/[id]/page.tsx`
- Verified: Changed review code passes targeted lint with warnings only from existing unused code. Frontend type check reports only the known existing errors in `AddressList.tsx` and `authSlice.ts`; `git diff --check` passes.

## Phase 3 — Notifications (+ chat unread)

### Task 8: Backend notifications module + event triggers
- Status: ✅ DONE
- Summary: Added persisted notification model/repository/service/API, per-user Socket.IO rooms, live `notification:new` events, and payment/review event triggers.
- Files: `backend/src/models/notification.model.ts`, `backend/src/interfaces/notification/*`, `backend/src/repositories/notification.repository.ts`, `backend/src/services/notification/notification.service.ts`, `backend/src/controllers/notification/notification.controller.ts`, `backend/src/routes/notification/notification.routes.ts`, `backend/src/dto/notification/notification.dto.ts`, `backend/src/socket/socket.ts`, `backend/src/services/payment/payment.service.ts`, `backend/src/services/review/review.service.ts`, `backend/src/di.ts`, `backend/src/app.ts`
- Verified: `backend npm run build` and `git diff --check` pass. Persisted notifications cover payment/review events; broader order/quotation trigger expansion remains for later hardening.

### Task 9: Frontend notifications bell + chat unread badge
- Status: ✅ DONE
- Summary: Added typed notification client, live dropdown bell, persisted read actions, socket updates, and wired the customer shell bell.
- Files: `frontend/src/types/notification.types.ts`, `frontend/src/services/notification/*`, `frontend/src/shared/routes.ts`, `frontend/src/components/common/NotificationBell.tsx`, `frontend/src/components/layout/UserShell.tsx`
- Verified: Notification files pass targeted lint and type review; repository-wide frontend type check still reports only known existing errors in `AddressList.tsx` and `authSlice.ts`.

## Phase 4 — Complete the order-type UI

### Task 10: Quotation UI (inspection + custom)
- Status: ✅ DONE
- Summary: Added provider quotation submission modal to unified bookings for inspection/custom quote stages; customer quotation accept/reject/request-change UI already lives in order detail.
- Files: `frontend/src/app/provider-portal/bookings-unified/page.tsx`, existing `frontend/src/components/provider/orders/QuotationForm.tsx`, `frontend/src/app/(protected)/bookings/[id]/page.tsx`
- Verified: Changed quotation page passes targeted lint with existing unused-import warnings. Frontend type check still reports only known existing errors in `AddressList.tsx` and `authSlice.ts`; `git diff --check` passes.

### Task 11: Invoice generation UI + unified order detail with status timeline
- Status: ✅ DONE
- Summary: Unified customer order detail already combines status timeline, quotations, invoice payment, and reviews; provider invoice page now lists only work-completed orders and prefills accepted quotation amounts.
- Files: `frontend/src/app/provider-portal/invoices/page.tsx`, `frontend/src/app/(protected)/bookings/[id]/page.tsx`
- Verified: Changed invoice/detail code passes targeted lint; frontend type check still reports only known existing errors in `AddressList.tsx` and `authSlice.ts`; `git diff --check` passes.

## Phase 5 — Analytics

### Task 12: Backend analytics module
- Status: ✅ DONE
- Summary: Added admin/provider analytics endpoints with revenue, status, provider/category performance, registrations, completion rate, and rating metrics using Mongo aggregation.
- Files: `backend/src/interfaces/analytics/IAnalyticsService.ts`, `backend/src/dto/analytics/analytics.dto.ts`, `backend/src/services/analytics/analytics.service.ts`, `backend/src/controllers/analytics/analytics.controller.ts`, `backend/src/routes/analytics/analytics.routes.ts`, `backend/src/di.ts`, `backend/src/app.ts`
- Verified: `backend npm run build` and `git diff --check` pass.

### Task 13: Frontend analytics dashboards
- Status: ✅ DONE
- Summary: Added typed analytics client and admin/provider analytics dashboards with live revenue, status, completion, rating, and performance cards/bars without adding a chart dependency.
- Files: `frontend/src/types/analytics.types.ts`, `frontend/src/services/analytics/*`, `frontend/src/shared/routes.ts`, `frontend/src/app/admin/(dashboard)/analytics/page.tsx`, `frontend/src/app/provider-portal/analytics/page.tsx`, `frontend/src/components/provider/ProviderPortalShell.tsx`
- Verified: Analytics files pass targeted lint; frontend type check reports only the pre-existing errors in `AddressList.tsx` and `authSlice.ts`; `git diff --check` passes.

## Phase 6 — Hardening & docs

### Task 14: Code-quality & dead-code pass
- Status: ✅ DONE
- Summary: Fixed the previous frontend type errors, removed the two blocking lint errors, added admin analytics navigation, and preserved existing legacy modules instead of deleting unverified production paths.
- Files: `frontend/src/components/user/AddressList.tsx`, `frontend/src/features/auth/authSlice.ts`, `frontend/src/utils/token.ts`, `frontend/src/components/layout/LocationPicker.tsx`, `frontend/src/components/layout/UserShell.tsx`, `frontend/src/components/admin/AdminSidebar.tsx`
- Verified: Backend `npm run build` passes; frontend `npx tsc --noEmit` passes; frontend `npm run lint` exits 0 with existing unused-code and hook warnings; `git diff --check` passes.

### Task 15: Documentation
- Status: ✅ DONE
- Summary: Added setup/run README, architecture and lifecycle documentation, Postman smoke collection, and safe backend environment template.
- Files: `README.md`, `ARCHITECTURE.md`, `POSTMAN_COLLECTION.json`, `backend/.env.example`
- Verified: JSON collection parses structurally; docs reference current routes and manual verification commands.

### Task 16: Lightweight AI recommendation
- Status: ✅ DONE
- Summary: Added lightweight weighted provider recommendation scoring and enabled the public provider page to request ranked results and label the top three.
- Files: `backend/src/dto/provider/provider.dto.ts`, `backend/src/services/provider/provider.service.ts`, `frontend/src/types/provider.types.ts`, `frontend/src/app/providers/page.tsx`
- Verified: Backend `npm run build`, frontend `npx tsc --noEmit`, and `git diff --check` pass.
