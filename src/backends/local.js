// "This device only" backend: everything is saved in the browser's localStorage.
// Good for a single shared tablet, or for trying the app before Firebase is set up.

const KEY = `vote-party:${import.meta.env.VITE_CONTEST_ID || 'main'}`

function load() {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return JSON.parse(raw)
  } catch (e) {
    /* ignore corrupt data */
  }
  return { contest: null, entries: [], ballots: [] }
}

function save(data) {
  localStorage.setItem(KEY, JSON.stringify(data))
  listeners.forEach((cb) => cb(data))
}

const listeners = new Set()
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8)

export default {
  name: 'local',

  subscribe(cb) {
    listeners.add(cb)
    const onStorage = (e) => e.key === KEY && cb(load())
    window.addEventListener('storage', onStorage) // keeps other tabs in sync
    cb(load())
    return () => {
      listeners.delete(cb)
      window.removeEventListener('storage', onStorage)
    }
  },

  async saveContest(patch) {
    const d = load()
    d.contest = { ...(d.contest || {}), ...patch }
    save(d)
  },

  async addEntry(entry) {
    const d = load()
    d.entries.push({ ...entry, id: uid(), createdAt: Date.now() })
    save(d)
  },

  async updateEntry(id, patch) {
    const d = load()
    d.entries = d.entries.map((e) => (e.id === id ? { ...e, ...patch } : e))
    save(d)
  },

  async deleteEntry(id) {
    const d = load()
    d.entries = d.entries.filter((e) => e.id !== id)
    save(d)
  },

  async castBallot(key, ballot) {
    const d = load()
    if (d.ballots.some((b) => b.id === key)) throw new Error('DUPLICATE')
    d.ballots.push({ ...ballot, id: key, createdAt: Date.now() })
    save(d)
  },

  async deleteBallot(id) {
    const d = load()
    d.ballots = d.ballots.filter((b) => b.id !== id)
    save(d)
  },

  async clear({ entries, ballots }) {
    const d = load()
    if (entries) d.entries = []
    if (ballots) d.ballots = []
    save(d)
  },
}
