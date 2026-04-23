// src/utils/db.js
import {
  collection, doc, addDoc, updateDoc, deleteDoc,
  getDocs, query, where, orderBy, serverTimestamp
} from 'firebase/firestore'
import { db } from '../firebase'

const RESUMES = 'resumes'

/** Save a new resume for the logged-in user */
export async function saveResume(userId, data) {
  const ref = await addDoc(collection(db, RESUMES), {
    userId,
    ...data,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })
  return ref.id
}

/** Update an existing resume */
export async function updateResume(resumeId, data) {
  const ref = doc(db, RESUMES, resumeId)
  await updateDoc(ref, { ...data, updatedAt: serverTimestamp() })
}

/** Load all resumes belonging to a user */
export async function loadResumes(userId) {
  const q = query(
    collection(db, RESUMES),
    where('userId', '==', userId),
    orderBy('updatedAt', 'desc')
  )
  const snap = await getDocs(q)
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }))
}

/** Delete a resume */
export async function deleteResume(resumeId) {
  await deleteDoc(doc(db, RESUMES, resumeId))
}
