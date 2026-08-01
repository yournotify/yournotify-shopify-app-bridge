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
	sender: 'SHOP',
	text: 'Complete your checkout',
	telephone: '+2348100000000',
});
```
