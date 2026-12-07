// Shared backend: Cloud Firestore (free "Spark" plan). Every device sees live updates.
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
const root = doc(db, 'contests', env.VITE_CONTEST_ID || 'main')
const entriesCol = collection(root, 'entries')
const ballotsCol = collection(root, 'ballots')

const toMillis = (t) => (t && typeof t.toMillis === 'function' ? t.toMillis() : Date.now())
const docsOf = (snap) =>
  snap.docs.map((d) => ({ ...d.data(), id: d.id, createdAt: toMillis(d.data().createdAt) }))

export default {
  name: 'firebase',

  subscribe(cb, onError) {
    const state = { contest: null, entries: [], ballots: [] }
    const emit = () => cb({ ...state })
    const unsubs = [
      onSnapshot(root, (s) => { state.contest = s.exists() ? s.data() : null; emit() }, onError),
      onSnapshot(entriesCol, (s) => { state.entries = docsOf(s); emit() }, onError),
      onSnapshot(ballotsCol, (s) => { state.ballots = docsOf(s); emit() }, onError),
    ]
    return () => unsubs.forEach((u) => u())
  },

  saveContest(patch) {
    return setDoc(root, patch, { merge: true })
  },

  addEntry(entry) {
    return addDoc(entriesCol, { ...entry, createdAt: serverTimestamp() })
  },

  updateEntry(id, patch) {
    return updateDoc(doc(entriesCol, id), patch)
  },

  deleteEntry(id) {
    return deleteDoc(doc(entriesCol, id))
  },

  // The ballot's document id is the voter's normalized name, so the same
  // name can never vote twice — even from two devices at the same moment.
  castBallot(key, ballot) {
    const ref = doc(ballotsCol, key)
    return runTransaction(db, async (tx) => {
      const existing = await tx.get(ref)
      if (existing.exists()) throw new Error('DUPLICATE')
      tx.set(ref, { ...ballot, createdAt: serverTimestamp() })
    })
  },

  deleteBallot(id) {
    return deleteDoc(doc(ballotsCol, id))
  },

  async clear({ entries, ballots }) {
    const cols = [entries && entriesCol, ballots && ballotsCol].filter(Boolean)
    for (const col of cols) {
      const snap = await getDocs(col)
      // Firestore batches hold up to 500 writes
      for (let i = 0; i < snap.docs.length; i += 450) {
        const batch = writeBatch(db)
        snap.docs.slice(i, i + 450).forEach((d) => batch.delete(d.ref))
        await batch.commit()
      }
    }
  },
}
