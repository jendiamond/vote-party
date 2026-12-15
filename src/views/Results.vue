<script setup>
import { state, themeOf } from '../store.js'
import Winners from '../components/Winners.vue'
import RevealButton from '../components/RevealButton.vue'
</script>

<template>
  <section>
    <h1>{{ state.contest.resultsRevealed ? 'The winners!' : 'Results' }}</h1>
    <RevealButton />
    <Winners v-if="state.contest.resultsRevealed" />
    <div v-else class="card thanks">
      <div class="emoji-xl">{{ themeOf(state.contest).icons.soon }}</div>
      <h2>Results are coming soon!</h2>
      <p class="muted">{{ state.ballots.length }} vote{{ state.ballots.length === 1 ? '' : 's' }} cast so far.</p>
    </div>
  </section>
</template>
