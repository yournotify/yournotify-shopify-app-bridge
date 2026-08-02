export function buildEmbedRedirect({ shop, host, path = '/' }) {
	const url = new URL(`https://${shop}/admin/apps`);
	url.searchParams.set('host', host);
	url.searchParams.set('path', path);
	return url.toString();
}

export function createYournotifySyncClient({ apiKey, apiUrl = 'https://api.yournotify.com/', timeout = 30000, maxRetries = 2 } = {}) {
	if (!apiKey || !String(apiKey).trim()) throw new Error('Yournotify API key is required.');
	const base = String(apiUrl).replace(/\/+$/, '') + '/';
	const request = async (endpoint, method = 'GET', data = undefined) => {
		const idempotency=data?.idempotency_key||data?.event_id; const retryable=['GET','HEAD','PUT','DELETE'].includes(method)||Boolean(idempotency)||endpoint==='automations/events/batch';
		for(let attempt=0;;attempt++){
			const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),timeout);
			try{const res=await fetch(base + String(endpoint).replace(/^\//, ''), {method,signal:controller.signal,headers:{Authorization:`Bearer ${apiKey}`,Accept:'application/json',...(data===undefined?{}:{'Content-Type':'application/json'}),...(idempotency?{'Idempotency-Key':String(idempotency)}:{})},body:data===undefined?undefined:JSON.stringify(data)});const body=await res.json().catch(()=>({}));if(res.ok)return body;if(!retryable||attempt>=maxRetries||(res.status!==429&&res.status<500)){const error=new Error(body?.message||`Yournotify API request failed with status ${res.status}.`);error.status=res.status;throw error;}const retryAfter=Number(res.headers?.get?.('retry-after'));await new Promise(resolve=>setTimeout(resolve,Number.isFinite(retryAfter)?retryAfter*1000:250*(2**attempt)));}
			catch(error){if(error?.status||!retryable||attempt>=maxRetries)throw error;await new Promise(resolve=>setTimeout(resolve,250*(2**attempt)));}finally{clearTimeout(timer);}
		}
	};
	const customerPayload = (customer, listId) => ({
		email: customer?.email || null,
		telephone: customer?.phone || customer?.default_address?.phone || null,
		name: [customer?.first_name, customer?.last_name].filter(Boolean).join(' '),
		lists: listId ? [listId] : [],
		attribs: { source: 'shopify', shopify_customer_id: customer?.id, accepts_marketing: customer?.accepts_marketing ?? null },
	});
	const eventId = () => globalThis.crypto?.randomUUID?.() || `evt_${Date.now()}_${Math.random().toString(36).slice(2)}`;
	const normalizeEvent = (input = {}) => ({ ...input, event_id: input.event_id || input.idempotency_key || eventId(), occurred_at: input.occurred_at || new Date().toISOString() });
	return {
		request,
		validateAuth: () => request('auth/me'),
		syncCustomer: (customer, listId) => request('contacts', 'POST', customerPayload(customer, listId)),
		syncOrderCustomer: (order, listId) => request('contacts', 'POST', customerPayload(order?.customer || { email: order?.email, phone: order?.phone }, listId)),
		createAbandonedCheckoutSMS: ({ name, sender, text, telephone, status = 'draft' }) => request('campaigns', 'POST', { name, from: sender, sender, text, body: text, status, channel: 'sms', lists: telephone ? [{ telephone }] : [] }),
		createOrderEmail: ({ name, subject, html, text = '', from, email, status = 'draft' }) => request('campaigns', 'POST', { name, subject, html, body: html, text, from, from_email: from, status, channel: 'email', lists: email ? [{ email }] : [] }),
		trackLoyaltyEvent: (programId, data = {}) => request(`loyalty/programs/${programId}/events`, 'POST', data),
		getLoyaltyMember: (programId, subscriberId) => request(`loyalty/programs/${programId}/members/${subscriberId}`),
		redeemLoyaltyReward: (programId, data = {}) => request(`loyalty/programs/${programId}/redeem`, 'POST', data),
		trackReferralEvent: (programId, data = {}) => request(`referrals/programs/${programId}/events`, 'POST', data),
		getReferralProgram: (programId) => request(`referrals/programs/${programId}`),
		sendReward: (data = {}) => request('rewards/send', 'POST', data),
		identify: (externalIdOrData, traits = {}) => request('automations/identify', 'POST', typeof externalIdOrData === 'string' ? { external_id: externalIdOrData, ...traits } : externalIdOrData),
		track: (eventOrData, properties = {}, options = {}) => request('automations/events', 'POST', normalizeEvent(typeof eventOrData === 'string' ? { event: eventOrData, properties, ...options } : eventOrData)),
		trackBatch: (events = [], options = {}) => request('automations/events/batch', 'POST', { events: events.map(normalizeEvent), ...options }),
		alias: (data = {}) => request('automations/alias', 'POST', data),
		trackCustomerCreated: (customer) => request('automations/events', 'POST', { event: 'account.created', external_id: String(customer?.id || ''), email: customer?.email, telephone: customer?.phone, name: [customer?.first_name, customer?.last_name].filter(Boolean).join(' '), traits: customerPayload(customer).attribs, idempotency_key: `shopify:customer:${customer?.id}:created` }),
		trackOrderCompleted: (order) => request('automations/events', 'POST', { event: 'order.completed', external_id: String(order?.customer?.id || order?.email || ''), email: order?.email, telephone: order?.phone, properties: { order_id: String(order?.id || ''), amount: Number(order?.total_price || 0), currency: order?.currency, line_items: order?.line_items || [] }, idempotency_key: `shopify:order:${order?.id}:completed`, integration_id: 'shopify' }),
	};
}
