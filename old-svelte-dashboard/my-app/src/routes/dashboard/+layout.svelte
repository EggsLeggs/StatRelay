<script lang="ts">
	let { children } = $props();
	import NavBar from "$lib/components/layout/nav-bar.svelte";
</script>

<NavBar/>

<div class="flex-1 space-y-4 p-8 pt-6">
	{@render children()}
</div>
