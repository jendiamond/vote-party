<script setup>
// Admin only: shows the winners to everyone, on every device, or hides them again.
import { state, actions, admin } from '../store.js'

async function reveal() {
  if (confirm('Show the winners to everyone now? This also ends voting.')) {
    await actions.saveContest({ resultsRevealed: true })
  }
}
async function hide() {
  if (confirm('Hide the winners again?')) await actions.saveContest({ resultsRevealed: false })
}
</script>

<template>
  <div v-if="admin.unlocked" class="reveal">
    <button v-if="state.contest.resultsRevealed" type="button" class="btn" @click="hide">Hide the winners</button>
    <button v-else type="button" class="btn primary reveal-btn" :disabled="!state.ballots.length" @click="reveal">
      🏆 Reveal the winners
    </button>
    <small class="muted">
      {{ !state.ballots.length ? 'No votes yet.' : 'Only the admin sees this button.' }}
    </small>
  </div>
</template>
