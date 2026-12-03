import type { TypedSupabaseClient } from "$lib/supabase";
import type { Database } from "$lib/types/database.types";
import type { EshopAuthResult, EshopAuthSession, EshopAuthUser } from "@malyleo/eshop-hooks";
import type { AllSettings, GeneralSettings, BusinessSettings, ContactSettings, DeliverySettings, EmailSettings, IntegrationsSettings, LoyaltySettings, NotificationSettings, OrdersSettings, ProductsSettings, SeoSettings, SocialSettings } from "$lib/types/siteSettings";

declare global {
	namespace App {
		interface Locals {
			supabase: TypedSupabaseClient;
			safeGetSession: () => Promise<EshopAuthResult>;
			session: EshopAuthSession | null;
			user: EshopAuthUser | null;
			accountDeletionPending?: boolean;
			registrationRedirect?: boolean;
			cartItems: Array<{
				id: string;
				product_id: string;
				quantity: number;
			}>;
			tenant?: any; // Tenant info
			tenantId?: string; // Current tenant ID
		}

		interface Window {
			dataLayer: any[];
			fbq: any;
			clarity?: (...args: unknown[]) => void;
		}

		interface PageData {
			session: EshopAuthSession | null;
			user: EshopAuthUser | null;
		}

		interface ImportMetaEnv {
			VITE_BASE_URL: string;
			VITE_APP_NAME: string;
		}
	}
}

declare module "@microsoft/clarity" {
	const Clarity: {
		init(projectId: string): void;
		consent(consent?: boolean): void;
		consentV2(consentOptions?: {
			ad_Storage: "granted" | "denied";
			analytics_Storage: "granted" | "denied";
		}): void;
		identify(
			customId: string,
			customSessionId?: string,
			customPageId?: string,
			friendlyName?: string
		): void;
		setTag(key: string, value: string | string[]): void;
		event(eventName: string): void;
		upgrade(reason: string): void;
	};
	export default Clarity;
}

export {};
