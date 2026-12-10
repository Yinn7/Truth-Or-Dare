import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { auth } from '../firebase.js'
import JokeChallenge from '../components/JokeChallenge.jsx'
import { levelsByMode, loadPreferences, savePreferences, validatePreferences } from '../preferences.js'
import './GameSetup.css'

function GameSetup({ gameSettings, setGameSettings, user, authLoading }) {
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [preferenceAction, setPreferenceAction] = useState('')
  const players = gameSettings.players.length >= 2 ? gameSettings.players : ['', '']
  const levels = levelsByMode[gameSettings.mode] || []
  const busy = preferenceAction !== ''

  function changeMode(mode) {
    if (mode === gameSettings.mode) return
    setGameSettings({
      mode,
      stage: levelsByMode[mode][0],
      players: mode === 'date' ? players.slice(0, 2) : [...players],
    })
    setError('')
    setMessage('')
  }

  function editPlayer(index, name) {
    setGameSettings({
      ...gameSettings,
      players: players.map((player, playerIndex) => playerIndex === index ? name : player),
    })
    setError('')
    setMessage('')
  }

  function addPlayer() {
    setGameSettings({ ...gameSettings, players: [...players, ''] })
    setError('')
    setMessage('')
  }

  function removePlayer(index) {
    setGameSettings({
      ...gameSettings,
      players: players.filter((_, playerIndex) => playerIndex !== index),
    })
    setError('')
    setMessage('')
  }

  function startGame(event) {
    event.preventDefault()
    setMessage('')
    const settings = { ...gameSettings, players }
    const validationError = validatePreferences(settings)
    if (validationError) {
      setError(validationError)
      return
    }

    setError('')
    setGameSettings({
      mode: settings.mode,
      stage: settings.stage,
      players: players.map((name) => name.trim()),
    })
    navigate('/game')
  }

  async function handlePreferences(action) {
    setError('')
    setMessage('')
    if (authLoading) {
      setError('Please wait while we check your sign-in status.')
      return
    }
    if (!user) {
      setError('Log in to save or load preferences. You can still start a game as a guest.')
      return
    }

    const settings = { ...gameSettings, players }
    if (action === 'save') {
      const validationError = validatePreferences(settings)
      if (validationError) {
        setError(validationError)
        return
      }
    }

    setPreferenceAction(action)
    try {
      if (action === 'save') {
        await savePreferences(user.uid, settings)
        if (auth.currentUser?.uid !== user.uid) return
        setMessage('Preferences saved.')
      } else {
        const preferences = await loadPreferences(user.uid)
        if (auth.currentUser?.uid !== user.uid) return
        if (preferences) {
          setGameSettings(preferences)
          setMessage('Preferences loaded.')
        } else {
          setMessage('No saved preferences yet. Choose your settings and save them first.')
        }
      }
    } catch (error) {
      const messages = {
        'permission-denied': 'Preferences could not be accessed. Check that you are logged in and that Firestore rules allow your account to access its own user document.',
        'unavailable': 'Could not connect to saved preferences. Check your connection and try again.',
        'unauthenticated': 'Your session has expired. Log in again to access preferences.',
        'failed-precondition': 'Firestore is not ready. Check the database setup in Firebase Console.',
      }
      setError(messages[error.code] || (error.code
        ? 'Could not access preferences. Please try again.'
        : error.message))
    } finally {
      setPreferenceAction('')
    }
  }

  return (
    <section className="game-setup">
      <div className="page-heading">
        <p className="eyebrow">Game Setup</p>
        <h1>Truth or Dare</h1>
        <p>Set up your group and choose how bold you want to go.</p>
      </div>

      <JokeChallenge />

      <form onSubmit={startGame} noValidate>
        <fieldset className="setup-fields" disabled={busy}>
          <legend className="setup-sr-only">Game settings</legend>
          <div className="setup-grid">
            <section className="panel setup-mode" aria-labelledby="mode-heading">
              <div className="setup-card-heading">
                <span className="setup-step" aria-hidden="true">1</span>
                <div>
                  <h2 id="mode-heading">Choose a mode</h2>
                  <p>Who are you playing with?</p>
                </div>
              </div>
              <div className="setup-mode-options" role="group" aria-labelledby="mode-heading">
                <button type="button" aria-pressed={gameSettings.mode === 'party'} onClick={() => changeMode('party')}>
                  Friends
                </button>
                <button type="button" aria-pressed={gameSettings.mode === 'date'} onClick={() => changeMode('date')}>
                  Couple
                </button>
              </div>
            </section>

            <section className="panel setup-players" aria-labelledby="players-heading">
              <div className="setup-card-heading">
                <span className="setup-step" aria-hidden="true">2</span>
                <div>
                  <h2 id="players-heading">Add players</h2>
                  <p>{gameSettings.mode === 'date' ? 'Just the two of you.' : 'Bring your favorite people.'}</p>
                </div>
              </div>
              <div className="setup-player-list">
                {players.map((name, index) => (
                  <div className="setup-player" key={index}>
                    <label htmlFor={`player-${index}`}>Player {index + 1}</label>
                    <div className="setup-player-row">
                      <span className="setup-avatar" aria-hidden="true">{name.trim().charAt(0).toUpperCase() || index + 1}</span>
                      <input
                        id={`player-${index}`}
                        type="text"
                        value={name}
                        placeholder="Enter a name"
                        onChange={(event) => editPlayer(index, event.target.value)}
                        autoComplete="off"
                        required
                      />
                      {gameSettings.mode === 'party' && index >= 2 && (
                        <button
                          className="setup-remove"
                          type="button"
                          onClick={() => removePlayer(index)}
                          aria-label={`Remove player ${index + 1}`}
                        >
                          <span aria-hidden="true">&times;</span>
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
              {gameSettings.mode === 'party' && (
                <button className="setup-add" type="button" onClick={addPlayer}>
                  <span aria-hidden="true">+</span> Add player
                </button>
              )}
            </section>

            <section className="panel setup-level" aria-labelledby="level-heading">
              <div className="setup-card-heading">
                <span className="setup-step" aria-hidden="true">3</span>
                <div>
                  <h2 id="level-heading">Pick a level</h2>
                  <p>Questions to match your group.</p>
                </div>
              </div>
              <div className="setup-level-options" role="group" aria-labelledby="level-heading">
                {levels.map((level) => (
                  <button
                    key={level}
                    type="button"
                    aria-pressed={gameSettings.stage === level}
                    onClick={() => {
                      setGameSettings({ ...gameSettings, stage: level })
                      setError('')
                      setMessage('')
                    }}
                  >
                    {level}
                  </button>
                ))}
              </div>
            </section>
          </div>
        </fieldset>

        <div className="setup-feedback">
          {error && <p className="setup-error" role="alert">{error}</p>}
          {message && <p className="setup-message" role="status">{message}</p>}
        </div>
        <div className="page-actions">
          <button type="submit" disabled={busy}>
            Start Game <span aria-hidden="true">&rarr;</span>
          </button>
        </div>
      </form>

      <section className="setup-preferences" aria-label="Game preferences" aria-busy={busy}>
        <p>
          {authLoading ? 'Checking your sign-in status...' : user
            ? `Logged in as ${user.email}`
            : <>Playing as a guest. <Link to="/login">Log in</Link> to keep your preferences.</>}
        </p>
        <div className="setup-preference-actions">
          <button type="button" onClick={() => handlePreferences('save')} disabled={busy || authLoading}>
            {preferenceAction === 'save' ? 'Saving...' : 'Save Preferences'}
          </button>
          <button type="button" onClick={() => handlePreferences('load')} disabled={busy || authLoading}>
            {preferenceAction === 'load' ? 'Loading...' : 'Load Preferences'}
          </button>
        </div>
      </section>
    </section>
  )
}

export default GameSetup
