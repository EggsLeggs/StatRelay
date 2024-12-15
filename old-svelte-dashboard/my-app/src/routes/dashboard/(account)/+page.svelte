<script lang="ts">
	import type { PageData } from './$types';
	import Plus from 'lucide-svelte/icons/plus';
	import Users from 'lucide-svelte/icons/users';
	import Server from 'lucide-svelte/icons/server';
	import HardDrive from 'lucide-svelte/icons/hard-drive';
	import { Button } from '$lib/components/ui/button/index.js';
	import StatCard from './stat-card.svelte';
	import BotCard from './bot-card.svelte';
	import AddCard from './add-card.svelte';
	let { data }: { data: PageData } = $props();
	console.log(JSON.stringify(data, null, 2));
</script>

<div class="grid auto-rows-auto gap-4 md:grid-cols-3 xl:grid-cols-4">
	<h1 class="text-lg font-semibold tracking-tight md:col-span-2">My Bots</h1>
	<div class="hidden gap-2 justify-self-end md:block xl:col-span-2">
		<Button>
			<Plus class="mr-1 size-4" />
			Add Bot
		</Button>
	</div>
	<!-- Stats bar -->
	<StatCard statValue={1000} percentageChange={10.02} statTitle="Total Servers" icon={Server} />
	<StatCard statValue={100000} percentageChange={10.02} statTitle="Total Users" icon={Users} />
	<StatCard statValue={100000000} percentageChange={-10.02} statTitle="Total Shards" icon={HardDrive} />
	<!-- empty spacing card -->
	<div class="hidden xl:block"></div>
	<!-- Demo Bot Card -->
	<BotCard
		botName="Demo Bot"
		botId="1234567890"
		botIcon="https://via.placeholder.com/150"
		lastLogTime="2023-10-01T12:00:00Z"
		userCount={12345}
		guildCount={678}
		shardCount={9}
	/>
	<BotCard
		botName="Demo Bot"
		botId="1234567890"
		botIcon="https://via.placeholder.com/150"
		lastLogTime="2023-10-01T12:00:00Z"
		userCount={12345}
		guildCount={678}
		shardCount={9}
	/>
	<BotCard
		botName="Demo Bot"
		botId="1234567890"
		botIcon="https://via.placeholder.com/150"
		lastLogTime="2023-10-01T12:00:00Z"
		userCount={12345000}
		guildCount={678}
		shardCount={90000}
	/>
	<!-- Cards: Total Servers, Total Users, Total Shards -->
	<AddCard />
</div>
