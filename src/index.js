export function buildEmbedRedirect({ shop, host, path = '/' }) {
	const url = new URL(`https://${shop}/admin/apps`);
	url.searchParams.set('host', host);
	url.searchParams.set('path', path);
	return url.toString();
}

export function createYournotifySyncClient({ apiKey, apiUrl = 'https://api.yournotify.com/' } = {}) {
	if (!apiKey || !String(apiKey).trim()) throw new Error('Yournotify API key is required.');
	const base = String(apiUrl).replace(/\/+$/, '') + '/';
	const request = async (endpoint, method = 'GET', data = undefined) => {
		const res = await fetch(base + String(endpoint).replace(/^\//, ''), {
			method,
			headers: { Authorization: `Bearer ${apiKey}`, Accept: 'application/json', ...(data === undefined ? {} : { 'Content-Type': 'application/json' }) },
			body: data === undefined ? undefined : JSON.stringify(data),
		});
		const body = await res.json().catch(() => ({}));
		if (!res.ok) throw new Error(body?.message || `Yournotify API request failed with status ${res.status}.`);
		return body;
	};
	const customerPayload = (customer, listId) => ({
		email: customer?.email || null,
		telephone: customer?.phone || customer?.default_address?.phone || null,
		name: [customer?.first_name, customer?.last_name].filter(Boolean).join(' '),
		lists: listId ? [listId] : [],
		attribs: { source: 'shopify', shopify_customer_id: customer?.id, accepts_marketing: customer?.accepts_marketing ?? null },
	});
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
	};
}
