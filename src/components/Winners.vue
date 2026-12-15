<script setup>
// Just the winner(s) of each category. The full vote counts live in Admin.
import { onMounted } from 'vue'
import { results } from '../store.js'
import { confetti } from '../confetti.js'

onMounted(() => confetti(140))
</script>

<template>
  <div class="results-grid">
    <article v-for="r in results" :key="r.category.id" class="card result">
      <h2>{{ r.category.name }}</h2>
      <div v-if="r.winners.length" class="winner">
        <span class="trophy">🏆</span>
        <div>
          <div v-for="w in r.winners" :key="w.entry.id" class="winner-name">
            {{ w.entry.name }}<span v-if="w.entry.owner" class="muted"> — {{ w.entry.owner }}</span>
          </div>
          <small v-if="r.winners.length > 1" class="muted">It's a tie!</small>
        </div>
      </div>
      <p v-else class="muted">No votes in this category.</p>
    </article>
  </div>
</template>
