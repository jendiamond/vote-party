<script setup>
import { watch } from 'vue'
import { state, results, admin, themeOf } from '../store.js'
import { confetti } from '../confetti.js'

const pct = (votes, total) => (total ? Math.round((votes / total) * 100) : 0)

// Celebrate when the results are showing — on page load, or the moment
// the admin flips "Results revealed" while guests are watching this screen.
watch(
  () => state.contest.resultsRevealed && state.ballots.length > 0,
  (show) => show && confetti(140),
  { immediate: true }
)
</script>

<template>
  <section>
    <h1>Results</h1>

    <div v-if="!state.contest.resultsRevealed && !admin.unlocked" class="card thanks">
      <div class="emoji-xl">{{ themeOf(state.contest).icons.soon }}</div>
      <h2>Results are coming soon!</h2>
      <p class="muted">{{ state.ballots.length }} vote{{ state.ballots.length === 1 ? '' : 's' }} cast so far.</p>
    </div>

    <template v-else>
      <p v-if="!state.contest.resultsRevealed" class="banner">
        Admin preview — guests can't see this until you reveal results in Admin.
      </p>
      <p class="muted">{{ state.ballots.length }} vote{{ state.ballots.length === 1 ? '' : 's' }} counted.</p>

      <div class="results-grid">
        <article v-for="r in results" :key="r.category.id" class="card result">
          <h2>{{ r.category.name }}</h2>
          <div v-if="r.winners.length" class="winner">
            <span class="trophy">🏆</span>
            <div>
              <div v-for="w in r.winners" :key="w.entry.id" class="winner-name">
                {{ w.entry.name }}<span v-if="w.entry.owner" class="muted"> — {{ w.entry.owner }}</span>
              </div>
              <small class="muted">
                {{ r.top }} vote{{ r.top === 1 ? '' : 's' }}<template v-if="r.winners.length > 1"> · tie!</template>
              </small>
            </div>
          </div>
          <p v-else class="muted">No votes yet.</p>

          <ul class="bars">
            <li v-for="row in r.ranked" :key="row.entry.id">
              <span class="bar-label">{{ row.entry.name }}</span>
              <span class="bar"><span :style="{ width: pct(row.votes, state.ballots.length) + '%' }"></span></span>
              <span class="bar-num">{{ row.votes }}</span>
            </li>
          </ul>
        </article>
      </div>
    </template>
  </section>
</template>
