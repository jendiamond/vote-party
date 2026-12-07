import { reactive, computed } from 'vue'

export const DEFAULT_CONTEST = {
  title: 'Cookie Party',
  itemLabel: 'Cookie',
  ownerLabel: 'Baker',
  categories: [
    { id: 'best_in_show', name: 'Best in Show' },
    { id: 'most_decorative', name: 'Most Decorative' },
    { id: 'most_delicious', name: 'Most Delicious' },
    { id: 'most_traditional', name: 'Most Traditional' },
  ],
  entriesOpen: true,
  votingOpen: true,
  resultsRevealed: false,
}

export const firebaseEnabled = !!import.meta.env.VITE_FIREBASE_PROJECT_ID

export const state = reactive({
  ready: false,
  error: '',
  backendName: '',
  contest: { ...DEFAULT_CONTEST },
  entries: [],
  ballots: [],
})

let backend

export async function init() {
  backend = firebaseEnabled
    ? (await import('./backends/firebase.js')).default
    : (await import('./backends/local.js')).default
  state.backendName = backend.name
  backend.subscribe(
    (data) => {
      state.contest = { ...DEFAULT_CONTEST, ...(data.contest || {}) }
      state.entries = [...data.entries].sort((a, b) => a.createdAt - b.createdAt)
      state.ballots = [...data.ballots].sort((a, b) => a.createdAt - b.createdAt)
      state.ready = true
    },
    (err) => {
      console.error(err)
      state.error = 'Could not reach the database. Check your connection or Firebase settings.'
      state.ready = true
    }
  )
}

// ---- helpers ----
export const normalizeName = (name) =>
  name.trim().toLowerCase().replace(/\s+/g, ' ').replace(/[^a-z0-9 ]/g, '').replace(/ /g, '-')

export const newCategoryId = () => 'cat_' + Math.random().toString(36).slice(2, 9)

// ---- actions ----
export const actions = {
  saveContest: (patch) => backend.saveContest(patch),
  addEntry: (e) => backend.addEntry(e),
  updateEntry: (id, patch) => backend.updateEntry(id, patch),
  deleteEntry: (id) => backend.deleteEntry(id),
  deleteBallot: (id) => backend.deleteBallot(id),
  clear: (opts) => backend.clear(opts),

  async castBallot(voterName, picks) {
    const key = normalizeName(voterName)
    if (!key) throw new Error('NAME')
    await backend.castBallot(key, { voterName: voterName.trim(), picks })
  },

  hasVoted: (voterName) => state.ballots.some((b) => b.id === normalizeName(voterName)),
}

// ---- results ----
// For each category: every entry with its vote count, highest first, plus the winner(s).
export const results = computed(() =>
  state.contest.categories.map((cat) => {
    const counts = Object.fromEntries(state.entries.map((e) => [e.id, 0]))
    for (const b of state.ballots) {
      const pick = b.picks?.[cat.id]
      if (pick in counts) counts[pick]++
    }
    const ranked = state.entries
      .map((e) => ({ entry: e, votes: counts[e.id] }))
      .sort((a, b) => b.votes - a.votes)
    const top = ranked[0]?.votes || 0
    return {
      category: cat,
      ranked,
      top,
      winners: top > 0 ? ranked.filter((r) => r.votes === top) : [],
    }
  })
)

// ---- admin unlock (per browser tab) ----
const PIN = String(import.meta.env.VITE_ADMIN_PIN || '1234')
export const admin = reactive({
  unlocked: sessionStorage.getItem('vote-party-admin') === '1',
  unlock(pin) {
    if (String(pin) === PIN) {
      this.unlocked = true
      sessionStorage.setItem('vote-party-admin', '1')
      return true
    }
    return false
  },
  lock() {
    this.unlocked = false
    sessionStorage.removeItem('vote-party-admin')
  },
})
