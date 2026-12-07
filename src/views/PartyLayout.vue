<script setup>
import { watch } from 'vue'
import { useRoute } from 'vue-router'
import { state, openParty } from '../store.js'

const route = useRoute()
watch(() => route.params.pid, (pid) => pid && openParty(pid), { immediate: true })
</script>

<template>
  <p v-if="!state.partyReady || state.partyId !== route.params.pid" class="muted center">Loading…</p>
  <div v-else-if="state.notFound" class="card thanks">
    <div class="emoji-xl">🤔</div>
    <h1>This vote party doesn't exist</h1>
    <p class="muted">It may have been deleted.</p>
    <RouterLink to="/" class="btn primary">See all vote parties</RouterLink>
  </div>
  <RouterView v-else />
</template>
