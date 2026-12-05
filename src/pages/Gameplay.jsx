import { useState } from 'react'
import { Link } from 'react-router-dom'
import { getQuestion } from '../services/questionApi.js'
import { saveQuestion } from '../services/savedQuestions.js'
import './Gameplay.css'

function Gameplay({ gameSettings, user, authLoading }) {
  const [question, setQuestion] = useState('Choose Truth or Dare to get started.')
  const [questionType, setQuestionType] = useState('')
  const [questionSource, setQuestionSource] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [currentPlayerIndex, setCurrentPlayerIndex] = useState(0)
  const [round, setRound] = useState(1)
  const [saveMessage, setSaveMessage] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  const players = gameSettings.players || []
  const currentPlayer = players[currentPlayerIndex]

  async function handleQuestionChoice(type) {
    setIsLoading(true)
    setQuestionType(type)

    const nextQuestion = await getQuestion(gameSettings, type, question)

    setQuestion(nextQuestion.text)
    setQuestionSource(nextQuestion.source)
    setIsLoading(false)
  }

  function handleSkipQuestion() {
    if (questionType) {
      handleQuestionChoice(questionType)
    }
  }

  function handleNextTurn() {
    if (players.length === 0) {
      return
    }

    const isLastPlayer = currentPlayerIndex === players.length - 1

    if (isLastPlayer) {
      setCurrentPlayerIndex(0)
      setRound(round + 1)
    } else {
      setCurrentPlayerIndex(currentPlayerIndex + 1)
    }

    setQuestion('Choose Truth or Dare for the next player.')
    setQuestionType('')
    setQuestionSource('')
    setSaveMessage('')
  }

  async function handleSaveQuestion() {
    setIsSaving(true)
    setSaveMessage('')

    try {
      await saveQuestion(user.uid, {
        text: question,
        questionType,
        mode: gameSettings.mode,
        stage: gameSettings.stage,
      })
      setSaveMessage('Question saved!')
    } catch (error) {
      setSaveMessage(error.message || 'Could not save this question.')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <section className="gameplay">
      <div className="page-heading">
        <p className="eyebrow">Gameplay</p>
        <h1>Truth or Dare?</h1>
        <p>Choose a card to get your next challenge.</p>
      </div>

      <div className="gameplay-types">
        <button
          className="gameplay-type truth-button"
          type="button"
          onClick={() => handleQuestionChoice('truth')}
          disabled={isLoading}
        >
          Truth
        </button>
        <button
          className="gameplay-type dare-button"
          type="button"
          onClick={() => handleQuestionChoice('dare')}
          disabled={isLoading}
        >
          Dare
        </button>
      </div>
      <div className="gameplay-turn panel">
        {currentPlayer ? (
          <p>
            <strong>{currentPlayer}</strong>&apos;s turn · Round {round}
          </p>
        ) : (
          <p>Add players in Game Setup to use player turns.</p>
        )}
      </div>
      <div className="gameplay-question">
        <p className="gameplay-card-label">Your question</p>
        <h2>{isLoading ? 'Loading a question...' : question}</h2>
        <p>{questionType ? `${questionType === 'truth' ? 'Truth' : 'Dare'} card` : 'Choose a card above.'}</p>
        {questionSource === 'sample' && <p className="gameplay-question-source">Using a sample question while the API is unavailable.</p>}
      </div>
      <div className="gameplay-actions">
        <button
          className="gameplay-secondary-button"
          type="button"
          onClick={handleSkipQuestion}
          disabled={!questionType || isLoading}
        >
          Skip Question
        </button>
        <button type="button" onClick={handleNextTurn} disabled={players.length === 0}>
          Next Turn
        </button>
        {user ? (
          <button
            className="gameplay-secondary-button"
            type="button"
            onClick={handleSaveQuestion}
            disabled={!questionType || isSaving}
          >
            {isSaving ? 'Saving...' : 'Save Question'}
          </button>
        ) : !authLoading ? (
          <Link className="gameplay-login-link" to="/login">
            Log in to save questions
          </Link>
        ) : null}
      </div>
      {saveMessage && <p className="gameplay-save-message" role="status">{saveMessage}</p>}
      <p className="gameplay-settings">
        {gameSettings.mode === 'date' ? 'Couple' : 'Friends'} / {gameSettings.stage}
      </p>
    </section>
  )
}

export default Gameplay
