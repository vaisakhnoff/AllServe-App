# AllServe — Official 4-Week Project Plan
### Merged from: Original PDF Proposal + Current Codebase State
> **Created:** August 7, 2026 | Status labels: ✅ DONE · 🔵 IN WEEK · 🟡 TODO · ❌ REMOVED

---

## 🟢 WEEK 1 — FOUNDATION, ARCHITECTURE & AUTH SYSTEM
**Status: ✅ COMPLETE — All 12 modules done and defended**

> This is your Week 1 delivery. Everything below is already built and working. You need to be able to explain each one without AI help.

### 1. Project Foundation
- ✅ Node.js + Express + TypeScript — modular monolith, layered architecture
- ✅ Repository pattern (controllers → services → repositories → models)
- ✅ Dependency injection (`di.ts`)
- ✅ Environment config + global error handler + Zod validation
- ✅ JWT middleware, role-based access control (User / Provider / Admin)
- ✅ Standard response format (`sendSuccess`, `sendError` utils)
- ✅ CORS + Helmet

### 2. Auth System
- ✅ Email/password Signup + Login (User & Provider)
- ✅ Email OTP Verification → `otp.model.ts`, `/verify-otp`
- ✅ Google OAuth (Sign In with Google) → `/google-callback`
- ✅ JWT Access Token + Refresh Token → `token.model.ts`
- ✅ Forgot Password + Reset Password flow
- ✅ Axios interceptors (auto token refresh on 401)
- ❌ ~~Phone OTP Verification~~ — **Removed**: Email OTP already gives secure verification. Phone OTP adds cost (SMS gateway) and complexity without significant benefit for this project scope.

### 3. User Module
- ✅ User profile (view + update + upload profile image)
- ✅ Multiple addresses system (`addresses[]` in `user.model.ts`)
- ✅ Payment methods stored (`paymentMethods[]` in `user.model.ts`)
- ✅ Wallet balance field (`walletBalance` in model)
- ❌ ~~Favorites/Wishlist system~~ — **Pushed to Week 4** as a nice-to-have enhancement.

### 4. Provider Application System
- ✅ Apply as provider → Upload documents → Admin review → Approve/Reject
- ✅ Provider reapply flow (for rejected applications)
- ✅ Application status tracking (pending / approved / rejected)
- ✅ Provider login only after approval (guard in `AuthRouteGuard`)

### 5. Services System
- ✅ Provider creates service catalogue (name, price, duration, description, images)
- ✅ Category-linked service creation (`extractProviderCategoryId`)
- ✅ Service activate/deactivate by provider

### 6. Category & Discovery
- ✅ Category CRUD (Admin)
- ✅ Subcategory support
- ✅ Service-based filtering (search, category, price range)
- ✅ Location-based discovery with `findNearbyProviders()` + `LocationPicker`

### 7. Security & Standards
- ✅ Zod validation on all DTOs
- ✅ Role guards (`authenticate`, `requireRole`)
- ✅ Global error handler with proper HTTP codes

---

## 🟡 WEEK 2 — AVAILABILITY, BOOKING & REQUEST SYSTEM (CORE ENGINE)
**Status: ✅ Backend DONE · 🔵 Frontend needs end-to-end verification this week**

> All backend controllers exist. Your job this week is to verify every feature works end-to-end in the browser, and prepare to defend the code to your tutor.

### 1. Slot / Availability System
- ✅ Provider creates time slots (single, bulk, recurring)
- ✅ Block date ranges (provider leave/unavailability)
- ✅ Prevent overlapping slots — validation in slot service layer
- ✅ Slot locking during booking (`lock()` / `unlock()` in `slot.controller.ts`)
- ✅ Slot stats for provider dashboard
- ✅ Public slot availability endpoint (`/providers/:id/slots`)
- ✅ Frontend: `ProviderAvailabilityCalendar.tsx`, `/provider-portal/availability`

### 2. Booking System (Standard Flow)
- ✅ Create booking (links `serviceId`, `addressId`, `slotId`)
- ✅ Provider: Accept / Reject booking
- ✅ Full status lifecycle: `pending → accepted → in_progress → completed / cancelled / rejected`
- ✅ Booking reschedule (user)
- ✅ Booking cancellation (user + provider) with reason
- ✅ Provider booking list + user booking list (paginated, filterable)
- ✅ Admin: View all bookings (`adminGetAll`)
- ✅ Frontend: `/app/(protected)/bookings`, `/provider-portal/bookings`

### 3. Service Management (Provider)
- ✅ Service create / read / update / delete (full CRUD)
- ✅ Service activate / deactivate
- ✅ Admin: Block / Unblock services
- ✅ Public service listing with filters (category, price, location, search)
- ✅ Frontend: `/provider-portal/services`

### 4. Provider Discovery
- ✅ Public provider listing page (`/providers`)
- ✅ Provider detail page with services (`/providers/[id]`)
- ✅ Location-based filtering (lat/lng/radius via `LocationPicker`)
- ✅ Service detail page (`/services/[id]`)

---

## 🔵 WEEK 3 — PAYMENT, ADVANCED ORDERS, CHAT & REVIEWS
**Status: 🟡 TODO — Most backend scaffolded, needs completion + frontend**

> This is your biggest week. Backend skeletons exist for several of these. You need to complete, connect, and fully understand every feature here.

### 1. Payment System *(NEW — from PDF)*
- 🟡 **Razorpay Integration**
  - Create Razorpay order → frontend displays payment modal → verify payment signature
  - Update booking status to `confirmed` after successful payment
  - Store `paymentId`, `paymentStatus` on booking
  - Backend: New `/payments` route + `payment.service.ts`
  - Frontend: Razorpay checkout integration on booking page
- 🟡 **Wallet System** (field already in `user.model.ts`)
  - Add funds to wallet
  - Pay using wallet balance during booking
  - Show wallet balance on user dashboard
- 🟡 **Refund on Cancellation**
  - Auto-refund to wallet on provider-rejected or cancelled bookings
  - Update `walletBalance` + booking/payment status

### 2. Invoice System *(Backend scaffolded — needs frontend)*
- ✅ Backend: `invoice.controller.ts` — generate, payOnline, markCash, getByOrder, getPrefill
- ✅ Backend: `invoice.model.ts` with quotation pre-fill
- 🟡 Frontend: Invoice generation UI for provider after job completion
- 🟡 Frontend: User-facing invoice view + download as PDF
- 🟡 Provider invoice list page: `/provider-portal/invoices` (file exists, needs real data)

### 3. Advanced Order Types *(Backend scaffolded — needs polishing + frontend)*
These are the complex order types beyond basic booking:

#### 3a. Direct Service Request Flow
- ✅ Backend: `createDirectInstant()`, `createDirectScheduled()`, `acceptOrder()`, `rejectOrder()`
- ✅ Backend: `directStartWork()`, `directCompleteWork()`
- ✅ Backend: `customerChoice()` for provider pricing options
- 🟡 Frontend: `/request-service` page (file exists, verify full flow)
- 🟡 Frontend: Provider requests management `/provider-portal/requests`

#### 3b. Inspection Request Flow
- ✅ Backend: `createInspection()`, `acceptInspection()`, `rejectInspection()`, `markInspectionDone()`
- ✅ Backend: `inspectionStartWork()`, `inspectionCompleteWork()`, `dropByProvider()`, `dropByCustomer()`
- 🟡 Frontend: `/request-inspection` page (file exists, verify full flow)

#### 3c. Custom Request Flow
- ✅ Backend: `createCustom()`, `acceptCustomOrder()`, `rejectCustomOrder()`
- ✅ Backend: `customStartWork()`, `customCompleteWork()`, `dropByProvider()`, `dropByCustomer()`
- 🟡 Frontend: `/request-custom` page (file exists, verify full flow)

#### 3d. Quotation System (linked to Inspection/Custom)
- ✅ Backend: `quotation.controller.ts` — submit, accept, reject, revise, requestModification
- 🟡 Frontend: Quotation view/accept/reject UI for user
- 🟡 Frontend: Quotation submission form for provider

### 4. User Order Tracking
- 🟡 Frontend: `/my-requests/[id]` — unified order detail page for all order types
- 🟡 Frontend: Status timeline (pending → inspected → quoted → accepted → in_progress → completed)

### 5. Real-Time Chat System *(Backend scaffolded — needs frontend completion)*
- ✅ Backend: `messaging.controller.ts` — getOrCreate conversation, send message, mark read, unread count
- ✅ Backend: `socket.ts` (Socket.IO) with conversation rooms
- ✅ Backend: `messaging.model.ts` (Conversations + Messages collections)
- 🟡 Frontend: Real-time chat UI for users (`/messages`)
- 🟡 Frontend: Real-time chat UI for providers (`/provider-portal/messages`)
- 🟡 Unread badge on sidebar nav icon
- 🟡 Message history with pagination

### 6. Reviews & Ratings *(NEW — from PDF, not yet built)*
- 🟡 **Backend**: `review.model.ts` — rating (1-5), comment, reviewerId, serviceId, bookingId
- 🟡 **Backend**: `review.controller.ts` — submit review (only after `completed` booking), get reviews for a service
- 🟡 **Backend**: Rating aggregation on service/provider (average stars, total count)
- 🟡 **Frontend**: Star rating component after booking completed
- 🟡 **Frontend**: Review list on service detail page + provider profile page

### 7. Notifications *(NEW — from PDF, not yet built)*
- 🟡 **Backend**: `notification.model.ts` — type (booking/payment/message/review), isRead, userId, metadata
- 🟡 **Backend**: `notification.service.ts` — create + fetch + markRead
- 🟡 **Triggers**: Auto-create notifications on:
  - Booking created/accepted/rejected/completed
  - Payment success/failure
  - New chat message received
  - Quotation submitted/accepted
- 🟡 **Frontend**: Notification bell in header with unread count
- 🟡 **Frontend**: Notification dropdown with list (mark as read)

---

## 🔴 WEEK 4 — ADMIN EXPANSION, ANALYTICS, AI & PRODUCTION HARDENING
**Status: 🟡 TODO — New work**

> This is the finishing and polishing week. Admin panel expansion, analytics, AI features, and making the whole app production-ready.

### 1. Full Admin Panel Expansion
- ✅ User management (view, block/unblock) — already done
- ✅ Provider management (view, approve/reject/block) — already done
- ✅ Category management — already done
- ✅ Admin: View all bookings — already done
- ✅ Admin: Block/Unblock services — already done
- 🟡 **Admin Payments View** — revenue overview, filter by date/provider/status
- 🟡 **Admin Bookings Detail** — full booking detail page in admin panel
- 🟡 **Admin: Export payments as CSV** — (PDF plan requirement)
- 🟡 **Admin: Reviews moderation** — view/delete inappropriate reviews
- 🟡 **Admin: Quotation & Invoice overview** — view all quotations, invoice totals

### 2. Analytics Dashboard
- 🟡 **Admin Analytics**
  - Total revenue (monthly/weekly breakdown)
  - Booking counts by status
  - Top-performing providers
  - Top categories by booking volume
  - New user/provider registrations over time
- 🟡 **Provider Dashboard Analytics**
  - Earnings chart (this week / month)
  - Booking completion rate
  - Average rating over time
  - Service performance (most booked service)
- 🟡 **Frontend**: Charts using Chart.js or Recharts

### 3. Provider Earnings System *(Backend partially scaffolded)*
- 🟡 `/provider-portal/earnings` — (file exists, needs real data)
- 🟡 Earnings breakdown: completed bookings, total paid, pending amount
- 🟡 Withdrawal request system (provider requests payout)
- 🟡 Admin approves/rejects withdrawal

### 4. Provider Schedule & Leave Management *(Backend scaffolded)*
- ✅ Backend: `providerSchedule.model.ts`, `providerLeave.model.ts`, `provider-schedule` routes
- 🟡 Frontend: Recurring weekly schedule setup (e.g., "Available Mon–Fri 9am–5pm")
- 🟡 Frontend: Leave/unavailability management UI

### 5. AI-Based Recommendation System *(from PDF)*
- 🟡 **Smart Search**: Combine location + search query + category to rank results
- 🟡 **Recommendation Algorithm** (scoring formula):
  - `score = (avg_rating × 0.4) + (response_rate × 0.3) + (price_score × 0.2) + (availability × 0.1)`
  - Surface top 3 "recommended" providers on service listing page
- 🟡 **Price Estimation**: Based on category + location → suggest a price range to user before booking
- *(Keep this lightweight — no external ML needed, pure backend scoring logic)*

### 6. Favorites / Saved Providers *(from PDF, simple feature)*
- 🟡 Backend: Add `favorites: [ObjectId]` to `user.model.ts`
- 🟡 Backend: `POST /user/favorites/:providerId` and `DELETE /user/favorites/:providerId`
- 🟡 Frontend: Heart icon on provider/service cards
- 🟡 Frontend: Saved providers page in user dashboard

### 7. Support Ticket System *(from PDF)*
- 🟡 Backend: `ticket.model.ts` — subject, description, status (open/in_progress/closed), userId, adminReply
- 🟡 Backend: User creates ticket, admin responds
- 🟡 Frontend: User: "Help & Support" page with ticket form + ticket history
- 🟡 Frontend: Admin: Support tickets management page

### 8. Settings & Preferences *(from PDF — simplified)*
- 🟡 Notification preferences (toggle: email/in-app per event type)
- ❌ ~~Language selection~~ — **Removed**: Internalization (i18n) adds significant overhead for no real project benefit. Not worth the time at this stage.

### 9. Final System Hardening *(from PDF)*
- 🟡 Input validation audit — ensure every endpoint has Zod DTO
- 🟡 DB query optimization — add indexes on frequently queried fields (userId, providerId, status, createdAt)
- 🟡 Code quality pass — SOLID/DRY review, remove dead code
- 🟡 Rate limiting on auth endpoints (login, OTP, reset-password)
- 🟡 Secure headers (already have Helmet, verify config)

### 10. Testing *(from PDF)*
- 🟡 End-to-end test flows (manual with Postman):
  - Auth → Create service → Book → Pay → Complete → Review
  - Apply as provider → Get approved → Create slot → Accept booking → Generate invoice
- 🟡 Edge case documentation (what happens on double-booking, expired OTP, failed payment)

### 11. Documentation *(from PDF)*
- 🟡 Complete Postman collection (all endpoints, organized by module)
- 🟡 Architecture explanation document (data flow diagram)
- 🟡 README with setup instructions

---

## 📊 Master Summary Table

| Week | Theme | Status | Modules Count |
|------|-------|--------|---------------|
| **Week 1** | Foundation + Auth | ✅ COMPLETE | 12 modules |
| **Week 2** | Slots + Booking + Services | ✅ BE done, 🔵 FE verify | 12 modules |
| **Week 3** | Payment + Orders + Chat + Reviews + Notifications | 🟡 TODO | ~18 features |
| **Week 4** | Admin + Analytics + AI + Hardening | 🟡 TODO | ~15 features |

---

## 🗑️ Features Removed (With Reasoning)

| Feature | From | Reason Removed |
|---------|------|----------------|
| Phone OTP Verification | PDF Week 1 | Email OTP covers verification. SMS gateways cost money + complexity. |
| Language Selection (i18n) | PDF Week 4 | Disproportionate effort for no academic benefit. |
| ~~Refund system~~ | PDF Week 3 | ✅ **Kept** — simplified as wallet refund on cancellation |

---

## ⚡ Week 3 Priority Order (Do these first)

1. **Razorpay payment integration** — highest value feature, unlocks invoice + wallet
2. **Reviews & Ratings** — critical for trust, relatively simple to build
3. **Chat frontend** — backend is done, just needs UI
4. **Invoice frontend** — backend done, connect to UI
5. **Notifications** — build last as it depends on events from all other modules
6. **Advanced order flows** — verify existing frontend pages work correctly

---

*Plan generated by AllServe codebase audit + original PDF proposal — August 7, 2026*
