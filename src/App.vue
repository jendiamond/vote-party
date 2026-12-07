<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { state, partyPath } from './store.js'

const route = useRoute()
const inParty = computed(() => !!route.params.pid && state.partyReady && !state.notFound)
</script>

<template>
  <header class="topbar">
    <template v-if="inParty">
      <RouterLink :to="partyPath()" class="brand">{{ state.contest.title }}</RouterLink>
      <nav>
        <RouterLink :to="partyPath('enter')">Add {{ state.contest.itemLabel }}</RouterLink>
        <RouterLink :to="partyPath('vote')">Vote</RouterLink>
        <RouterLink :to="partyPath('results')">Results</RouterLink>
        <RouterLink :to="partyPath('admin')" class="admin-link" aria-label="Admin">⚙︎</RouterLink>
      </nav>
    </template>
    <template v-else>
      <RouterLink to="/" class="brand">🍪 Vote Party</RouterLink>
      <nav>
        <RouterLink to="/">All parties</RouterLink>
      </nav>
    </template>
  </header>

  <main class="page">
    <p v-if="state.error" class="banner error">{{ state.error }}</p>
    <RouterView />
  </main>
</template>
