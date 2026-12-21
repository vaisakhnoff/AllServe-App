# AllServe — Completion Plan (Production-Quality Portfolio App)

> Source of truth for finishing AllServe. Pairs with `ALLSERVE_PROGRESS.md` (live status tracker).

## Problem Statement
AllServe has a solid base (auth, users, providers, services, categories, slots, bookings) and a largely complete backend order engine (`ServiceOrder` with direct/inspection/custom lifecycles, quotations, invoices, chat). Missing for a clean, finished, resume-grade product: real payment, reviews, notifications, refund-wallet, the customer/provider UI that makes every order type demoable end to end, analytics, and a hardening/docs pass. Goal: quality and completeness over feature count, keeping the existing architecture (layered, DI, SOLID, DRY).

## Requirements
- Keep ALL order types: direct instant, direct scheduled, inspection, custom + quotations + invoices (the core).
- Real payment via Razorpay test mode.
- Minimal wallet used only as the refund destination (+ refund history).
- Reviews & ratings and notifications.
- Analytics (admin + provider). AI recommendation kept (Task 16).
- Removed (non-primary): support tickets, favorites, i18n/settings.
- No automated testing — verification is manual (Postman + browser). Each increment ends in a working demo.
- "Production level" = code quality; hosting handled separately.

## Background (verified in code)
- Backend: Node + Express + TypeScript modular monolith, layered (routes -> controllers -> services -> repositories -> Mongoose models). Hand-wired DI in `backend/src/di.ts`; routers mounted in `backend/src/app.ts`.
- Responses: `sendSuccess(res,data,message?,status?)` -> `{success,message,data}`. Errors: throw `AppError`/`NotFoundError`/`BadRequestError`/`ForbiddenError`/`ConflictError`; `errorMiddleware` handles `AppError`, `ZodError`, Mongo 11000.
- Auth: `authMiddleware` + `authorize(...roles)` (+ `requireProviderStatus(ApplicationStatus.APPROVED)` for providers). `req.user = { id, role, applicationStatus? }`.
- Order engine: `ServiceOrder` drives everything. Invoice settlement (`invoice.service.payOnline`) is a stub that just flips status — Razorpay plugs in here. The `-> completed` transition already lives in the invoice service, so payment must reuse it (DRY).
- Reviews: none. `serviceOrder.reviewId` references a `"Review"` model that does not exist; provider rating lives on `providerAccount.rating`.
- Notifications: none. Static bells in `UserShell` and `Navbar`. Reuse `socket.ts` (`getIo()`, per-user socket sets, `message:notification`) and `messagingService.getUnreadCount`.
- Wallet: `user.walletBalance` exists (default 0).
- Chat: backend + `ChatWindow` + user/provider `messages` pages are DONE.
- Env: Zod schema in `backend/src/config/env.ts` has NO Razorpay keys — must be added there.
- Frontend `/bookings` already renders `ServiceOrder`s via `orderService`, so the legacy slot-based `Booking` HTTP surface may be largely orphaned — a dead-code decision for hardening.
- No charting library yet.

## Module recipe (replicate for payment / review / notification)
model (`src/models`) -> interfaces (`src/interfaces/<mod>`) -> repository (`src/repositories`) -> Zod DTO (`src/dto/<mod>`) -> service (`src/services/<mod>`, implements interface, throws HttpErrors) -> controller (`src/controllers/<mod>`, `sendSuccess`, `catch(err){next(err)}`, reads `req.user!.id`) -> `createXRouter(controller)` (`src/routes/<mod>`, guards) -> instantiate repo/service/controller in `di.ts` (three ordered blocks) -> mount in `app.ts` under `/api/v1/...` before `errorMiddleware`.

## Frontend conventions
Next.js app-router + TS. Redux Toolkit auth (`useSelector(s => s.auth)` / `useAuth()`). axios singleton `@/api` with role-aware token refresh. Service modules = thin arrow fns returning `api.x<ApiResponse<T>>`; types in `src/types/*.types.ts`; endpoints in `src/shared/routes.ts`. Pages `"use client"` with `useEffect`+`useCallback`+`useState`, `Loader2` spinners, dashed empty-state cards, `react-hot-toast` + `getErrorMessage`, Tailwind with `var(--*)` theme tokens, `UserShell` for customer pages, `useSocket(role)` for realtime.

## Proposed Solution
Add three new backend modules (`payment`, `review`, `notification`) plus a minimal wallet, each following the exact existing DI recipe. Payment delegates the order-completion transition back into the existing invoice service (DRY). Notifications are emitted by injecting a `NotificationService` into the services that already own each state change. On the frontend, complete the customer/provider UI so all order types are demoable, add Razorpay checkout, reviews, a notifications bell, analytics dashboards, then harden and document.

```mermaid
flowchart LR
  subgraph Order_lifecycle_exists
    A[request created] --> B[accepted] --> C[in_progress] --> D[work_completed]
    D --> E[invoice generated -> awaiting_payment]
  end
  E -->|Razorpay order + verify| F[invoice paid_online -> order completed]
  F -->|review after completed| G[Review -> provider rating]
  E -->|cancel w/ policy| H[refund -> wallet credit]
  B & D & F & G -. emit .-> N[(Notifications + socket)]
```

```mermaid
flowchart TD
  R[routes/*] --> C[controllers/*]
  C --> S[services/*]
  S --> Repo[repositories/*]
  Repo --> M[(Mongoose models)]
  S -. inject .-> NS[NotificationService]
  Pay[PaymentService] -. reuse .-> Inv[InvoiceService settlement]
  DI[di.ts] --- C
  App[app.ts] --> R
```

---

## Task Breakdown
Each task is a working, demoable increment. No automated tests; "Verify" = Postman + browser. Each task ends by wiring its code into the running app. Update `ALLSERVE_PROGRESS.md` after each task.

### Phase 1 — Payment (Razorpay) + refund wallet

**Task 1: Payment foundation — env, Razorpay client, 404 handler**
- Objective: Safe plumbing before payment logic.
- Guidance: Extend Zod schema in `config/env.ts` with `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` (optional `RAZORPAY_WEBHOOK_SECRET`); add to `.env` with Razorpay TEST keys. Add `config/razorpay.ts` exporting a configured client. Add a catch-all 404 handler in `app.ts` just before `errorMiddleware` returning `{success:false,message}`. Expose `NEXT_PUBLIC_RAZORPAY_KEY_ID` in frontend env.
- Verify: server boots with keys loaded; unknown route returns clean JSON 404.

**Task 2: Backend payment module (create order + verify)**
- Objective: Real payment settlement for an invoice, isolated module.
- Guidance: `Payment` model (`orderId`, `invoiceId`, `customerId`, `razorpayOrderId`, `razorpayPaymentId`, `razorpaySignature`, `amount`, `status: created|paid|failed`). Interfaces, repository, Zod DTOs, service, controller, `createPaymentRouter`; wire into `di.ts` + `app.ts` at `/api/v1/payments`. `POST /razorpay/order` (USER; create Razorpay order for a pending invoice, persist `created` Payment) and `POST /razorpay/verify` (USER; verify HMAC signature, mark Payment `paid`, then call existing invoice settlement so invoice -> `paid_online` and order -> `completed` are reused). Guard: only the invoice's customer; reject already-settled invoices.
- Verify: Postman — create returns `razorpayOrderId`; valid signature flips invoice+order; tampered signature rejected.

**Task 3: Frontend Razorpay checkout on invoice/order detail**
- Objective: Customer pays a completed order's invoice in-browser.
- Guidance: `services/payment/payment.service.ts` (create-order + verify). Load Razorpay script; on `awaiting_payment` show invoice summary (`invoiceService.getByOrder`) + "Pay Now" opening the modal, call verify on success, refetch order. Place on the order/invoice view used by `/bookings` and order detail.
- Verify: test-mode payment flips order to `completed`; cancel leaves `awaiting_payment`.

**Task 4: Backend refund wallet**
- Objective: Credit refunds to the wallet with history.
- Guidance: Reuse `user.walletBalance`. Minimal `WalletTransaction` model (`userId`, `amount`, `type: credit|debit`, `reason`, `orderId?`). Atomic `$inc` + transaction record in user service; refund when a paid order is cancelled within policy (or `cancelled_with_refund`/provider-reject on a paid order): credit wallet + set invoice `refunded`. Expose `GET /user/wallet`. Reuse existing cancellation guards; no new order statuses.
- Verify: Postman — pay, refund, wallet increased + `credit` transaction exists.

**Task 5: Frontend wallet view**
- Objective: Surface wallet balance + refund history.
- Guidance: wallet service (or extend `user`); balance + transaction list on user dashboard/profile, standard page pattern.
- Verify: refunded amount + history render.

### Phase 2 — Reviews & Ratings

**Task 6: Backend reviews module + rating aggregation**
- Objective: Reviews tied to completed orders, aggregating provider rating.
- Guidance: `Review` model named `"Review"` (matches `serviceOrder.reviewId`): `orderId` (unique), `customerId`, `providerId`, `serviceId?`, `rating 1-5`, `comment`. Full module at `/api/v1/reviews`. `create` only when order `completed` and owned by customer, one per order, sets `order.reviewId`; recompute + store `providerAccount.rating` (avg) + `ratingCount`. Endpoints: create, `GET /provider/:id`, `GET /service/:id`.
- Verify: Postman — review completed order updates rating; non-completed/double review rejected.

**Task 7: Frontend reviews UI**
- Objective: Rate after completion; show reviews on listings.
- Guidance: star-rating component (`components/common`); review form on completed orders; review lists on `providers/[id]` + `services/[id]`. Add `services/review`.
- Verify: submit in browser; appears on pages; rating rises.

### Phase 3 — Notifications (+ chat unread)

**Task 8: Backend notifications module + event triggers**
- Objective: Persisted + realtime notifications from services owning each event.
- Guidance: `Notification` model (`userId`, `role`, `type`, `title`, `body`, `link?`, `metadata?`, `isRead`). Module at `/api/v1/notifications`: `GET /` (paginated), `GET /unread-count`, `PATCH /:id/read`, `PATCH /read-all`. `NotificationService.create(...)` persists + emits `notification:new` via `getIo()` to recipient sockets. Inject into order lifecycle (accepted/rejected/completed), payment (success), review (received), quotation (submitted/accepted). Best-effort emit (try/catch).
- Verify: Postman + socket client — actions create + emit notifications.

**Task 9: Frontend notifications bell + chat unread badge**
- Objective: Working bell with unread count, dropdown, live updates; reconcile chat unread.
- Guidance: `services/notification`. Wire static bells in `UserShell` + provider nav to a dropdown with mark-as-read, unread badge, `useSocket(role)` subscription to `notification:new`. Fold chat unread (`messagingService.getUnreadCount` + `message:notification`) into the same indicator.
- Verify: event elsewhere updates badge/dropdown live without refresh.

### Phase 4 — Complete the order-type UI (make everything demoable)

**Task 10: Quotation UI (inspection + custom)**
- Objective: Full quotation exchange in-browser.
- Guidance: Using `quotationService`, provider submit/revise form + customer accept/reject/request-modification, inside order detail for inspection (`inspection_completed -> quotation_submitted -> quotation_accepted`) and custom flows.
- Verify: inspection + custom quote exchanges end to end incl. a modification round-trip.

**Task 11: Invoice generation UI + unified order detail with status timeline**
- Objective: One coherent order detail driving all three lifecycles + provider invoice creation.
- Guidance: Provider "generate invoice" form (prefill from accepted quotation via `invoiceService.getPrefill` for inspection/custom; manual for direct). Unified customer order detail with a status timeline from `statusHistory` + correct action buttons per `deliveryModel`/status (accept/reject, start/complete, drop, pay — reuse Task 3). Verify creation pages feed into this. Wires Phases 1-3 (pay, review prompt, notifications) into the single detail surface.
- Verify: for each of the four creation types, walk the full happy path to `completed`, then review.

### Phase 5 — Analytics

**Task 12: Backend analytics module**
- Objective: Aggregated metrics for admin + provider.
- Guidance: analytics service + routes (admin-guarded, provider-guarded) using Mongo aggregation. Admin: total/periodic revenue (paid invoices), order counts by status, top providers, top categories, registrations over time. Provider: earnings (week/month), completion rate, avg rating over time, most-booked service. Keep queries indexed.
- Verify: Postman returns correct numbers.

**Task 13: Frontend analytics dashboards**
- Objective: Visual dashboards.
- Guidance: Add Recharts. Admin analytics dashboard + provider dashboard/earnings charts consuming Task 12. Loading/empty states.
- Verify: charts render and match API numbers.

### Phase 6 — Hardening & docs

**Task 14: Code-quality & dead-code pass**
- Objective: Clean enough to defend.
- Guidance: Audit every endpoint for a Zod DTO; add missing DB indexes on hot fields (`userId`, `providerId`, `status`, `createdAt`); tighten rate limiting on auth endpoints (login, OTP, reset). Investigate legacy slot-based `Booking` subsystem (customer `/bookings` already uses `orderService`): if orphaned, retire it (routes/DI) or document why kept. Remove unused files flagged by ESLint. Reversible, small commits.
- Verify: lint clean; app boots; quick manual regression of core flows.

**Task 15: Documentation**
- Objective: Reviewer-ready docs.
- Guidance: Postman collection by domain; root README (setup/run backend + frontend + env incl. Razorpay test keys); short architecture/data-flow doc with the diagrams + order status lifecycle.
- Verify: fresh clone set up via README; Postman collection runs core flows.

**Task 16: Lightweight AI recommendation**
- Objective: Cheap "recommended providers" ranking, no external ML.
- Guidance: Backend scoring on provider listing: `score = avgRating*0.4 + responseRate*0.3 + priceScore*0.2 + availability*0.1`; surface top 3 on service listing page. Reuse provider/review data.
- Verify: Postman returns ranked list; UI shows top 3.

## Execution notes
- Build in order (1 -> 16). Each phase builds on the previous; Task 11 wires Phases 1-3 into the unified order detail.
- After EACH task: update `ALLSERVE_PROGRESS.md` (status, summary, files, verification) + the "Last updated" line.
- Follow existing conventions exactly. No new patterns unless necessary. No automated tests. Reversible, incremental commits.
