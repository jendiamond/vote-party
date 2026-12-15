<script setup>
import { ref, reactive, watch } from 'vue'
import { useRouter } from 'vue-router'
import RevealButton from '../components/RevealButton.vue'
import { state, results, actions, admin, newCategoryId, firebaseEnabled, partyPath, THEMES } from '../store.js'

const router = useRouter()

const pin = ref('')
const pinError = ref('')
function tryUnlock() {
  pinError.value = admin.unlock(pin.value) ? '' : 'Wrong PIN'
  pin.value = ''
}

// Editable copy of the settings; saved with the Save button.
const draft = reactive({ title: '', itemLabel: '', ownerLabel: '', theme: 'party', categories: [] })
const dirty = ref(false)
function loadDraft() {
  draft.title = state.contest.title
  draft.theme = THEMES[state.contest.theme] ? state.contest.theme : 'party'
  draft.itemLabel = state.contest.itemLabel
  draft.ownerLabel = state.contest.ownerLabel
  draft.categories = state.contest.categories.map((c) => ({ ...c }))
  dirty.value = false
}
loadDraft()
watch(() => state.contest, () => { if (!dirty.value) loadDraft() })
watch(draft, () => (dirty.value = true), { deep: true, flush: 'sync' })

const saveMsg = ref('')
async function saveSettings() {
  const categories = draft.categories
    .map((c) => ({ id: c.id, name: c.name.trim() }))
    .filter((c) => c.name)
  if (!draft.title.trim() || !categories.length) {
    saveMsg.value = 'A title and at least one category are required.'
    return
  }
  await actions.saveContest({
    title: draft.title.trim(),
    itemLabel: draft.itemLabel.trim() || 'Entry',
    ownerLabel: draft.ownerLabel.trim() || 'Name',
    theme: draft.theme,
    categories,
  })
  dirty.value = false
  loadDraft()
  saveMsg.value = 'Saved ✓'
  setTimeout(() => (saveMsg.value = ''), 2500)
}

function addCategory() {
  draft.categories.push({ id: newCategoryId(), name: '' })
}
function removeCategory(i) {
  draft.categories.splice(i, 1)
}
function moveCategory(i, dir) {
  const j = i + dir
  if (j < 0 || j >= draft.categories.length) return
  const [c] = draft.categories.splice(i, 1)
  draft.categories.splice(j, 0, c)
}

const toggle = (key) => actions.saveContest({ [key]: !state.contest[key] })

// Entries
const editingId = ref(null)
const editName = ref('')
const editOwner = ref('')
function startEdit(e) {
  editingId.value = e.id
  editName.value = e.name
  editOwner.value = e.owner || ''
}
async function saveEdit() {
  if (editName.value.trim()) {
    await actions.updateEntry(editingId.value, { name: editName.value.trim(), owner: editOwner.value.trim() })
  }
  editingId.value = null
}
async function removeEntry(e) {
  if (confirm(`Delete "${e.name}"? Votes for it will no longer count.`)) await actions.deleteEntry(e.id)
}

// Full results
const pct = (votes) => (state.ballots.length ? Math.round((votes / state.ballots.length) * 100) : 0)

// Ballots
const entryName = (id) => state.entries.find((e) => e.id === id)?.name || '—'
async function removeBallot(b) {
  if (confirm(`Delete ${b.voterName}'s vote card? They will be able to vote again.`)) await actions.deleteBallot(b.id)
}

// Danger zone
async function clearVotes() {
  if (confirm('Delete ALL votes? This cannot be undone.')) await actions.clear({ ballots: true })
}
async function deleteParty() {
  const answer = prompt(
    `This permanently deletes "${state.contest.title}" with all its entries and votes.\n\nType DELETE to confirm.`
  )
  if (answer?.trim().toUpperCase() !== 'DELETE') return
  await actions.deleteParty(state.partyId)
  router.push('/')
}
</script>

<template>
  <section>
    <h1>Admin</h1>

    <form v-if="!admin.unlocked" class="card form narrow" @submit.prevent="tryUnlock">
      <label>
        Admin PIN
        <input v-model="pin" type="password" inputmode="numeric" autocomplete="off" />
      </label>
      <button class="btn primary">Unlock</button>
      <p v-if="pinError" class="banner error">{{ pinError }}</p>
    </form>

    <template v-else>
      <p class="muted">
        Storage:
        <strong>{{ firebaseEnabled ? 'Firebase (shared across all devices)' : 'This device only' }}</strong>
        · <a href="#" @click.prevent="admin.lock()">Lock admin</a>
      </p>

      <!-- Phase controls -->
      <div class="card">
        <h2>Party controls</h2>
        <div class="toggles">
          <button class="toggle" :class="{ on: state.contest.entriesOpen }" @click="toggle('entriesOpen')">
            <span class="dot"></span> Entries {{ state.contest.entriesOpen ? 'open' : 'closed' }}
          </button>
          <button class="toggle" :class="{ on: state.contest.votingOpen }" @click="toggle('votingOpen')">
            <span class="dot"></span> Voting {{ state.contest.votingOpen ? 'open' : 'closed' }}
          </button>
        </div>
        <p class="muted small">
          {{ state.entries.length }} entries · {{ state.ballots.length }} votes ·
          <RouterLink :to="partyPath('results')">go to the Results page</RouterLink>
        </p>
        <p class="muted small">
          “Reveal the winners” shows them to everyone on the Vote and Results pages.
        </p>
        <RevealButton />
      </div>

      <!-- Full results: only shown here, behind the PIN -->
      <div class="card">
        <h2>All results</h2>
        <p class="muted small">Only you see these counts. Everyone else sees just the winners, after you reveal them.</p>
        <p v-if="!state.ballots.length" class="muted">No votes yet.</p>
        <div v-else class="results-grid">
          <div v-for="r in results" :key="r.category.id" class="tally">
            <h3>{{ r.category.name }}</h3>
            <ul class="bars">
              <li v-for="row in r.ranked" :key="row.entry.id">
                <span class="bar-label">{{ r.winners.includes(row) ? '🏆 ' : '' }}{{ row.entry.name }}</span>
                <span class="bar"><span :style="{ width: pct(row.votes) + '%' }"></span></span>
                <span class="bar-num">{{ row.votes }}</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <!-- Settings -->
      <form class="card form" @submit.prevent="saveSettings">
        <h2>Vote settings</h2>
        <label>Title of the vote <input v-model="draft.title" placeholder="Cookie Party 2026" /></label>
        <div class="row">
          <label>What's being voted on <input v-model="draft.itemLabel" placeholder="Cookie" /></label>
          <label>Who made it <input v-model="draft.ownerLabel" placeholder="Baker" /></label>
        </div>
        <label>
          Theme
          <select v-model="draft.theme">
            <option v-for="(t, key) in THEMES" :key="key" :value="key">{{ t.name }}</option>
          </select>
        </label>

        <fieldset>
          <legend>Categories</legend>
          <div v-for="(c, i) in draft.categories" :key="c.id" class="cat-row">
            <input v-model="c.name" placeholder="Category name" />
            <button type="button" class="icon-btn" title="Move up" @click="moveCategory(i, -1)">↑</button>
            <button type="button" class="icon-btn" title="Move down" @click="moveCategory(i, 1)">↓</button>
            <button type="button" class="icon-btn danger" title="Remove" @click="removeCategory(i)">✕</button>
          </div>
          <button type="button" class="btn" @click="addCategory">+ Add category</button>
        </fieldset>

        <div class="row-end">
          <span class="muted">{{ saveMsg }}</span>
          <button type="button" class="btn" :disabled="!dirty" @click="loadDraft">Discard</button>
          <button class="btn primary" :disabled="!dirty">Save settings</button>
        </div>
        <p class="muted small">
          Tip: renaming a category keeps its votes. Removing one hides its votes.
        </p>
      </form>

      <!-- Entries -->
      <div class="card">
        <h2>{{ state.contest.itemLabel }}s ({{ state.entries.length }})</h2>
        <p v-if="!state.entries.length" class="muted">None yet.</p>
        <ul class="admin-list">
          <li v-for="e in state.entries" :key="e.id">
            <template v-if="editingId === e.id">
              <input v-model="editName" />
              <input v-model="editOwner" :placeholder="state.contest.ownerLabel" />
              <button class="btn primary" @click="saveEdit">Save</button>
              <button class="btn" @click="editingId = null">Cancel</button>
            </template>
            <template v-else>
              <span class="grow"><strong>{{ e.name }}</strong> <span class="muted">{{ e.owner }}</span></span>
              <button class="btn" @click="startEdit(e)">Edit</button>
              <button class="btn danger" @click="removeEntry(e)">Delete</button>
            </template>
          </li>
        </ul>
      </div>

      <!-- Ballots -->
      <div class="card">
        <h2>Vote cards ({{ state.ballots.length }})</h2>
        <p v-if="!state.ballots.length" class="muted">No votes yet.</p>
        <div v-else class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Voter</th>
                <th v-for="c in state.contest.categories" :key="c.id">{{ c.name }}</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="b in state.ballots" :key="b.id">
                <td><strong>{{ b.voterName }}</strong></td>
                <td v-for="c in state.contest.categories" :key="c.id">{{ entryName(b.picks?.[c.id]) }}</td>
                <td><button class="btn danger small" @click="removeBallot(b)">Delete</button></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Danger zone -->
      <div class="card danger-zone">
        <h2>Danger zone</h2>
        <p class="muted small">
          To run another contest, don't delete this one — go to
          <RouterLink to="/">all vote parties</RouterLink> and create a new one. This one stays saved.
        </p>
        <div class="row-end">
          <button class="btn danger" @click="clearVotes">Clear all votes</button>
          <button class="btn danger" @click="deleteParty">Delete this vote party</button>
        </div>
      </div>
    </template>
  </section>
</template>
