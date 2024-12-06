<script lang="ts">
	import { ModeWatcher } from "mode-watcher";
	import '../styles.css';
	
	let { children } = $props();
</script>

<ModeWatcher />
{@render children()}
