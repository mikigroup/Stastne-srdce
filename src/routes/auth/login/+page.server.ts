import { fail, redirect } from "@sveltejs/kit";
import { reactivateAccountAfterLogin } from "@malyleo/eshop-auth";
import type { Actions, PageServerLoad } from "./$types";
import { sendAccountReactivationEmail } from '$lib/services/gdprEmailService';
import { ROUTES } from "$lib/constants/routes";

const INVALID_CREDENTIALS_MESSAGE =
	"Neplatné přihlašovací údaje. Zkontrolujte prosím e-mail a heslo.";

function getLoginErrorMessage(error: { message?: string; code?: string }): string {
	if (error.code === "email_not_confirmed") {
		return "E-mail ještě nebyl potvrzen. Zkontrolujte prosím doručenou poštu a klikněte na odkaz v e-mailu.";
	}
	if (error.code === "invalid_credentials") {
		return INVALID_CREDENTIALS_MESSAGE;
	}
	return error.message || "Nepodařilo se přihlásit. Zkuste to prosím znovu.";
}

export const load: PageServerLoad = async ({ url }) => {
	const message = url.searchParams.get("message");
	
	return {
		message
	};
};

export const actions: Actions = {
	handleLogin: async ({ request, url, locals: { supabase } }) => {
		const formData = await request.formData();
		const email = (formData.get("email") as string)?.trim().toLowerCase();
		const password = (formData.get("password") as string)?.trim();

		if (!email || !password) {
			return fail(400, {
				message: {
					success: false,
					display: "Vyplňte prosím e-mail i heslo."
				},
				email
			});
		}

		const { data, error } = await supabase.auth.signInWithPassword({
			email,
			password
		});

		if (error) {
			console.error("[LOGIN] Auth error:", { code: error.code, message: error.message, email });
			return fail(400, {
				message: {
					success: false,
					display: getLoginErrorMessage(error)
				},
				email
			});
		}

		if (data.user) {
			try {
				const reactivation = await reactivateAccountAfterLogin(supabase, data.user.id);
				if (reactivation.reactivated) {
					try {
						await sendAccountReactivationEmail({
							email: reactivation.email || data.user.email!,
							firstName: reactivation.firstName,
							lastName: reactivation.lastName,
							baseUrl: url.origin
						});
					} catch (emailError) {
						console.error('⚠️ [LOGIN] Failed to send reactivation email:', emailError);
					}
				}
			} catch (postReactivationError) {
				console.error('❌ [LOGIN] Error in post-reactivation process:', postReactivationError);
			}

			// 🔧 KROK 3: Zkontrolovat registration_status a přesměrovat podle potřeby
			try {
				const { data: profile, error: profileError } = await supabase
					.from('profiles')
					.select('registration_status')
					.eq('id', data.user.id)
					.single();

				if (!profileError && profile) {
					// Pokud je registrace nedokončená, přesměrovat na complete stránku
					if (profile.registration_status !== 'completed') {
						throw redirect(303, ROUTES.AUTH.SIGNUP_COMPLETE);
					}
				}
			} catch (redirectError) {
				// Pokud je to redirect, nechat ho projít
				if (redirectError instanceof Response) {
					throw redirectError;
				}
				console.error('❌ [LOGIN] Error checking registration status:', redirectError);
			}

			throw redirect(303, ROUTES.MAIN.OBEDY);
		}

		return fail(500, {
			message: {
				success: false,
				display: "Nastala neočekávaná chyba při přihlašování."
			}
		});
	}
};
