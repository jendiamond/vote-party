<script setup>
import { ref } from 'vue'
import { state, actions, admin, partyPath } from '../store.js'

const name = ref('')
const owner = ref('')
const busy = ref(false)
const message = ref('')
const error = ref('')

async function submit() {
  error.value = ''
  message.value = ''
  if (!name.value.trim()) return (error.value = `Please enter the ${state.contest.itemLabel.toLowerCase()} name.`)
  const dup = state.entries.some((e) => e.name.trim().toLowerCase() === name.value.trim().toLowerCase())
  if (dup) return (error.value = `"${name.value.trim()}" is already entered.`)
  busy.value = true
  try {
    await actions.addEntry({ name: name.value.trim(), owner: owner.value.trim() })
    message.value = `Added "${name.value.trim()}"! 🎉`
    name.value = ''
    owner.value = ''
  } catch (e) {
    console.error(e)
    error.value = 'Could not save. Please try again.'
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <section>
    <h1>Enter a {{ state.contest.itemLabel.toLowerCase() }}</h1>

    <p v-if="!state.contest.entriesOpen && !admin.unlocked" class="banner">
      Entries are closed. Head over to <RouterLink :to="partyPath('vote')">voting</RouterLink>!
    </p>

    <form v-else class="card form" @submit.prevent="submit">
      <label>
        {{ state.contest.itemLabel }} name
        <input v-model="name" :placeholder="`e.g. Snickerdoodle`" autocomplete="off" />
      </label>
      <label>
        <span>{{ state.contest.ownerLabel }} <span class="muted">(optional)</span></span>
        <input v-model="owner" placeholder="Your name" autocomplete="off" />
      </label>
      <button class="btn primary" :disabled="busy">Add {{ state.contest.itemLabel.toLowerCase() }}</button>
      <p v-if="message" class="banner success">{{ message }}</p>
      <p v-if="error" class="banner error">{{ error }}</p>
    </form>

    <h2>Entered so far ({{ state.entries.length }})</h2>
    <p v-if="!state.entries.length" class="muted">Nothing yet — be the first!</p>
    <ol class="entry-list">
      <li v-for="(e, i) in state.entries" :key="e.id">
        <span class="num">{{ i + 1 }}</span>
        <span>
          <strong>{{ e.name }}</strong>
          <span v-if="e.owner" class="muted"> by {{ e.owner }}</span>
        </span>
      </li>
    </ol>
  </section>
</template>
