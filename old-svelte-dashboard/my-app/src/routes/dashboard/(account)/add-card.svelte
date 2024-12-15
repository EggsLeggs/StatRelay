<script lang="ts">
	import Plus from 'lucide-svelte/icons/plus';
	import * as Dialog from "$lib/components/ui/dialog/index.js";
</script>


<Dialog.Root>
	<Dialog.Trigger>
	<div
		class="flex flex-col items-center justify-center space-y-2 rounded-2xl p-6 bg-[#F9F9F9] h-full dark:bg-[#1A202C]"
	>
		<Plus class="h-8 w-8" />
		<p class="text-lg font-medium">Add Bot</p>
	</div>
	</Dialog.Trigger>
	<Dialog.Content>
	  <Dialog.Header>
		<Dialog.Title>Are you sure absolutely sure?</Dialog.Title>
		<Dialog.Description>
		  This action cannot be undone. This will permanently delete your account
		  and remove your data from our servers.
		</Dialog.Description>
	  </Dialog.Header>
	</Dialog.Content>
  </Dialog.Root>