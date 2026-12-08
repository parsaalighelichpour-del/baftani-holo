# Baftani Holo 5.0 — Push notifications

This branch contains the first Web Push implementation layer:
- Service worker to display background push events and handle notification clicks.
- Browser client to request permission and store a signed-in customer's subscription.
- Supabase SQL table with row-level security.

Before subscriptions can work:
1. Apply supabase-push-notifications.sql in the Supabase SQL Editor.
2. Generate a VAPID key pair and put only the public key in helo-push.js.
3. Keep the private VAPID key in Supabase Edge Function Secrets; never commit it.
4. Deploy a server-side Web Push sender (Edge Function) using the private key. Automatic order/status/marketing triggers are not enabled yet.

The site is hosted under /baftani-holo/, so worker paths are relative to the GitHub Pages project path.
