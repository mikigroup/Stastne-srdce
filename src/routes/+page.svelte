<script lang="ts">
	import { HOME_CARDS, type HomeCard } from "$lib/homeCards";

	interface Props {
		data: any;
		params?: Record<string, string>; // Potlačení varování o neznámé prop
	}

	let { data, params = {} }: Props = $props();
	let texts = $derived((data.texts ?? []) as any[]);
	let cards = $derived((data.cards ?? HOME_CARDS) as HomeCard[]);

	function scrollToInfoKoutek(event: MouseEvent) {
		const target = document.getElementById("info-koutek");
		if (!target) return;
		event.preventDefault();
		const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
		target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
	}
</script>

<svelte:head>
	<link rel="canonical" href="https://www.stastnesrdce.cz/" />
</svelte:head>


<section class="max-w-screen-xl px-4 py-16 mx-auto mb-10">
	<div class="">
		<div
			class="lg:grid lg:grid-flow-row-dense lg:grid-cols-2 lg:gap-8 lg:items-center">
				<div
					class="p-5 md:p-10 ml-auto bg-white rounded-md shadow-lg lg:col-start-2 lg:max-w-2xl border border-gray-300">
					<!-- <div class="grid justify-center pb-5">
					<dotlottie-player src="https://lottie.host/d45caad6-2a0a-4326-8860-ac9153f4c0f5/QYAGZ8Vk6g.json" background="transparent" speed="1" style="width: 200px; height: 200px;" loop autoplay></dotlottie-player>
					</div> -->
					<div class="welcome-head">
						<h2
							class="text-3xl font-extrabold leading-8 text-slate-700 lg:text-4xl sm:leading-9 pb-5">
							Vítejte na stránkách Šťastného srdce
						</h2>
					</div>
					<div class="welcome-news">
						<h3>Co je nového?</h3>
						<p>
							Nahlédněte do našeho Info koutku, kde s vámi sdílíme novinky z naší kuchyně, fotografie, zajímavosti o surovinách, dění kolem nás i aktuální informace.
						</p>
						<a href="#info-koutek" class="welcome-news-link mt-5" onclick={scrollToInfoKoutek}>
							Nahlédnout do Info koutku&nbsp;→
						</a>
					</div>
					<p class="welcome-lead">
						Vaříme, radíme, vzděláváme. A všechno se u nás točí kolem jídla, zdraví a dobré mysli.
					</p>
					<ul class="welcome-services">
						<li><a href="/obedy">Zdravé obědy pro vás</a></li>
						<li><a href="/poradna">Výživové poradenství</a></li>
						<li><a href="/haccp">Tvorba systémů HACCP</a></li>
						<li><a href="/prednasky-a-kurzy">Přednášky o výživě a zdravém životním stylu</a></li>
					</ul>


				</div>
				<div class="relative mt-10 lg:-mx-4 relative-20 lg:mt-0 lg:col-start-1">
					<div class="relative space-y-4">
						<div
							class="flex items-end justify-center space-x-4 lg:justify-start">
							<img
								class="w-32 rounded-lg shadow-lg md:w-56 floating-img"
								width="200"
								src="meal_01.webp"
								alt="1" />
							<img
								class="w-40 rounded-lg shadow-lg md:w-64 floating-img2"
								width="260"
								src="meal_02.webp"
								alt="2" />
						</div>
						<div
							class="flex items-start justify-center ml-12 space-x-4 lg:justify-start">
							<img
								class="w-24 rounded-lg shadow-lg md:w-40 floating-img2"
								width="170"
								src="meal_03.webp"
								alt="3" />
							<img
								class="w-32 rounded-lg shadow-lg md:w-56 floating-img"
								width="200"
								src="meal_04.webp"
								alt="4" />
						</div>
					</div>
				</div>
			</div>
		</div>
	</section>

<section class="max-w-screen-xl px-4 mx-auto" aria-label="Co u nás najdete">
	<div class="grid grid-cols-1 gap-4 md:grid-cols-2">
		{#each cards as card (card.position)}
			<article class="home-card home-card-{card.tone}">
				<h2>{card.title}</h2>
				<p class="home-card-body">{card.text}</p>
				<a
					href={card.href}
					class="home-card-link"
					onclick={card.toInfoKoutek ? scrollToInfoKoutek : undefined}>
					{card.linkLabel}&nbsp;→
				</a>
			</article>
		{/each}
	</div>
</section>

<div class="pt-10 mx-10 mt-10">
	<hr />
</div>

<section>
	<div class="">
		<div
			class="flex-wrap items-center justify-center gap-8 md:container md:mx-auto sm:flex">
			<section>
				<div class="max-w-screen-xl mx-auto px-4">
					<div class="mt-20">
						<h2
							id="info-koutek"
							class="info-koutek-heading mb-10 text-4xl font-extrabold tracking-tight text-center text-gray-900 lg:text-5xl">
							Info koutek
						</h2>
					</div>
					<!-- Grid: sloupce odpovídají výběru left / center / right v Malém Leovi -->
					<div
						class="grid grid-cols-1 md:grid-cols-3 items-start gap-6 mb-20">
						{#if texts.some((text) => text && (text.title || text.text))}
							{#each texts as text, index (text?.position ?? index)}
								{@const hasContent = !!(text && (text.title || text.text))}
								<div class="w-full min-h-0 {hasContent ? '' : 'hidden md:block'}">
									{#if hasContent}
										<div class="h-fit w-full px-4 rounded-lg shadow-lg bg-slate-50 border border-gray-300">
											{#if text.title}
												<h3
													class="px-5 pt-10 text-3xl font-semibold text-gray-700 sm:text-xl">
													{text.title}
												</h3>
												<hr class="mx-5" />
											{/if}
											{#if text.text}
												<div class="md:p-5 mb-5 text-gray-600 text-md [&_img]:max-w-full [&_img]:h-auto">
													{@html text.text}
												</div>
											{/if}
										</div>
									{/if}
								</div>
							{/each}
						{:else}
							<div class="col-span-full text-center text-gray-500">
								Žádné texty k zobrazení
							</div>
						{/if}
					</div>
				</div>
			</section>		
		</div>
	</div>
</section>

<style lang="postcss">
	.welcome-head {
		display: flex;
		flex-direction: column;
		align-items: stretch;
		gap: 0.75rem;
		margin-top: 0.5rem;
	}
	.welcome-head > h2 {
		margin: 0;
	}
	.welcome-news {
		margin-top: 1.25rem;
		border: 1px solid var(--brand-200, #bbf7d0);
		border-radius: 0.5rem;
		background-color: var(--brand-50, #f0fdf4);
		padding: 1rem 1rem 1.1rem;
	}
	.welcome-news h3 {
		margin: 0;
		font-size: 1.25rem;
		font-weight: 700;
		line-height: 1.3;
		color: var(--brand-800, #166534);
	}
	.welcome-news p {
		margin: 0.6rem 0 0.9rem;
		color: #334155;
		font-size: 0.95rem;
		line-height: 1.5;
	}
	.welcome-news-link {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		max-width: 100%;
		padding: 0.5rem 1.15rem;
		border: 1px solid var(--brand-700, #15803d);
		border-radius: 1.5rem;
		color: var(--brand-800, #166534);
		font-weight: 700;
		line-height: 1.35;
		text-align: center;
		text-decoration: none;
		transition: background-color 0.2s ease, color 0.2s ease;
	}
	.welcome-news-link:hover {
		background-color: var(--brand-800, #166534);
		color: #fff;
	}
	.welcome-lead {
		margin: 1.25rem 0 0;
		color: #334155;
		font-size: 1.05rem;
		line-height: 1.55;
	}
	.welcome-services {
		margin: 0.85rem 0 0;
		padding-left: 1.15rem;
		color: #1e293b;
		line-height: 1.45;
	}
	.welcome-services li + li {
		margin-top: 0.35rem;
	}
	.welcome-services a {
		color: #166534;
		font-weight: 700;
		text-decoration: underline;
		text-underline-offset: 0.15em;
	}
	.welcome-services a:hover {
		color: #14532d;
	}
	.home-card {
		--card-bg: #fff;
		--card-border: #e2e8f0;
		--card-accent: #334155;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		border: 1px solid var(--card-border);
		border-radius: 0.5rem;
		background-color: var(--card-bg);
		padding: 1.15rem 1.2rem 1.25rem;
	}
	.home-card-red {
		--card-bg: #fff1f2;
		--card-border: #fecdd3;
		--card-accent: #9f1239;
	}
	.home-card-gray {
		--card-bg: #f8fafc;
		--card-border: #e2e8f0;
		--card-accent: #334155;
	}
	.home-card-blue {
		--card-bg: #f0f9ff;
		--card-border: #bae6fd;
		--card-accent: #0369a1;
	}
	.home-card-yellow {
		--card-bg: #fefce8;
		--card-border: #fde68a;
		--card-accent: #a16207;
	}
	.home-card h2 {
		margin: 0;
		font-size: 1.35rem;
		font-weight: 700;
		line-height: 1.3;
		color: var(--card-accent);
	}
	.home-card-body {
		margin: 0.55rem 0 0;
		color: #334155;
		font-size: 0.98rem;
		line-height: 1.5;
	}
	.home-card-link {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		max-width: 100%;
		margin-top: 0.95rem;
		padding: 0.45rem 1.05rem;
		border: 1px solid var(--card-accent);
		border-radius: 1.5rem;
		color: var(--card-accent);
		font-weight: 700;
		line-height: 1.35;
		text-align: center;
		text-decoration: none;
		transition: background-color 0.2s ease, color 0.2s ease;
	}
	.home-card-link:hover {
		background-color: var(--card-accent);
		color: #fff;
	}
	.info-koutek-heading {
		scroll-margin-top: 6rem;
	}
	.floating-img {
		transform: translateY(0%);
		/* animation: floater-y 30s infinite; */
		transition: ease 0.5s;
	}
	.floating-img2 {
		transform: translateX(0%);
		/* animation: floater-x 30s infinite; */
		transition: ease 0.5s;
	}
	@keyframes floater-y {
		0% {
			transform: translateY(-10%);
			transition: ease 0.5s;
		}
		50% {
			transform: translateY(10%);
			transition: ease 0.5s;
		}
	}
	@keyframes floater-x {
		0% {
			transform: translateX(-10%);
			transition: ease 0.5s;
		}
		50% {
			transform: translateX(10%);
			transition: ease 0.5s;
		}
	}
</style>
