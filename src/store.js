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
  theme: 'party',
}

// Look-and-feel choices for a vote party. Colors live in style.css under [data-theme="…"].
export const THEMES = {
  party: {
    name: '🎉 Party (sprinkles & confetti)',
    icons: { brand: '🍪', enter: '📝', vote: '🗳️', results: '🏆', thanks: '🎉', soon: '🤫' },
    confetti: ['#e8457c', '#33b89c', '#ffc94a', '#59a8ec', '#9b6bdc', '#ff8a3d'],
  },
  christmas: {
    name: '🎄 Christmas (snow & twinkle lights)',
    icons: { brand: '🎄', enter: '🎁', vote: '✉️', results: '⭐', thanks: '🎅', soon: '🎁' },
    confetti: ['#d42e3a', '#1f8a4c', '#f4c542', '#ffffff', '#8fd3f4'],
  },
}

export const themeOf = (contest) => THEMES[contest?.theme] || THEMES.party

export const firebaseEnabled = !!import.meta.env.VITE_FIREBASE_PROJECT_ID

export const state = reactive({
  error: '',
  // all parties
  partiesReady: false,
  parties: [],
  // the party that is open right now
  partyId: null,
  partyReady: false,
  notFound: false,
  contest: { ...DEFAULT_CONTEST },
  entries: [],
  ballots: [],
})

const onError = (err) => {
  console.error(err)
  state.error = 'Could not reach the database. Check your connection or Firebase settings.'
  state.partiesReady = true
  state.partyReady = true
}

let backend
const backendReady = (async () => {
  backend = firebaseEnabled
    ? (await import('./backends/firebase.js')).default
    : (await import('./backends/local.js')).default
  backend.listParties((list) => {
    state.parties = [...list].sort((a, b) => b.createdAt - a.createdAt)
    state.partiesReady = true
  }, onError)
})()

let unsubParty = null
export async function openParty(pid) {
  if (state.partyId === pid) return
  await backendReady
  unsubParty?.()
  Object.assign(state, {
    partyId: pid, partyReady: false, notFound: false,
    contest: { ...DEFAULT_CONTEST }, entries: [], ballots: [],
  })
  unsubParty = backend.subscribe(
    pid,
    (data) => {
      if (state.partyId !== pid) return
      state.notFound = !data.contest
      state.contest = { ...DEFAULT_CONTEST, ...(data.contest || {}) }
      state.entries = [...data.entries].sort((a, b) => a.createdAt - b.createdAt)
      state.ballots = [...data.ballots].sort((a, b) => a.createdAt - b.createdAt)
      state.partyReady = true
    },
    onError
  )
}

export function closeParty() {
  unsubParty?.()
  unsubParty = null
  state.partyId = null
}

// Link to a page inside the open party, e.g. partyPath('vote') -> /p/abc/vote
export const partyPath = (sub = '') => `/p/${state.partyId}${sub ? '/' + sub : ''}`

// ---- helpers ----
export const normalizeName = (name) =>
  name.trim().toLowerCase().replace(/\s+/g, ' ').replace(/[^a-z0-9 ]/g, '').replace(/ /g, '-')

export const newCategoryId = () => 'cat_' + Math.random().toString(36).slice(2, 9)

const newPartyId = (title) =>
  (normalizeName(title).slice(0, 40) || 'party') + '-' + Math.random().toString(36).slice(2, 6)

// ---- actions (all act on the open party, except create/delete) ----
export const actions = {
  async createParty({ title, copyFrom, theme }) {
    await backendReady
    const source = copyFrom ? state.parties.find((p) => p.id === copyFrom) : null
    const base = source
      ? { itemLabel: source.itemLabel, ownerLabel: source.ownerLabel, categories: source.categories }
      : {}
    const pid = newPartyId(title)
    await backend.createParty(pid, {
      ...DEFAULT_CONTEST, ...base, title: title.trim(), theme: THEMES[theme] ? theme : 'party',
    })
    return pid
  },
  async deleteParty(pid) {
    if (state.partyId === pid) closeParty()
    await backend.deleteParty(pid)
  },

  saveContest: (patch) => backend.saveContest(state.partyId, patch),
  addEntry: (e) => backend.addEntry(state.partyId, e),
  updateEntry: (id, patch) => backend.updateEntry(state.partyId, id, patch),
  deleteEntry: (id) => backend.deleteEntry(state.partyId, id),
  deleteBallot: (id) => backend.deleteBallot(state.partyId, id),
  clear: (opts) => backend.clear(state.partyId, opts),

  async castBallot(voterName, picks) {
    const key = normalizeName(voterName)
    if (!key) throw new Error('NAME')
    await backend.castBallot(state.partyId, key, { voterName: voterName.trim(), picks })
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
