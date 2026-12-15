<script setup>
import { ref, reactive, computed, onBeforeUnmount } from 'vue'
import { state, actions, admin, partyPath, themeOf } from '../store.js'
import { confetti } from '../confetti.js'
import GingerWalker from '../components/GingerWalker.vue'
import Winners from '../components/Winners.vue'
import RevealButton from '../components/RevealButton.vue'

const voterName = ref('')
const picks = reactive({})
const busy = ref(false)
const error = ref('')
const done = ref(false)
let resetTimer

const cats = computed(() => state.contest.categories)
const missing = computed(() => cats.value.filter((c) => !state.entries.some((e) => e.id === picks[c.id])))
const canSubmit = computed(() => voterName.value.trim() && missing.value.length === 0 && !busy.value)

function pick(catId, entryId) {
  picks[catId] = entryId
}

async function submit() {
  error.value = ''
  if (!voterName.value.trim()) return (error.value = 'Please enter your name.')
  if (missing.value.length) return (error.value = `Please pick: ${missing.value.map((c) => c.name).join(', ')}`)
  if (actions.hasVoted(voterName.value)) return (error.value = `${voterName.value.trim()} has already voted.`)
  busy.value = true
  try {
    const clean = Object.fromEntries(cats.value.map((c) => [c.id, picks[c.id]]))
    await actions.castBallot(voterName.value, clean)
    done.value = true
    window.scrollTo({ top: 0, behavior: 'smooth' })
    confetti()
    resetTimer = setTimeout(nextVoter, 10000) // shared tablet: auto-reset for the next person
  } catch (e) {
    if (e.message === 'DUPLICATE') error.value = `${voterName.value.trim()} has already voted.`
    else if (e.message === 'NAME') error.value = 'Please use letters or numbers in your name.'
    else {
      console.error(e)
      error.value = 'Could not save your vote. Please try again.'
    }
  } finally {
    busy.value = false
  }
}

function nextVoter() {
  clearTimeout(resetTimer)
  voterName.value = ''
  Object.keys(picks).forEach((k) => delete picks[k])
  error.value = ''
  done.value = false
  window.scrollTo({ top: 0 })
}

onBeforeUnmount(() => clearTimeout(resetTimer))
</script>

<template>
  <section>
    <div v-if="done && !state.contest.resultsRevealed" class="card thanks">
      <div class="emoji-xl">{{ themeOf(state.contest).icons.thanks }}</div>
      <h1>Thanks for voting, {{ voterName.trim() }}!</h1>
      <p class="muted">Pass the tablet to the next person.</p>
      <button class="btn primary big" @click="nextVoter">Next voter</button>
    </div>

    <!-- once the admin reveals the winners, they replace the voting form -->
    <template v-else-if="state.contest.resultsRevealed">
      <h1>The winners!</h1>
      <RevealButton />
      <GingerWalker v-if="state.contest.theme === 'christmas'" class="ginger-dance" />
      <Winners />
    </template>

    <template v-else>
      <h1>Cast your vote</h1>
      <RevealButton />

      <p v-if="!state.contest.votingOpen && !admin.unlocked" class="banner">Voting is closed. Thanks!</p>
      <p v-else-if="!state.entries.length" class="banner">
        No {{ state.contest.itemLabel.toLowerCase() }}s yet. <RouterLink :to="partyPath('enter')">Add one first</RouterLink>.
      </p>

      <form v-else @submit.prevent="submit">
        <label class="card form">
          Your name
          <input v-model="voterName" placeholder="First and last name" autocomplete="off" />
          <small class="muted">One vote card per person.</small>
        </label>

        <div v-for="c in cats" :key="c.id" class="category">
          <h2>
            {{ c.name }}
            <span v-if="picks[c.id]" class="check">✓</span>
          </h2>
          <div class="choice-grid">
            <button
              v-for="e in state.entries"
              :key="e.id"
              type="button"
              class="choice"
              :class="{ selected: picks[c.id] === e.id }"
              :aria-pressed="picks[c.id] === e.id"
              @click="pick(c.id, e.id)"
            >
              <strong>{{ e.name }}</strong>
              <small v-if="e.owner">{{ e.owner }}</small>
            </button>
          </div>
        </div>

        <div class="submit-bar">
          <p v-if="error" class="banner error">{{ error }}</p>
          <button class="btn primary big" :disabled="!canSubmit">
            {{ busy ? 'Saving…' : 'Submit my vote' }}
          </button>
          <p v-if="!canSubmit && !busy" class="muted small">
            <template v-if="!voterName.trim()">Enter your name</template>
            <template v-if="!voterName.trim() && missing.length"> and </template>
            <template v-if="missing.length">pick one in every category ({{ cats.length - missing.length }}/{{ cats.length }})</template>
          </p>
        </div>
      </form>
    </template>
  </section>
</template>
