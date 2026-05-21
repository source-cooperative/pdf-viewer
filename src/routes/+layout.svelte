<script lang="ts">
  import "../app.css";

  let { children } = $props();
</script>

<svelte:head>
  <title>PDF Viewer</title>
</svelte:head>

{@render children()}
