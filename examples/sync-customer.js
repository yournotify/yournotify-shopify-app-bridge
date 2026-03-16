import { createYournotifySyncClient } from '../src/index.js';
const client = createYournotifySyncClient({ apiKey: process.env.YOURNOTIFY_API_KEY });
client.syncCustomer({ id: 1, email: 'person@example.com' }, 123).then(console.log);
