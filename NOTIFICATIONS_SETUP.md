# Reservation welcome-message integration

## What works in this starter
- Every submitted reservation request is saved to the browser demo store.
- The guest immediately sees a branded Namaste welcome and an acknowledgement containing the request reference, guest count, date and time.
- The UI explicitly says the request is awaiting restaurant confirmation. It does not falsely label a request as a confirmed booking.
- `notification-config.js` supports an optional server endpoint. Leave `endpoint` empty until a secure backend is deployed.

## To enable real WhatsApp, SMS or email delivery
1. Deploy a backend endpoint (for example `/api/reservation-notification`) over HTTPS.
2. Store the WhatsApp Business Cloud API, SMS provider or email provider credentials as server-side environment secrets. Never put access tokens or API keys in `notification-config.js`, HTML, or browser JavaScript.
3. Validate the reservation payload on the server, apply per-IP and per-phone rate limits, and log provider delivery IDs without logging unnecessary personal data.
4. The reservation form includes an optional opt-in checkbox. Only send external messages when the guest has checked it; record the consent timestamp and channel on the server. Obtain and record consent for the chosen communication channel. Follow the provider's approved WhatsApp template and opt-in rules for business-initiated messages.
5. Configure `window.ANSUYA_NOTIFICATION_CONFIG.endpoint` in `notification-config.js` to your HTTPS endpoint. The browser sends a `reservation.requested` event to that endpoint.
6. Have the server send a request acknowledgement. Send a separate confirmed-booking message only after staff approves the reservation. Handle retries idempotently using the reservation ID.
7. Test delivery failures, duplicate submissions, invalid phone numbers, opt-outs and staff cancellation before production use.

The included project is a static demo. Real external message delivery is not active until the backend and provider are configured. Do not expose provider credentials in the frontend.
