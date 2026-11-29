<script lang="ts">
	import type { MenuAllergen } from "$lib/types/menu";

	let {
		allergens = [],
		showTooltip = false,
		class: className = ""
	}: {
		allergens?: (MenuAllergen | null)[];
		showTooltip?: boolean;
		class?: string;
	} = $props();

	let open = $state(false);
	let fromPointer = $state(false);

	let sorted = $derived(
		allergens
			.filter((allergen): allergen is MenuAllergen => allergen !== null && allergen.number !== null && allergen.name !== null)
			.sort((a, b) => (a.number || 0) - (b.number || 0))
	);
	let numbers = $derived(sorted.map((allergen) => allergen.number).join(", "));

	function onPointerDown() {
		fromPointer = true;
	}

	function onFocus() {
		if (!fromPointer) open = true;
	}

	function onClick() {
		open = !open;
		fromPointer = false;
	}

	function onBlur(event: FocusEvent) {
		const next = event.relatedTarget;
		const current = event.currentTarget;
		if (next instanceof Node && current instanceof Node && current.contains(next)) return;
		open = false;
		fromPointer = false;
	}

	function onKeydown(event: KeyboardEvent) {
		if (event.key !== "Escape") return;
		open = false;
	}
</script>

{#if sorted.length > 0}
	<div class="text-xs text-gray-600 {className}">
		Alergeny:
		{#if showTooltip}
			<span class="relative inline-block">
				<button
					type="button"
					class="font-medium underline decoration-dotted underline-offset-2"
					aria-expanded={open}
					aria-label="Popis alergenů {numbers}"
					onpointerdown={onPointerDown}
					onfocus={onFocus}
					onclick={onClick}
					onblur={onBlur}
					onkeydown={onKeydown}
				>
					{numbers}
				</button>
				{#if open}
					<span
						role="tooltip"
						class="absolute left-0 top-full z-20 mt-1 block w-64 max-w-[min(16rem,70vw)] rounded-lg border border-gray-300 bg-white p-2 text-left shadow-md"
					>
						{#each sorted as allergen (allergen.id)}
							<span class="block">
								<span class="font-medium">{allergen.number}. {allergen.name}</span>
								{#if allergen.describe}
									<span> — {allergen.describe}</span>
								{/if}
							</span>
						{/each}
					</span>
				{/if}
			</span>
		{:else}
			<span class="font-medium">{numbers}</span>
		{/if}
	</div>
{/if}
