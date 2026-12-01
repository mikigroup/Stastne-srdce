<script lang="ts">
	import "./app.css";
	import "./banner.css";
	import { page } from "$app/state";
	import { browser } from "$app/environment";
	import { cubicOut } from "svelte/easing";
	import { prefersReducedMotion } from "svelte/motion";
	import { fade, fly } from "svelte/transition";
	import GDPR from "$lib/gdpr/Gdpr.svelte";
	import { beforeNavigate, invalidate } from "$app/navigation";
	import { onMount } from "svelte";
	import Header from "$lib/component/Header.svelte";
	import Footer from "$lib/component/Footer.svelte";
	import { injectSpeedInsights } from "@vercel/speed-insights/sveltekit";
	import { cookieStore } from '$lib/stores/cookieStore';
	import { syncClarity } from '$lib/analytics/clarity';
	import type { Profile } from "$lib/types/profile";
	import type { SupabaseClient } from '@supabase/supabase-js';
	import type { AuthSession, AuthUser } from '$lib/types/auth';
	import type { GeneralSettings } from '$lib/constants/defaultSettings';
	import { brandScale } from '$lib/brandColors';
	import { ROUTES } from "$lib/constants/routes";
	import { UNIFIED_DEFAULT_SETTINGS } from "$lib/constants/defaultSettings";

	interface Props {
		data: {
		session: AuthSession | null;
		supabase: SupabaseClient | null;
		user: AuthUser | null;
		settings: {
			general: any;
			contact: any;
			social: any;
			seo: any;
			appearance: any;
		};
		generalSettings: GeneralSettings | undefined;
		profile: Profile | null;
	};
		children?: import('svelte').Snippet;
	}

	let { data, children }: Props = $props();
	let supabase = $derived(data.supabase);
	let session = $derived(data.session);
	let user = $derived(data.user);
	let profile = $derived(data.profile);

	let showRegistrationBanner = $derived(browser && session && user && profile && profile.registration_status !== "completed" && !page.url.pathname.startsWith(ROUTES.AUTH.SIGNUP_COMPLETE));

	onMount(() => {
		injectSpeedInsights();
		const stopClarity = cookieStore.subscribe((categories) => {
			void syncClarity(categories);
		});

		if (supabase) {
			const authStateChange = supabase.auth.onAuthStateChange((event) => {
				if (event === "SIGNED_OUT") {
					invalidate("supabase:auth");
				}
			});

			return () => {
				stopClarity();
				try {
					if (authStateChange?.data?.subscription) {
						authStateChange.data.subscription.unsubscribe();
					}
				} catch (error) {
					console.warn('Chyba při odstraňování auth subscription:', error);
				}
			};
		}

		return () => stopClarity();
	});

	const cookieName = 'stastne_srdce_cookies';
	let bannerHidden = $state(false);
	let cookieSettingsRequested = $state(false);
	let showBanner = $derived(browser && !bannerHidden && !cookieStore.hasConsent());

	function openCookieSettings() {
		cookieSettingsRequested = true;
	}

	function closeCookieSettings() {
		bannerHidden = true;
		cookieSettingsRequested = false;
	}

	let seoSettings = $derived(data.settings?.seo);
	let generalSettings = $derived(data.settings?.general);
	let pagePath = $derived(page.url.pathname === "/" ? "/" : page.url.pathname.replace(/\/$/, ""));
	let pageEntry = $derived.by(() => {
		const pages = seoSettings?.pages;
		const defaults = UNIFIED_DEFAULT_SETTINGS.seo.pages as Record<
			string,
			{ title?: unknown; description?: unknown }
		>;
		const saved = pages && typeof pages === "object" ? (pages as Record<string, unknown>)[pagePath] : null;
		const entry = saved ?? defaults[pagePath];
		if (!entry || typeof entry !== "object") return null;
		return entry as { title?: unknown; description?: unknown };
	});
	let pageTitle = $derived(typeof pageEntry?.title === "string" ? pageEntry.title.trim() : "");
	let pageDescription = $derived(
		typeof pageEntry?.description === "string" ? pageEntry.description.trim() : ""
	);
	let shopName = $derived(
		typeof generalSettings?.shopName === "string" ? generalSettings.shopName.trim() : ""
	);
	let documentTitle = $derived.by(() => {
		if (pageTitle) return shopName ? `${pageTitle} - ${shopName}` : pageTitle;
		if (seoSettings?.metaTitle) return shopName ? `${seoSettings.metaTitle} - ${shopName}` : seoSettings.metaTitle;
		if (shopName) return `Zdravé stravování a rozvoz jídla - ${shopName}`;
		return "";
	});
	let documentDescription = $derived(pageDescription || seoSettings?.metaDescription || "");
	let appearanceSettings = $derived(data.settings?.appearance);
	let pageLoading = $state(false);
	let loadingToken = 0;

	beforeNavigate((nav) => {
		if (nav.willUnload) return;

		const token = ++loadingToken;
		pageLoading = true;
		const started = Date.now();

		nav.complete.finally(() => {
			const minimum = prefersReducedMotion.current ? 0 : 700;
			const remaining = Math.max(0, minimum - (Date.now() - started));
			setTimeout(() => {
				if (token === loadingToken) pageLoading = false;
			}, remaining);
		});
	});
	let brand = $derived.by(() => {
		const colors = appearanceSettings?.brandColors;
		return brandScale(colors?.fill, colors?.line);
	});

	let reducedMotion = $derived(prefersReducedMotion.current);
	let pageEnter = $derived({
		y: reducedMotion ? 0 : 12,
		duration: reducedMotion ? 0 : 260,
		opacity: 0,
		easing: cubicOut
	});
	let pageLeave = $derived({
		duration: reducedMotion ? 0 : 160,
		easing: cubicOut
	});

	function hideLeavingPage(event: Event) {
		const node = event.currentTarget;
		if (node instanceof HTMLElement) node.inert = true;
	}
</script>

<svelte:body
	style:--brand-50={brand[50]}
	style:--brand-100={brand[100]}
	style:--brand-200={brand[200]}
	style:--brand-500={brand[500]}
	style:--brand-600={brand[600]}
	style:--brand-700={brand[700]}
	style:--brand-800={brand[800]}
	style:--brand-900={brand[900]}
/>

<svelte:head>
	{#if seoSettings?.metaAuthor}
		<meta name="author" content={seoSettings.metaAuthor} />
	{/if}

	{#if seoSettings?.metaCopyright}
		<meta name="copyright" content={seoSettings.metaCopyright} />
	{/if}

	{#if seoSettings?.metaRobots}
		<meta name="robots" content={seoSettings.metaRobots} />
	{/if}

	{#if documentTitle && !page.error}
		<title>{documentTitle}</title>
	{/if}

	<link rel="canonical" href="https://www.stastnesrdce.cz{page.url.pathname}" />

	{#if page.url.pathname.startsWith('/auth')}
		<meta name="robots" content="noindex, nofollow" />
	{/if}

	{#if documentDescription}
		<meta name="description" content={documentDescription} />
	{/if}

	{#if seoSettings?.metaKeywords}
		<meta name="keywords" content={seoSettings.metaKeywords} />
	{/if}

	{#if seoSettings?.ogType}
		<meta property="og:type" content={seoSettings.ogType} />
	{/if}

	{#if seoSettings?.ogUrl}
		<meta property="og:url" content={seoSettings.ogUrl} />
	{/if}

	{#if seoSettings?.ogLocale}
		<meta property="og:locale" content={seoSettings.ogLocale} />
	{/if}

	{#if documentTitle}
		<meta property="og:title" content={documentTitle} />
	{/if}

	{#if documentDescription}
		<meta property="og:description" content={documentDescription} />
	{/if}

	{#if seoSettings?.ogImage}
		<meta property="og:image" content={seoSettings.ogImage} />
	{/if}

	{#if seoSettings?.twitterCard}
		<meta name="twitter:card" content={seoSettings.twitterCard} />
	{/if}

	{#if documentTitle}
		<meta name="twitter:title" content={documentTitle} />
	{/if}

	{#if documentDescription}
		<meta name="twitter:description" content={documentDescription} />
	{/if}

	{#if appearanceSettings && 'favicon' in appearanceSettings && appearanceSettings.favicon}
		<link rel="icon" href={String(appearanceSettings.favicon)} sizes="any" />
	{/if}

	{#if seoSettings?.appleTouchIcon}
		<link rel="apple-touch-icon" href={seoSettings.appleTouchIcon} />
	{/if}

	{#if seoSettings?.webManifest}
		<link rel="manifest" href={seoSettings.webManifest} />
	{/if}

	{#if seoSettings?.customHeadScripts}
		{@html seoSettings.customHeadScripts}
	{/if}

	{#if seoSettings?.googleAnalyticsEnabled && seoSettings?.googleAnalyticsId}
		<script async src="https://www.googletagmanager.com/gtag/js?id={seoSettings.googleAnalyticsId}"></script>
		<script>
			window.dataLayer = window.dataLayer || [];
			function gtag(){dataLayer.push(arguments);}
			gtag('js', new Date());
			gtag('config', '{seoSettings.googleAnalyticsId}');
		</script>
	{/if}

	{#if seoSettings?.facebookPixelEnabled && seoSettings?.facebookPixelId}
		<script>
			!function(f,b,e,v,n,t,s)
			{if(f.fbq)return;n=f.fbq=function(){n.callMethod?
			n.callMethod.apply(n,arguments):n.queue.push(arguments)};
			if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
			n.queue=[];t=b.createElement(e);t.async=!0;
			t.src=v;s=b.getElementsByTagName(e)[0];
			s.parentNode.insertBefore(t,s)}(window, document,'script',
			'https://connect.facebook.net/en_US/fbevents.js');
			fbq('init', '{seoSettings.facebookPixelId}');
			fbq('track', 'PageView');
		</script>
		<noscript>
			<img height="1" width="1" style="display:none"
				 src="https://www.facebook.com/tr?id={seoSettings.facebookPixelId}&ev=PageView&noscript=1"
				 alt="Facebook Pixel" />
		</noscript>
	{/if}
</svelte:head>

<Header {data} />

<main class="pt-12 sm:pt-16" aria-busy={pageLoading}>
	{#key page.url.pathname}
		<div class="page-stage" in:fly={pageEnter} out:fade={pageLeave} onoutrostart={hideLeavingPage}>
			{@render children?.()}
		</div>
	{/key}
	{#if pageLoading}
		<div class="page-stage page-loading" role="status">
			<span class="page-dots" aria-hidden="true">
				<span></span>
				<span></span>
				<span></span>
			</span>
			<span class="sr-only">Načítá se stránka</span>
		</div>
	{/if}
</main>

{#if showRegistrationBanner}
	<div class="bg-yellow-50 border-l-4 border-yellow-400 p-4 fixed top-0 left-0 right-0 z-50">
		<div class="flex">
			<div class="flex-shrink-0">
				<svg class="h-5 w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
					<path fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clip-rule="evenodd" />
				</svg>
			</div>
			<div class="ml-3">
				<p class="text-sm text-yellow-700">
					Pro plné využití všech funkcí je potřeba dokončit registraci.
					<a href={ROUTES.AUTH.SIGNUP_COMPLETE} class="font-medium underline text-yellow-700 hover:text-yellow-600">
						Dokončit registraci
					</a>
				</p>
			</div>
		</div>
	</div>
{/if}

<GDPR
	visible={showBanner || cookieSettingsRequested}
	showEditIcon={false}
	onshow={() => {}}
	onacceptAll={() => {
		cookieStore.acceptAll();
		closeCookieSettings();
	}}
	onrejectAll={() => {
		cookieStore.rejectAll();
		closeCookieSettings();
	}}
	onacceptSelection={() => {
		cookieStore.saveSelection();
		closeCookieSettings();
	}}
/>

<Footer onEditCookies={openCookieSettings} />

{#if seoSettings?.customBodyScripts}
	{@html seoSettings.customBodyScripts}
{/if}

<style lang="postcss">
	main {
		display: grid;
	}

	.page-stage {
		grid-area: 1 / 1;
		min-width: 0;
		background-color: #fff;
	}

	.page-loading {
		position: fixed;
		z-index: 30;
		top: 3rem;
		right: 0;
		bottom: 0;
		left: 0;
		display: flex;
		align-items: center;
		justify-content: center;
		background: #fff;
	}

	@media (min-width: 640px) {
		.page-loading {
			top: 4rem;
		}
	}

	.page-dots {
		display: flex;
		gap: 0.6rem;
	}

	.page-dots span {
		width: 0.7rem;
		height: 0.7rem;
		border-radius: 999px;
		background: var(--brand-800, #166534);
		opacity: 0.28;
		animation: page-dot 0.9s ease-in-out infinite;
	}

	.page-dots span:nth-child(2) {
		animation-delay: 0.15s;
	}

	.page-dots span:nth-child(3) {
		animation-delay: 0.3s;
	}

	@keyframes page-dot {
		0%,
		70%,
		100% {
			opacity: 0.28;
			transform: none;
		}

		35% {
			opacity: 1;
			transform: translateY(-0.35rem);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.page-dots span {
			animation: none;
			opacity: 1;
		}
	}
</style>
