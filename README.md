# Kashi Laundry Customer App V1

Android customer app for laundry booking requests in Varanasi.

## Build
GitHub Actions runs on pushes to `main` and can also be started manually from Actions.
The workflow creates the Capacitor Android project and uploads a debug APK artifact.

## Important
- WhatsApp destination is configured in `www/app.js`.
- Prices are demo prices and must be confirmed before accepting real customers.
- Orders are stored locally on the customer's device.
- WhatsApp messages are prefilled; the customer must press Send.
- A request is not a confirmed booking until the business confirms it.
- Do not commit credentials, customer data, or release signing keys.
