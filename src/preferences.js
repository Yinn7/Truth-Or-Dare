import { doc, getDoc, setDoc } from 'firebase/firestore'
import { db } from './firebase.js'

// These are internal design values, not verified API parameters.
export const levelsByMode = {
  party: ['chill', 'party', 'wild'],
  date: ['new', 'steady', 'forever'],
}

export function validatePreferences(settings) {
  if (!settings || !['party', 'date'].includes(settings.mode)) {
    return 'Choose Friends or Couple mode.'
  }

  if (!levelsByMode[settings.mode].includes(settings.stage)) {
    return 'Choose a level that matches your game mode.'
  }

  if (!Array.isArray(settings.players) || settings.players.length < 2) {
    return 'Enter at least two players.'
  }

  if (settings.mode === 'date' && settings.players.length !== 2) {
    return 'Couple mode needs exactly two players.'
  }

  if (settings.players.some((name) => typeof name !== 'string' || !name.trim())) {
    return 'Enter a name for every player, or remove any extra empty players.'
  }

  return ''
}

export async function savePreferences(uid, settings) {
  if (!uid) throw new Error('Log in to save your preferences.')

  const error = validatePreferences(settings)
  if (error) throw new Error(error)

  const preferences = {
    mode: settings.mode,
    stage: settings.stage,
    players: settings.players.map((name) => name.trim()),
  }

  await setDoc(doc(db, 'users', uid), { preferences }, { merge: true })
}

export async function loadPreferences(uid) {
  if (!uid) throw new Error('Log in to load your preferences.')

  const snapshot = await getDoc(doc(db, 'users', uid))
  const preferences = snapshot.exists() ? snapshot.data().preferences : null
  if (preferences === undefined || preferences === null) return null

  if (validatePreferences(preferences)) {
    throw new Error('Your saved preferences are not valid. Choose new settings and save them again.')
  }

  return {
    mode: preferences.mode,
    stage: preferences.stage,
    players: preferences.players.map((name) => name.trim()),
  }
}
