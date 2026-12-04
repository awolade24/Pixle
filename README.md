# Pixzle Couture

A considered menswear storefront built with Next.js App Router, TypeScript,
Tailwind CSS, Framer Motion, Zustand, and local catalog data.

## Run locally

```powershell
npm install
Copy-Item .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). With no
`PAYSTACK_SECRET_KEY`, checkout uses the local mock payment screen. The
development order store is written to `.data/checkout.json` and is ignored by
Git.

Useful checks:

```powershell
npm run lint
npm test
npm run build
```

The automated suite lists each test by name with `npm test`. It currently
covers catalog-backed totals, delivery fee boundaries, stock validation,
Paystack conversion and verification signatures, webhook idempotency, expiry,
late payments, and endpoint rate-limit behavior.

## Checkout and payments

### Mock mode

Leave `PAYSTACK_SECRET_KEY` unset or empty in `.env.local`, then start the
development server. Checkout displays a **Test mode** notice and offers
simulated success, failure, and cancellation outcomes. A successful mock
payment is settled server-side before the bag is cleared. Failed or cancelled
attempts keep the bag intact.

### Paystack test keys

1. Create a Paystack account and copy its **test secret key** (`sk_test_...`).
2. Put it in `.env.local`:

   ```dotenv
   PAYSTACK_SECRET_KEY=sk_test_replace_with_your_test_secret
   SITE_URL=http://localhost:3000
   ```

3. Restart the Next.js server. A test-mode notice remains visible; transactions
   are initialized and verified by server route handlers. The browser only
   receives Paystack's hosted authorization URL.
4. Use a Paystack test card and valid test details from the Paystack
   documentation. The order total is recalculated from the server catalog and
   sent as NGN kobo; browser-supplied prices are never used.

Never use a secret key in a `NEXT_PUBLIC_` variable, source file, or browser
code. Do not commit `.env.local`. Live keys should only be enabled in a secured
production environment after production payment, fulfillment, refund, and
email processes are configured. Live keys are rejected outside production;
production deployments must set `SITE_URL` to their canonical HTTPS origin.

### Testing the webhook locally

Paystack must be able to reach your local server. Run the app, expose port
3000 with a trusted HTTPS tunnel such as `ngrok http 3000`, then set the
Paystack test webhook URL to:

```text
https://YOUR-TUNNEL-HOST/api/payments/webhook
```

Use the Paystack dashboard's test-event tooling or a successful test
transaction to send `charge.success`. The handler verifies
`x-paystack-signature` with HMAC SHA512 over the exact raw request body, then
calls Paystack's transaction verify endpoint with the event reference before
settling. It checks the verified NGN amount against the pending order and
treats repeated deliveries idempotently.
The focused unit tests also cover valid, altered, and malformed signatures:

```powershell
npm test
```

Webhook testing requires a pending Paystack order created by the app; an
arbitrary reference is intentionally rejected. Never expose a live secret or
send real customer/payment data through an untrusted tunnel.

For a signed local smoke test, first create a pending order through the app and
use its actual order reference and exact total in kobo. In PowerShell:

```powershell
$env:PAYSTACK_SECRET_KEY = "sk_test_replace_with_your_test_secret"
$env:WEBHOOK_BODY = '{"event":"charge.success","data":{"reference":"PC-2026-000001","status":"success","amount":12850000,"currency":"NGN"}}'
$signature = node -e "process.stdout.write(require('crypto').createHmac('sha512', process.env.PAYSTACK_SECRET_KEY).update(process.env.WEBHOOK_BODY).digest('hex'))"
curl.exe -i -X POST http://localhost:3000/api/payments/webhook `
  -H "Content-Type: application/json" `
  -H "x-paystack-signature: $signature" `
  --data-binary "$env:WEBHOOK_BODY"
```

Replace the example reference and kobo amount with the pending order's values.
The webhook then independently verifies that reference with Paystack; a local
fake reference or amount will not settle an order.

### Real Paystack test checklist

Use only a Paystack **test** secret key and test customer/card data.

1. **Initialize:** complete contact and delivery in the app, then continue to
   payment. Confirm the server creates one pending order and Paystack receives
   its server-calculated total in kobo (NGN amount × 100). The browser should
   open a `https://checkout.paystack.com/` authorization URL.
2. **Pay with a test card:** use a current test card and instructions from
   Paystack's official documentation. Confirm the hosted page reports success
   and returns to `/checkout/confirmation` with the transaction reference.
3. **Verify:** confirm the site calls its server-side Paystack verify endpoint,
   checks the reference, NGN currency, success status, and exact kobo amount,
   then marks the order paid. Confirm the bag clears only after this succeeds.
4. **Receive a real webhook:** expose the local app through a trusted HTTPS
   tunnel, register `https://YOUR-TUNNEL-HOST/api/payments/webhook` in the
   Paystack test dashboard, and complete another test transaction. Confirm
   Paystack receives a successful response, the raw-body signature validates,
   and the handler performs its own transaction verification before settling.
5. **Confirm idempotency and records:** inspect the local order record and app
   server output. The order should be paid once, stock should be consumed once,
   and one mock confirmation should be logged even if Paystack retries the
   same event. Do not manually mark an unverified transaction as paid.

### Pending-order expiry and cleanup

Pending orders expire after 30 minutes, configured in
`src/config/checkout.ts`. Creation and settlement check expiry, and an
authenticated cleanup endpoint at `/api/checkout/cleanup` expires overdue
pending orders and releases their stock reservations. Configure a strong
`CRON_SECRET` in `.env.local` and schedule a GET or POST request with
`Authorization: Bearer <CRON_SECRET>` (for example, once every few minutes).
Paid orders are never changed by cleanup. If a verified Paystack payment arrives
after expiry, stock is checked again: available stock permits settlement;
otherwise the order is flagged for manual refund and a server error is logged
for the atelier to action.

### Confirmation access token

The server creates a random order access token and returns it with the order.
The checkout client stores it in `sessionStorage`, not in a URL query string.
Initialization and verification send it in JSON request bodies; order
confirmation reads it from session storage and sends it in the
`x-order-access-token` header. The Paystack return URL contains only the
transaction reference/order number, never the token.

The mock confirmation email transport constructs an order link whose token is
in the URL fragment (`#accessToken=...`), not the query string. Browsers do not
send fragments in HTTP requests or referrer headers. The confirmation page
captures the fragment into `sessionStorage` and immediately removes it from the
visible URL. A site-wide `Referrer-Policy: no-referrer` header provides an
additional safeguard. Replace the mock email transport before launch and keep
the same fragment-based handoff.

## Checkout storage and email

Orders and development inventory are stored through the `CheckoutRepository`
interface in `src/server/order-repository.ts`. The current implementation
persists to a local JSON file and serializes writes within one Node process.
When the project directory is read-only it falls back to temporary storage
with a one-time warning; that data is not durable across serverless instances.
It is not a production database or safe for multiple server instances.
Replace it with a transactional database implementation before production.
Stock is reserved when a pending order is created, released when an attempt
fails, is cancelled, or expires, and consumed only when payment is verified.

#### Moving local JSON storage to PostgreSQL

Implement the existing `CheckoutRepository` interface in
`src/server/order-repository.ts` using a PostgreSQL client and select it as the
production repository. The implementation must provide every interface method:

- `createOrder`, `getOrder`, and `getOrderByReference`
- `setAuthorizationUrl`, `claimPaymentInitialization`, and
  `releasePaymentInitialization`
- `expirePendingOrders` and `markPaymentFailed`
- `markPaid`
- `markConfirmationSent`, `claimConfirmation`, and
  `releaseConfirmationClaim`

Use database transactions and row-level locking (or equivalent conditional
updates) for:

- **Reserve stock:** make the idempotency-key check, conditional stock
  decrement, and pending-order insert one transaction. Roll back the complete
  operation if any line is unavailable.
- **Expire/release:** lock each eligible pending order, transition it to
  expired, and release its reservation in the same transaction. Never release
  stock for an already paid order.
- **Settle:** validate the verified amount/reference and expiry while holding
  the order lock. Consume an existing reservation exactly once, or re-check
  and reserve stock for a late success. If unavailable, persist the
  `manualRefundRequired` flag and late-payment timestamp atomically.
- **Failure/cancellation:** transition the pending order and release its
  reservation atomically.
- **Idempotent side effects:** claim confirmation email delivery with a
  conditional update so concurrent verification/webhook events cannot send
  duplicate confirmations.

Add unique constraints for order number, Paystack reference, and idempotency
key. Never rely on the current in-process queue for cross-instance locking.
The included in-memory checkout rate limiter is also per process; deploy a
shared rate-limit store (for example Redis) when running multiple instances.

`src/server/order-email.ts` is a mock confirmation transport that logs a
message and a fragment-protected confirmation link to the server console.
Replace it with a verified email provider and configure sender identity,
delivery monitoring, retry policy, and privacy controls before launch.

## Catalog and imagery

Products and the three editorial collections are in
`src/data/mock-products.ts`, exposed through `src/data/catalog.ts`. Product
definitions include prices in NGN, sizes, fits, colors, stock, fabrics,
composition, care, and image alt text. Product and editorial image slots are
mapped in `src/config/images.ts`. Missing files retain neutral stone
placeholders. `npm run check-images` lists expected paths and presence.

## Phase 5 pages and preview services

The editorial and client-care pages are available at `/lookbook`, `/about`,
`/bespoke`, `/contact`, `/fit-guide`, `/faq`, `/shipping-returns`, `/privacy`,
and `/terms`. Product pages include Product JSON-LD; `sitemap.xml` and
`robots.txt` are generated by the App Router. Set `SITE_URL` to the canonical
HTTPS site URL in the production build environment so metadata and sitemap
URLs are canonical.

Search filters the local catalog in the browser. Wishlist and bag data use
local storage. The account page is an explicitly labelled browser preview,
not authentication; its recent-order view only has access to a paid order
whose private token is already present in that browser. Configure a real
authentication provider before enabling customer accounts across devices.

Bespoke/contact enquiries and newsletter sign-ups are written to local JSON
files under `.data/` and rate-limited per process. They are preview services,
not a production email or CRM integration. Before launch, replace them with a
durable, access-controlled provider, define retention and deletion workflows,
and verify the final delivery, returns, privacy and legal terms. The current
shipping page intentionally does not invent return windows or delivery
estimates.

## Design and assets

Visit `/design` to review the design tokens, type scale, buttons, product
cards, section treatments, and supplied Pixzle Couture logo variants. The
original supplied logo artwork is preserved under `public/brand/`.

## Adding images

Replace files without changing code; use the paths below and keep filenames
lowercase. JPG, JPEG, PNG and WebP are accepted. Use about 80% quality and keep
each file under 400 KB.

- Product slots: `public/images/products/<product-slug>/1.jpg` through
  `4.jpg`; 4:5 portrait, minimum 1600 × 2000.
- Home hero: `public/images/hero/home.jpg`; 16:9, minimum 2400 × 1350.
- Collections: `public/images/collections/<collection-slug>.jpg`.
- Lookbook: `public/images/lookbook/01.jpg`, `02.jpg`, and onward; minimum
  2000 px on the long edge.

Centralized alt text and paths are in `src/config/images.ts`; product alt
overrides belong there too.

## Connect to GitHub

Create an empty GitHub repository, then connect and push the `master` branch.
Never commit `.env.local`; set deployment secrets in the hosting provider.

```powershell
git remote add origin https://github.com/<account>/<repository>.git
git push -u origin master
```

## Deploy a client demo

Import the repository into Vercel and set `DEMO_MODE=true`. Optionally set
`DEMO_PASSWORD` to enable the HTTP Basic Auth gate. Demo mode displays a
preview notice, forces mock payments, adds noindex/nofollow and disallows
crawling. Local JSON can be temporary on serverless hosts; use a database for
persistent shared demo orders.

## Before going live

Complete `LAUNCH-CHECKLIST.md` before production. Disable demo mode only after
production storage, real email, approved legal copy, domain, monitoring,
backups and Paystack live credentials/webhook are configured. Enquiry forms do
not accept file uploads; no upload types or sizes are accepted.
