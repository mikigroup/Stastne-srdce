import { createEshopHandle } from '@malyleo/eshop-hooks';
import { PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_ANON_KEY, PUBLIC_TENANT } from '$env/static/public';
import { PRIVATE_SBUrl, PRIVATE_ServiceKey } from '$env/static/private';

export const handle = createEshopHandle({
	supabaseUrl: PUBLIC_SUPABASE_URL,
	supabaseAnonKey: PUBLIC_SUPABASE_ANON_KEY,
	supabaseServiceUrl: PRIVATE_SBUrl,
	supabaseServiceKey: PRIVATE_ServiceKey,
	resolveTenant: { tenantId: PUBLIC_TENANT },
	adminAppUrl: 'https://app.malyleo.cz'
});
