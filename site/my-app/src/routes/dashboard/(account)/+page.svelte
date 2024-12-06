<script lang="ts">
  /** @type {import('./$types').PageData} */
  import Plus from "lucide-svelte/icons/plus";
  import { Button } from "$lib/components/ui/button/index.js";
  export let data;
  console.log(data);
</script>
 
<div class="flex items-center justify-between gap-2">
  <h1 class="text-lg font-semibold tracking-tight">My Bots</h1>
  <div class="flex gap-2">
    <Button>
      <Plus class="mr-1 size-4" />
      Add Bot
    </Button>
  </div>
</div>
<div class="mt-2 space-y-4">
  <!-- ^ likely can be a grid -->
  <!-- Stats bar -->
  <div class="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
    <!-- ! swap for a card component -->
    Cards: Total Servers, Total Users, Total Shards
  </div>
  <div class="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
    <div class="bg-card text-card-foreground rounded-xl border shadow col-span-4">
      Graph: Server Count over Time
    </div>
    <div class="bg-card text-card-foreground rounded-xl border shadow col-span-3">
      Side bar: Recent Logs
    </div>
  </div>
</div>
