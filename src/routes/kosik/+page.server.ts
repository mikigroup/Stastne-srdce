import type { Actions, RequestEvent } from "./$types";
import { fail } from "@sveltejs/kit";
import { PUBLIC_TENANT } from "$env/static/public";
import { sendDeveloperAlert, type OrderFailurePhase } from "$lib/email";
import {
	buildOrderItemsEmailHtml,
	createOrderConfirmationEmailTemplate
} from "$lib/emailTemplates/orderConfirmationTemplate";
import { sendCustomerMail } from "$lib/server/tenantEmail";
import { placeCustomerOrder } from "@malyleo/eshop-core";
import { checkAndUpdateRegistrationStatus } from "$lib/services/registrationStatusService";
import { ROUTES } from "$lib/constants/routes";

export const prerender = false;

type CartLine = { variantId: string; quantity: number; price: number };

function cartLinesFrom(cartItems: unknown): CartLine[] {
	if (!Array.isArray(cartItems)) return [];
	return cartItems.flatMap((item) => {
		if (!item || typeof item !== "object") return [];
		const variants = (item as { variants?: unknown }).variants;
		if (!Array.isArray(variants)) return [];
		return variants.map((variant) => {
			const row =
				variant && typeof variant === "object" ? (variant as Record<string, unknown>) : {};
			return {
				variantId: String(row.id ?? ""),
				quantity: Number(row.quantity) || 0,
				price: Number(row.price) || 0
			};
		});
	});
}

function errorParts(error: unknown): {
	code: string;
	message: string;
	details: string;
	hint: string;
} {
	if (error && typeof error === "object") {
		const record = error as Record<string, unknown>;
		const message =
			typeof record.message === "string"
				? record.message
				: error instanceof Error
					? error.message
					: "Neznámá chyba";
		return {
			code: typeof record.code === "string" ? record.code : "",
			message,
			details: typeof record.details === "string" ? record.details : "",
			hint: typeof record.hint === "string" ? record.hint : ""
		};
	}
	if (error instanceof Error) {
		return { code: "", message: error.message, details: "", hint: "" };
	}
	return { code: "", message: error ? String(error) : "Neznámá chyba", details: "", hint: "" };
}

export const actions: Actions = {
	sendOrder: async ({ request, url, locals: { supabase, safeGetSession, tenantId } }: RequestEvent) => {
		const { session, user } = await safeGetSession();

		if (!session || !user) {
			return {
				success: false,
				type: 'failure',
				message: "Pro vytvoření objednávky se musíte přihlásit.",
				redirectUrl: "/prihlaseni?redirect=/kosik"
			};
		}

		const email = user.email;
		if (!email) {
			return {
				success: false,
				type: 'failure',
				message: "Email uživatele není k dispozici"
			};
		}

		let reportCart: unknown[] = [];
		let reportPieces = 0;
		let reportPrice = 0;
		let reportTenant = tenantId ?? PUBLIC_TENANT;

		const reportFailure = async (phase: OrderFailurePhase, message: string, cause?: unknown) => {
			const parts = errorParts(cause);
			let developerNotified = false;
			try {
				developerNotified = await sendDeveloperAlert({
					phase,
					tenantId: reportTenant,
					userId: user.id,
					customerEmail: email,
					errorCode: parts.code,
					errorMessage: parts.message,
					errorDetails: parts.details,
					errorHint: parts.hint,
					cartLines: cartLinesFrom(reportCart),
					totalPieces: reportPieces,
					totalPrice: reportPrice
				});
			} catch (notifyError) {
				console.error("Hlášení vývojáři se nepodařilo odeslat:", notifyError);
			}
			return fail(500, {
				success: false,
				message,
				developerNotified
			});
		};

		try {
			const formData = await request.formData();
			const note = formData.get("note") as string;
			const timeSlot = formData.get("timeSlot") as string;
			const cartItemsStr = formData.get("cartItems");

			if (!cartItemsStr) {
				return {
					success: false,
					type: 'failure',
					message: "Košík je prázdný."
				};
			}

			const cartItems = JSON.parse(cartItemsStr as string);
			reportCart = cartItems;
			const totalPieces = cartItems.reduce(
				(sum: number, item: any) =>
					sum +
					item.variants.reduce(
						(variantSum: number, variant: any) =>
							variantSum + (variant.quantity || 0),
						0
					),
				0
			);

			const totalPrice = cartItems.reduce(
				(sum: number, item: any) =>
					sum +
					item.variants.reduce(
						(variantSum: number, variant: any) =>
							variantSum + (variant.price || 0) * (variant.quantity || 0),
						0
					),
				0
			);
			reportPieces = totalPieces;
			reportPrice = totalPrice;

			const { data: productsData } = await supabase
				.from('site_settings')
				.select('value')
				.eq('key', 'products')
				.eq('tenant_id', tenantId ?? PUBLIC_TENANT)
				.single();

			let productsSettings = null;
			if (productsData?.value) {
				productsSettings = typeof productsData.value === 'string'
					? JSON.parse(productsData.value)
					: productsData.value;
			}

			const definedSlots = Array.isArray(productsSettings?.timeSlots) ? productsSettings.timeSlots : [];
			if (productsSettings?.timeSlotsEnabled && definedSlots.length > 0 && !timeSlot?.trim()) {
				return {
					success: false,
					type: 'failure',
					message: 'Vyberte čas vyzvednutí objednávky.'
				};
			}

			const resolvedTenantId = tenantId ?? PUBLIC_TENANT;
			reportTenant = resolvedTenantId;

			const registrationCheck = await checkAndUpdateRegistrationStatus(supabase, user.id, email);
			const placed = await placeCustomerOrder({
				supabase,
				tenantId: resolvedTenantId,
				userId: user.id,
				email,
				cartItems,
				note,
				timeSlot,
				allowGuestOrders: false,
				registrationComplete: registrationCheck.isComplete,
				missingFields: registrationCheck.validationResult.missingFields
			});

			if (!placed.ok) {
				if (
					placed.alert &&
					(placed.phase === "profil" ||
						placed.phase === "kapacita" ||
						placed.phase === "rpc" ||
						placed.phase === "prazdna_odpoved" ||
						placed.phase === "vyjimka")
				) {
					return reportFailure(placed.phase, placed.message, placed.cause);
				}
				return {
					success: false,
					type: "failure",
					message: placed.message
				};
			}

			reportPrice = placed.totalPrice;

			try {
				await sendOrderConfirmationEmail(
					email,
					placed.order.order_number?.toString() || placed.order.id || "unknown",
					cartItems,
					placed.totalPrice,
					placed.totalPieces,
					note,
					placed.shippingLabel,
					`${url.origin}${ROUTES.MAIN.PROFILE}`
				);
			} catch (emailError) {
				console.error("Chyba při odesílání potvrzovacího emailu:", emailError);
			}

			const orderId = placed.order.order_number || placed.order.id;

			return {
				success: true,
				type: 'success',
				message: "Objednávka byla úspěšně vytvořena.",
				orderId: orderId,
				redirectUrl: `/thankyou?order=${orderId}`
			};
		} catch (error) {
			console.error("Chyba při zpracování objednávky:", error);
			return reportFailure(
				"vyjimka",
				"Při zpracování objednávky došlo k chybě.",
				error
			);
		}
	}
};

async function sendOrderConfirmationEmail(
	email: string,
	orderId: string,
	items: Parameters<typeof createOrderConfirmationEmailTemplate>[0]["items"],
	totalPrice: number,
	totalPieces: number,
	note: string | null,
	shippingLabel: string,
	orderUrl: string
) {
	await sendCustomerMail({
		to: email,
		subject: `Šťastné srdce — objednávka ${orderId}`,
		templateKey: "orderConfirmEmailTemplate",
		variables: {
			orderNumber: orderId,
			orderItems: buildOrderItemsEmailHtml(items),
			totalPieces,
			orderTotal: totalPrice,
			orderNote: note ?? ""
		},
		fallbackHtml: createOrderConfirmationEmailTemplate({
			orderId,
			items,
			totalPrice,
			totalPieces,
			note,
			shippingLabel,
			orderUrl
		})
	});
}
