import { addDoc, collection, deleteDoc, doc, getDocs, orderBy, query, serverTimestamp } from 'firebase/firestore'
import { db } from '../firebase.js'

function getSavedQuestionsCollection(uid) {
  return collection(db, 'users', uid, 'savedQuestions')
}

export async function saveQuestion(uid, question) {
  if (!uid) throw new Error('Log in to save questions.')
  if (!question.text || !question.questionType) throw new Error('Choose a Truth or Dare question first.')

  await addDoc(getSavedQuestionsCollection(uid), {
    text: question.text,
    questionType: question.questionType,
    mode: question.mode,
    stage: question.stage,
    createdAt: serverTimestamp(),
  })
}

export async function getSavedQuestions(uid) {
  if (!uid) return []

  const savedQuestionsQuery = query(getSavedQuestionsCollection(uid), orderBy('createdAt', 'desc'))
  const snapshot = await getDocs(savedQuestionsQuery)

  return snapshot.docs.map((savedQuestion) => ({
    id: savedQuestion.id,
    ...savedQuestion.data(),
  }))
}

export async function deleteQuestion(uid, questionId) {
  if (!uid) throw new Error('Log in to delete questions.')

  await deleteDoc(doc(db, 'users', uid, 'savedQuestions', questionId))
}
