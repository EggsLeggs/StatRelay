<script lang="ts">
	import TrendingUp from 'lucide-svelte/icons/trending-up';
	import TrendingDown from 'lucide-svelte/icons/trending-down';
	import Users from 'lucide-svelte/icons/users';

	export let statValue: number;
	export let percentageChange: number;

	const isPositive = percentageChange >= 0;
	const formattedPercentage = `${isPositive ? '+' : ''}${percentageChange.toFixed(2)}%`;
	const TrendingIcon = isPositive ? TrendingUp : TrendingDown;
	const formattedStatValue = statValue.toLocaleString();
	const formattedStatValueShort =
		statValue >= 1_000_000 ? `${(statValue / 1_000_000).toFixed(1)}M` : statValue.toLocaleString();
</script>

<div
	class="hidden space-y-2 rounded-2xl p-6 odd:bg-[#e8f0fc] even:bg-[#EEEEFC] md:block odd:dark:bg-[#1e355d] even:dark:bg-[#141f37]"
>
	<div class="flex justify-between">
		<p>Total Guilds</p>
		<Users />
	</div>
	<div class="flex items-end justify-between">
		<p class="text-2xl font-semibold lg:hidden">{formattedStatValueShort}</p>
		<p class="hidden text-2xl font-semibold lg:block">{formattedStatValue}</p>
		<div class="flex h-min gap-1 text-sm">
			<p>{formattedPercentage}</p>
			<TrendingIcon class="h-4 w-4" />
		</div>
	</div>
</div>
