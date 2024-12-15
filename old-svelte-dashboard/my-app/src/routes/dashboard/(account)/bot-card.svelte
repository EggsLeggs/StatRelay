<script lang="ts">
	import CircleCheckBig from 'lucide-svelte/icons/circle-check-big';

	export let lastLogTime: string;
	export let userCount: number;
	export let guildCount: number;
	export let shardCount: number;
	export let botName: string;
	export let botId: string;
	export let botIcon: string;
</script>

<div class="space-y-2 rounded-2xl bg-[#f9f9f9] p-6 dark:bg-[#1A202C]">
	<div class="flex items-center justify-between">
		<div>
			<p class="text-lg font-medium tracking-tight">{botName}</p>
			<p class="text-sm text-gray-500">ID: {botId}</p>
		</div>
		<img src={botIcon} alt="Bot Icon" class="h-12 w-12 rounded-full" />
	</div>
	<div class="flex items-center gap-3">
		<CircleCheckBig class="h-4 w-4 text-green-500" />
		<hr class="w-full border-green-500" />
	</div>
	<div class="space-y-1">
		<p class="text-sm text-gray-500">Last Log Sent: {lastLogTime}</p>
		<p class="text-sm text-gray-500">
			{userCount.toLocaleString()} Users / {guildCount.toLocaleString()} Guilds / {shardCount} Shards
		</p>
	</div>
</div>
