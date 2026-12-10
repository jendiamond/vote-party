<script setup>
import { computed } from 'vue'
import { state, partyPath, themeOf } from '../store.js'
import GingerWalker from '../components/GingerWalker.vue'

const icons = computed(() => themeOf(state.contest).icons)
</script>

<template>
  <section class="hero">
    <h1>{{ state.contest.title }}</h1>
    <p class="muted">
      {{ state.entries.length }} {{ state.contest.itemLabel.toLowerCase() }}{{ state.entries.length === 1 ? '' : 's' }} entered ·
      {{ state.ballots.length }} vote{{ state.ballots.length === 1 ? '' : 's' }} cast
    </p>

    <!-- a second gingerbread man strolls just above the big buttons (Christmas only) -->
    <div v-if="(state.contest.theme || 'party') === 'christmas'" class="ginger-lane" aria-hidden="true">
      <GingerWalker class="ginger-high" />
    </div>

    <div class="big-buttons">
      <RouterLink :to="partyPath('enter')" class="big-btn" :class="{ disabled: !state.contest.entriesOpen }">
        <span class="emoji">{{ icons.enter }}</span>
        Enter a {{ state.contest.itemLabel.toLowerCase() }}
        <small v-if="!state.contest.entriesOpen">Entries closed</small>
      </RouterLink>
      <RouterLink :to="partyPath('vote')" class="big-btn primary" :class="{ disabled: !state.contest.votingOpen }">
        <span class="emoji">{{ icons.vote }}</span>
        Vote
        <small v-if="!state.contest.votingOpen">Voting closed</small>
      </RouterLink>
      <RouterLink :to="partyPath('results')" class="big-btn">
        <span class="emoji">{{ icons.results }}</span>
        Results
        <small v-if="!state.contest.resultsRevealed">Coming soon</small>
      </RouterLink>
    </div>

    <div class="categories-preview">
      <span v-for="c in state.contest.categories" :key="c.id" class="chip">{{ c.name }}</span>
    </div>

    <p class="all-link"><RouterLink to="/">← All vote parties</RouterLink></p>
  </section>
</template>
