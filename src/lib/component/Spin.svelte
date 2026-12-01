<script lang="ts">
	let {
		src = "/srdce.png",
		class: className = ""
	}: {
		src?: string;
		class?: string;
	} = $props();
</script>

<img
	{src}
	alt=""
	class={["spin inline-block shrink-0", className || "h-4 w-4"]}
	width="16"
	height="16"
	aria-hidden="true"
/>

<style>
	.spin {
		animation: spin 0.7s linear infinite;
	}

	@keyframes spin {
		to {
			transform: rotate(360deg);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.spin {
			animation: none;
		}
	}
</style>
