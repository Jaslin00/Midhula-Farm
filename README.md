# Midhula Farm Hut

Next.js 16, React 19 and Node.js 24. A single Node server needs persistent local storage for SQLite. The storefront supports English and Malayalam. The owner dashboard is in English.

## Local setup

From this folder run the following with Node 24 and npm.

    npm ci
    npm run setup
    npm run dev

Open http://localhost:3000 and /admin. Read SHOP_ADMIN_KEY from the private .env.local file created by setup. Setup preserves an existing key. Leave the key unset for WhatsApp-only operation. No real owner key, customer database, sessions or backups are shipped. Keep these out of public and version control.

## Check and launch

    npm run lint
    npm run build
    npm test
    npm start

The automated tests launch an isolated local production server on an available port with a temporary database and random key. Run them after building. They cover stock transitions, duplicate requests, stale edits, uploads, refunds, private fields, throttling, backup integrity and setup. Never point a browser test at a live customer database.

Before the production build, set NEXT_PUBLIC_SITE_URL to the final HTTPS origin without a trailing slash. Set NEXT_PUBLIC_WHATSAPP_NUMBER with country code, digits only. Localhost and NO_INDEX=1 disable indexing. Use a different owner key for production. Rotate it to invalidate old sessions. Set SHOP_DB to an absolute file path on a private persistent local volume. Use one process and a TLS reverse proxy. Avoid ephemeral serverless filesystems and network-mounted SQLite. Fonts are bundled locally. The public assets must be deployed alongside Next.

Set TRUST_PROXY=1 only behind an upstream that strips and replaces X-Real-IP and prevents direct access to Node. By default, rate limits are shared across users. Each five-minute window allows 10 sign-in attempts, 20 request submissions and 120 tracking checks per bucket. Apply separate edge limits too. Responses use same-site HttpOnly cookies, with Secure when served over HTTPS. Sign out on shared devices.

## Operations

* Products accept up to five images. Upload one JPEG, PNG or WebP per save, maximum 5 MB. A new photo becomes the cover. Select previous photos to remove them. Avoid sample images for live listings.
* Quantity is optional. A unit means one item, pair, trio or pack according to the listing. Requested orders do not reserve stock. Moving into confirmed, packed, dispatched or delivered deducts tracked stock once. Moving back to requested or cancelled restores it. For a dispatched order, confirm the actual return before restoring stock. A full refund alone does not restore inventory.
* Verify money in the provider dashboard before marking payment or a full refund. Links support approved Stripe and Razorpay hosts. The amount includes shipping. Reports exclude fully refunded orders from their original payment period. They are management summaries, not tax reports. Printed orders show saved values only. Shipping charges, courier status, payment collection and refunds are manual.
* The dashboard checks for changes every 30 seconds when visible. Refresh before editing if notified. A stale edit is rejected. The Website tab includes recent changes. This is a shared-owner system.
* Keep tracking references private. Anyone with the code can read the destination, order details and applicable payment link. Publish a retention policy and process correction or removal requests.

## Backups

Set BACKUP_DIR to a private directory outside the public tree. After the first database write run npm run backup. The command uses SQLite online backup and verifies integrity, excluding live sessions. Schedule it through the host, for example daily from the project directory. Encrypt backups at rest and keep an off-site copy. Test restoring a copy using a separate SHOP_DB before switching. Stop the app before a restore, preserve the existing database and its sidecars, and point SHOP_DB at the restored file under a fresh name.

## Owner launch checklist

- Confirm WhatsApp number, social profiles, business details, fish photos, species descriptions and prices.
- Review the bilingual text with a Malayalam speaker. MALAYALAM.txt lists source locations.
- Approve shipping areas, arrival guarantee, returns, cancellation, refund and privacy terms. The site presents guidance, not a binding guarantee.
- Test a real device, a real courier route and a provider sandbox checkout before selling. The site does not send messages automatically.

## v2 changes and verification

This version is based on Midhula-Farm-Hut-Optimized.zip. The Tested archive was unavailable. Node 24 is required. The preview database is temporary. Store live data on a separate persistent volume.

The product page now uses stable IDs and structured metadata. Basket quantities follow live availability. A stale or removed product cannot be submitted when the refreshed inventory is available. Tracking sends only the reference, and the tracking response suppresses payment links after payment or cancellation. The copy and forget buttons handle references stored in this browser. Forgetting a code does not delete an order. Take care on shared devices.

The report calendar follows Asia/Kolkata regardless of the owner's device. Merchandise equals net receipts less shipping. The payment export uses ISO timestamps. Status-only edits preserve the payment and refund flags when omitted. A manual refund still requires confirmation with the payment provider.

Run npm test after npm run build. The tests use a temporary database, verify media, retries, conflicting revisions, inventory deductions and reversals, payment visibility, refund retention, backup contents, rate limits and setup. The backup utility checks integrity and removes sessions and rate-limit history before publishing the completed file. Schedule and encrypt backups on the host. Test the live recovery process before selling.
