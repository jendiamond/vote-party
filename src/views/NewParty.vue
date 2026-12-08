<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { state, actions, THEMES } from '../store.js'
import AdminGate from '../components/AdminGate.vue'

const router = useRouter()
const title = ref('')
const copyFrom = ref('')
const theme = ref('party')
const busy = ref(false)
const error = ref('')

async function create() {
  error.value = ''
  if (!title.value.trim()) return (error.value = 'Please give your vote party a title.')
  busy.value = true
  try {
    const pid = await actions.createParty({ title: title.value, copyFrom: copyFrom.value, theme: theme.value })
    router.push(`/p/${pid}/admin`)
  } catch (e) {
    console.error(e)
    error.value = 'Could not create the vote party. Please try again.'
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <section>
    <h1>New vote party</h1>
    <AdminGate>
      <form class="card form" @submit.prevent="create">
        <label>
          Title
          <input v-model="title" placeholder="e.g. Holiday Cookie Party 2026" autocomplete="off" />
        </label>
        <label>
          Start with
          <select v-model="copyFrom">
            <option value="">Cookie contest (4 standard categories)</option>
            <option v-for="p in state.parties" :key="p.id" :value="p.id">
              Same categories as “{{ p.title }}”
            </option>
          </select>
        </label>
        <label>
          Theme
          <select v-model="theme">
            <option v-for="(t, key) in THEMES" :key="key" :value="key">{{ t.name }}</option>
          </select>
        </label>
        <p class="muted small">
          You can change the categories and everything else on the next screen.
          Entries and votes always start empty.
        </p>
        <div class="row-end">
          <RouterLink to="/" class="btn">Cancel</RouterLink>
          <button class="btn primary" :disabled="busy">{{ busy ? 'Creating…' : 'Create vote party' }}</button>
        </div>
        <p v-if="error" class="banner error">{{ error }}</p>
      </form>
    </AdminGate>
  </section>
</template>
