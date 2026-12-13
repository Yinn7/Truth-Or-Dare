import { useState } from 'react'
import { getRandomJoke } from '../services/jokeApi.js'
import './JokeChallenge.css'

function JokeChallenge() {
  const [joke, setJoke] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleGetJoke() {
    setLoading(true)
    setError('')

    try {
      const nextJoke = await getRandomJoke(joke)
      setJoke(nextJoke)
    } catch {
      setError('Could not load a joke. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="joke-challenge" aria-labelledby="joke-challenge-heading">
      <div className="joke-challenge-intro">
        <p className="eyebrow">Optional Warm-up</p>
        <h2 id="joke-challenge-heading">Don't Laugh Challenge</h2>
        <p className="joke-challenge-description">Before you play, read a joke aloud. Can your group keep a straight face?</p>
      </div>
      <button type="button" onClick={handleGetJoke} disabled={loading}>
        {loading ? 'Loading...' : joke ? 'Another Joke' : 'Get a Joke'}
      </button>
      <div className="joke-challenge-result" role="status" aria-busy={loading}>
        {joke && <p>{joke}</p>}
      </div>
      {error && <p className="joke-challenge-error" role="alert">{error}</p>}
    </section>
  )
}

export default JokeChallenge
