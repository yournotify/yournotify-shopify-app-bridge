# Yournotify Shopify App Bridge

Helpers for embedding Yournotify inside Shopify apps and syncing store events to the current Yournotify API.

## Install

```bash
npm install yournotify-shopify-app-bridge
```

## Embedded Redirect

```js
import { buildEmbedRedirect } from 'yournotify-shopify-app-bridge';

const redirectUrl = buildEmbedRedirect({
	shop: 'store.myshopify.com',
	host: 'encoded-host',
	path: '/settings',
});
```

## Customer and Order Sync

```js
import { createYournotifySyncClient } from 'yournotify-shopify-app-bridge';

const yournotify = createYournotifySyncClient({ apiKey: process.env.YOURNOTIFY_API_KEY });

await yournotify.validateAuth();
await yournotify.syncCustomer(shopifyCustomer, 123);
await yournotify.syncOrderCustomer(shopifyOrder, 123);
```

## Campaign Helpers

```js
await yournotify.createOrderEmail({
	name: 'Order confirmation',
	subject: 'Thanks for your order',
	html: '<p>Your order is confirmed.</p>',
	from: 'orders@example.com',
	email: 'person@example.com',
});

await yournotify.createAbandonedCheckoutSMS({
	name: 'Abandoned checkout',
	from: 'SHOP',
	text: 'Complete your checkout',
	telephone: '+2348100000000',
});
```

## Publisher ads theme extension

`extensions/yournotify-ads` is a Shopify Theme App Extension. Register a Shopify Partner app, link this repository to it with the Shopify CLI, and deploy the extension to a development store before release. This repository does not currently include a registered app ID or an installation distribution configuration.

In the theme editor, add **Apps → Yournotify Ad** to a compatible section. Enter the **publisher public key** and **placement ID** from the Yournotify publisher property. Register the store's exact public origin (including its custom domain, if used) in that property. Do not use an account API key or publisher server secret in theme settings.

Test mode defaults to on and is always forced on inside Shopify's theme editor. Switch it off only for an approved, active publisher property. Anonymous viewer persistence defaults to off. The shared hosted SDK handles requests, viewability, clicks, no-fill, delivery deduplication and publisher earnings; the extension never calculates earnings independently. Theme-section reloads and page lifecycle events destroy old measurement handles before mounting new units.

Before public distribution: install in a development store; test adding, moving and removing blocks; check no-fill, mobile layout and CSP; verify test events in the Yournotify publisher report; then verify live serving on an approved property. Shopify app registration, installation and marketplace/distribution checks remain required.
