# Payment Gateway Integration Guide (TravelTales Prototype)

> **IMPORTANT:** In this prototype, online payments are **deliberately NOT configured and NOT faked**.
> Real payment transactions must never be executed solely in client-side frontend code because exposing API Secrets in a browser creates critical security vulnerabilities.

---

## Why Online Payments Require a Backend

In modern travel applications, handling real money requires PCI-DSS compliance and cryptographic signature verification. Here is what a genuine integration with an Indian payment provider like **Razorpay** requires:

### 1. Razorpay Account Setup
- Create an account on [Razorpay](https://razorpay.com).
- Start in **Test Mode** (gives access to test key pairs and simulated banking responses).
- Live mode requires business KYC registration, bank account linkage, and compliance review.

### 2. API Credentials: Key ID vs. Key Secret
- **Key ID (Public):** Safe to expose to the frontend. Can be configured via environment variable `VITE_RAZORPAY_KEY_ID`.
- **Key Secret (Private):** **MUST NEVER BE IN FRONTEND CODE.** Never use the `VITE_` prefix for this secret. It belongs exclusively on a server (e.g. Vercel Serverless environment variables).

### 3. Backend Architecture (Serverless or Express)
A genuine integration requires two server-side endpoints:
1. `POST /api/create-order`:
   - Calculates the order total server-side (in integer paise, where ₹100 = 10000 paise).
   - Calls Razorpay's `POST https://api.razorpay.com/v1/orders` using HTTP Basic Auth (`Key ID` + `Key Secret`).
   - Receives and returns a unique `order_id` (e.g., `order_EKwxwAgitu980`).
2. `POST /api/verify-payment`:
   - Receives `razorpay_order_id`, `razorpay_payment_id`, and `razorpay_signature`.
   - Computes an HMAC SHA256 hash using the secret:
     `generated_signature = hmac_sha256(order_id + "|" + payment_id, key_secret)`
   - Compares the generated signature with the received signature. Only marks the trip/booking as "PAID" if they match.

### 4. Client-side Flow
1. User clicks "Pay Online".
2. App requests order creation from `/api/create-order`.
3. App launches Razorpay Checkout Modal using the returned `order_id` and public `key_id`.
4. User completes payment on Razorpay's secured modal.
5. Modal returns payment response.
6. Frontend sends response to `/api/verify-payment`.
7. UI displays verified confirmation.

### 5. Webhooks & Reconciliations
- Webhooks (`payment.captured`, `payment.failed`, `refund.processed`) must be received by a backend endpoint to ensure state consistency even if the user closes their browser mid-checkout.

---

## Status in TravelTales Today
In this hackathon prototype:
- The UI contains a disabled button **"Pay online (coming soon)"** with clear explanatory messaging.
- `src/services/paymentService.js` provides an inert interface returning `{ status: 'not_configured' }`.
- No sensitive keys or fake card forms exist in this application.
