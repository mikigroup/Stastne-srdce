import { createClient, type SupabaseClient, type User } from '@supabase/supabase-js';
import { ensurePendingCustomerProfile as ensureProfile } from '@malyleo/eshop-auth';
import type { Database } from '$lib/types/database.types';
import { PRIVATE_SBUrl, PRIVATE_ServiceKey } from '$env/static/private';
import { PUBLIC_TENANT } from '$env/static/public';

const adminSupabase = createClient<Database>(PRIVATE_SBUrl, PRIVATE_ServiceKey, {
	auth: { autoRefreshToken: false, persistSession: false }
});

/** Profil a členství v tenantu po potvrzení emailu. Tenant je pevný obchod Šťastného srdce. */
export async function ensurePendingCustomerProfile(
	user: Pick<User, 'id' | 'email'>,
	client: SupabaseClient<Database> = adminSupabase
) {
	return ensureProfile(client, user, PUBLIC_TENANT);
}

export { adminSupabase as signupConfirmAdminClient };
