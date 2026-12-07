// "This device only" backend: everything is saved in the browser's localStorage.
// Good for a single shared tablet, or for trying the app before Firebase is set up.

const KEY = 'vote-party:v2'

function load() {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return JSON.parse(raw)
  } catch (e) {
    /* ignore corrupt data */
  }
  return { parties: {} }
}

const listeners = new Set()
function save(data) {
  localStorage.setItem(KEY, JSON.stringify(data))
  listeners.forEach((fn) => fn(data))
}
function listen(fn) {
  listeners.add(fn)
  const onStorage = (e) => e.key === KEY && fn(load())
  window.addEventListener('storage', onStorage) // keeps other tabs in sync
  fn(load())
  return () => {
    listeners.delete(fn)
    window.removeEventListener('storage', onStorage)
  }
}

const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8)

// Load, change one party, save.
function withParty(pid, change) {
  const d = load()
  const p = d.parties[pid]
  if (!p) throw new Error('NOT_FOUND')
  change(p)
  save(d)
}

export default {
  name: 'local',

  listParties(cb) {
    return listen((d) =>
      cb(Object.entries(d.parties).map(([id, p]) => ({ ...p.contest, id, createdAt: p.createdAt })))
    )
  },

  async createParty(pid, contest) {
    const d = load()
    d.parties[pid] = { contest, createdAt: Date.now(), entries: [], ballots: [] }
    save(d)
  },

  async deleteParty(pid) {
    const d = load()
    delete d.parties[pid]
    save(d)
  },

  subscribe(pid, cb) {
    return listen((d) => {
      const p = d.parties[pid]
      cb(p ? { contest: p.contest, entries: p.entries, ballots: p.ballots } : { contest: null, entries: [], ballots: [] })
    })
  },

  async saveContest(pid, patch) {
    withParty(pid, (p) => (p.contest = { ...p.contest, ...patch }))
  },

  async addEntry(pid, entry) {
    withParty(pid, (p) => p.entries.push({ ...entry, id: uid(), createdAt: Date.now() }))
  },

  async updateEntry(pid, id, patch) {
    withParty(pid, (p) => (p.entries = p.entries.map((e) => (e.id === id ? { ...e, ...patch } : e))))
  },

  async deleteEntry(pid, id) {
    withParty(pid, (p) => (p.entries = p.entries.filter((e) => e.id !== id)))
  },

  async castBallot(pid, key, ballot) {
    withParty(pid, (p) => {
      if (p.ballots.some((b) => b.id === key)) throw new Error('DUPLICATE')
      p.ballots.push({ ...ballot, id: key, createdAt: Date.now() })
    })
  },

  async deleteBallot(pid, id) {
    withParty(pid, (p) => (p.ballots = p.ballots.filter((b) => b.id !== id)))
  },

  async clear(pid, { entries, ballots }) {
    withParty(pid, (p) => {
      if (entries) p.entries = []
      if (ballots) p.ballots = []
    })
  },
}
