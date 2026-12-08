<script setup>
import { onMounted } from 'vue'
import { state, closeParty, themeOf } from '../store.js'

onMounted(closeParty)

const fmt = (ms) =>
  new Date(ms).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })

function status(p) {
  if (p.resultsRevealed) return { text: 'Results revealed', cls: 'done' }
  if (p.votingOpen) return { text: 'Voting open', cls: 'live' }
  if (p.entriesOpen) return { text: 'Taking entries', cls: 'live' }
  return { text: 'Closed', cls: '' }
}
</script>

<template>
  <section>
    <div class="list-head">
      <h1>Vote parties</h1>
      <RouterLink to="/new" class="btn primary">+ New vote party</RouterLink>
    </div>

    <p v-if="!state.partiesReady" class="muted">Loading…</p>

    <div v-else-if="!state.parties.length" class="card thanks">
      <div class="emoji-xl">🎉</div>
      <h2>No vote parties yet</h2>
      <p class="muted">Create one to get started.</p>
      <RouterLink to="/new" class="btn primary big">+ New vote party</RouterLink>
    </div>

    <div v-else class="party-grid">
      <RouterLink v-for="p in state.parties" :key="p.id" :to="`/p/${p.id}`" class="party-card">
        <strong class="party-title">{{ themeOf(p).icons.brand }} {{ p.title }}</strong>
        <span class="muted small">{{ fmt(p.createdAt) }} · {{ (p.categories || []).length }} categories</span>
        <span class="status" :class="status(p).cls">{{ status(p).text }}</span>
      </RouterLink>
    </div>
  </section>
</template>
