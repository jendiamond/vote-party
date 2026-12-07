<script setup>
import { state } from './store.js'
</script>

<template>
  <header class="topbar">
    <RouterLink to="/" class="brand">{{ state.contest.title }}</RouterLink>
    <nav>
      <RouterLink to="/enter">Add {{ state.contest.itemLabel }}</RouterLink>
      <RouterLink to="/vote">Vote</RouterLink>
      <RouterLink to="/results">Results</RouterLink>
      <RouterLink to="/admin" class="admin-link" aria-label="Admin">⚙︎</RouterLink>
    </nav>
  </header>

  <main class="page">
    <p v-if="state.error" class="banner error">{{ state.error }}</p>
    <p v-if="!state.ready" class="muted center">Loading…</p>
    <RouterView v-else />
  </main>
</template>
