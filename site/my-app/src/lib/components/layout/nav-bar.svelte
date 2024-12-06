<script lang="ts">
	import PanelRight from "lucide-svelte/icons/panel-right";
	import Sun from "lucide-svelte/icons/sun";
  import Moon from "lucide-svelte/icons/moon";
	import { toggleMode } from "mode-watcher";
  import { Button } from "$lib/components/ui/button/index.js";
	import * as Avatar from "$lib/components/ui/avatar";
	import { navLinks } from "$lib/utils/nav-links";
	import { page } from '$app/stores';  
	const currentPath = $page.url.pathname
	const config = navLinks.find(({ prefix }) => currentPath.startsWith(prefix))
</script>
<div class="border-b flex h-16 px-8 items-center justify-between">
	<nav class="space-x-4">
		{#if config}
			{#each config.links as { url, text, displayInNav }}
				{#if displayInNav}
					<a
						href={config.prefix + url}
						data-active={currentPath === config.prefix + url}
						class="data-[active=false]:text-muted-foreground font-medium data-[active=false]:hover:text-primary transition-colors duration-200"				
					>
						{text}
					</a>
				{/if}
			{/each}
		{/if}
	</nav>
	<div class="flex gap-5 items-center">
		<Button on:click={toggleMode} variant="ghost" size="icon">
			<Sun
				class="h-6 w-6 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0"
			/>
			<Moon
				class="absolute h-6 w-6 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100"
			/>
			<span class="sr-only">Toggle theme</span>
		</Button>
		<!-- TODO add functionality where it force shows logs -->
		<PanelRight class="h-6 w-6" />
		<Avatar.Root>
			<Avatar.Image src="https://github.com/shadcn.png" alt="@shadcn" />
			<Avatar.Fallback>CN</Avatar.Fallback>
		</Avatar.Root>
	</div>
</div>
