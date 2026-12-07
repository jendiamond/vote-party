// Shared backend: Cloud Firestore (free "Spark" plan). Every device sees live updates.
// Layout: contests/{partyId} holds settings; entries and ballots are subcollections.
import { initializeApp } from 'firebase/app'
import {
  getFirestore,
  doc,
  collection,
  onSnapshot,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  getDocs,
  writeBatch,
  runTransaction,
  serverTimestamp,
} from 'firebase/firestore'

const env = import.meta.env
const app = initializeApp({
  apiKey: env.VITE_FIREBASE_API_KEY,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: env.VITE_FIREBASE_PROJECT_ID,
  appId: env.VITE_FIREBASE_APP_ID,
})
const db = getFirestore(app)
const partiesCol = collection(db, 'contests')
const partyDoc = (pid) => doc(partiesCol, pid)
const entriesCol = (pid) => collection(partyDoc(pid), 'entries')
const ballotsCol = (pid) => collection(partyDoc(pid), 'ballots')

const toMillis = (t) => (t && typeof t.toMillis === 'function' ? t.toMillis() : Date.now())
const docsOf = (snap) =>
  snap.docs.map((d) => ({ ...d.data(), id: d.id, createdAt: toMillis(d.data().createdAt) }))

async function deleteAll(col) {
  const snap = await getDocs(col)
  // Firestore batches hold up to 500 writes
  for (let i = 0; i < snap.docs.length; i += 450) {
    const batch = writeBatch(db)
    snap.docs.slice(i, i + 450).forEach((d) => batch.delete(d.ref))
    await batch.commit()
  }
}

export default {
  name: 'firebase',

  listParties(cb, onError) {
    return onSnapshot(partiesCol, (s) => cb(docsOf(s)), onError)
  },

  createParty(pid, contest) {
    return setDoc(partyDoc(pid), { ...contest, createdAt: serverTimestamp() })
  },

  async deleteParty(pid) {
    await deleteAll(entriesCol(pid))
    await deleteAll(ballotsCol(pid))
    await deleteDoc(partyDoc(pid))
  },

  subscribe(pid, cb, onError) {
    const state = { contest: null, entries: [], ballots: [] }
    const loaded = new Set()
    const emit = (part) => {
      loaded.add(part)
      if (loaded.size === 3) cb({ ...state })
    }
    const unsubs = [
      onSnapshot(partyDoc(pid), (s) => { state.contest = s.exists() ? s.data() : null; emit('c') }, onError),
      onSnapshot(entriesCol(pid), (s) => { state.entries = docsOf(s); emit('e') }, onError),
      onSnapshot(ballotsCol(pid), (s) => { state.ballots = docsOf(s); emit('b') }, onError),
    ]
    return () => unsubs.forEach((u) => u())
  },

  saveContest(pid, patch) {
    return setDoc(partyDoc(pid), patch, { merge: true })
  },

  addEntry(pid, entry) {
    return addDoc(entriesCol(pid), { ...entry, createdAt: serverTimestamp() })
  },

  updateEntry(pid, id, patch) {
    return updateDoc(doc(entriesCol(pid), id), patch)
  },

  deleteEntry(pid, id) {
    return deleteDoc(doc(entriesCol(pid), id))
  },

  // The ballot's document id is the voter's normalized name, so the same
  // name can never vote twice — even from two devices at the same moment.
  castBallot(pid, key, ballot) {
    const ref = doc(ballotsCol(pid), key)
    return runTransaction(db, async (tx) => {
      const existing = await tx.get(ref)
      if (existing.exists()) throw new Error('DUPLICATE')
      tx.set(ref, { ...ballot, createdAt: serverTimestamp() })
    })
  },

  deleteBallot(pid, id) {
    return deleteDoc(doc(ballotsCol(pid), id))
  },

  async clear(pid, { entries, ballots }) {
    if (entries) await deleteAll(entriesCol(pid))
    if (ballots) await deleteAll(ballotsCol(pid))
  },
}
