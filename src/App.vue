<script setup>
import { computed, watchEffect } from 'vue'
import { useRoute } from 'vue-router'
import { state, partyPath, themeOf } from './store.js'
import GingerWalker from './components/GingerWalker.vue'

const route = useRoute()
const inParty = computed(() => !!route.params.pid && state.partyReady && !state.notFound)
const theme = computed(() => (inParty.value ? state.contest.theme || 'party' : 'party'))
// On the Vote page, once the winners are revealed, he stops walking and dances there instead (Vote.vue).
const dancing = computed(() => state.contest.resultsRevealed && route.path.endsWith('/vote'))
const icons = computed(() => themeOf({ theme: theme.value }).icons)

// The theme name goes on <html data-theme="…"> so style.css can restyle everything.
watchEffect(() => {
  document.documentElement.dataset.theme = theme.value
})
</script>

<template>
  <!-- falling snow, only shown by the Christmas theme -->
  <div v-if="theme === 'christmas'" class="snow" aria-hidden="true">
    <div class="snow-flakes"></div>
    <div class="snow-layer near"></div>
    <div class="snow-layer far"></div>
  </div>

  <header class="topbar">
    <template v-if="inParty">
      <RouterLink :to="partyPath()" class="brand">{{ icons.brand }} {{ state.contest.title }}</RouterLink>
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

  <!-- the hand-drawn gingerbread man strolls across every Christmas page, chewing -->
  <GingerWalker v-if="theme === 'christmas' && !dancing" class="ginger-bottom" />
</template>
