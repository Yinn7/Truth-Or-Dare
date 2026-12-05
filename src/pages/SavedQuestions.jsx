import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { deleteQuestion, getSavedQuestions } from '../services/savedQuestions.js'
import './SavedQuestions.css'

function SavedQuestions({ user, authLoading }) {
  const [questions, setQuestions] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [deletingId, setDeletingId] = useState('')

  useEffect(() => {
    async function loadQuestions() {
      if (!user) {
        setQuestions([])
        return
      }

      setIsLoading(true)
      setMessage('')

      try {
        const savedQuestions = await getSavedQuestions(user.uid)
        setQuestions(savedQuestions)
      } catch (error) {
        setMessage(error.message || 'Could not load saved questions.')
      } finally {
        setIsLoading(false)
      }
    }

    if (!authLoading) loadQuestions()
  }, [user, authLoading])

  async function handleDelete(questionId) {
    setDeletingId(questionId)
    setMessage('')

    try {
      await deleteQuestion(user.uid, questionId)
      setQuestions(questions.filter((question) => question.id !== questionId))
    } catch (error) {
      setMessage(error.message || 'Could not delete this question.')
    } finally {
      setDeletingId('')
    }
  }

  return (
    <section className="saved-questions">
      <div className="page-heading">
        <p className="eyebrow">Your collection</p>
        <h1>Saved Questions</h1>
        <p>Keep your favorite questions close for later.</p>
      </div>
      {authLoading ? (
        <div className="panel saved-placeholder"><p>Checking your sign-in status...</p></div>
      ) : !user ? (
        <div className="panel saved-placeholder">
          <h2>Log in to save questions</h2>
          <p>Your saved questions are tied to your account.</p>
          <Link className="button" to="/login">Log in</Link>
        </div>
      ) : isLoading ? (
        <div className="panel saved-placeholder"><p>Loading your saved questions...</p></div>
      ) : questions.length === 0 ? (
        <div className="panel saved-placeholder">
          <h2>Your collection starts here</h2>
          <p>Save a Truth or Dare question during a game to see it here.</p>
        </div>
      ) : (
        <div className="saved-question-list">
          {questions.map((question) => (
            <article className="panel saved-question" key={question.id}>
              <p className="saved-question-type">{question.questionType}</p>
              <h2>{question.text}</h2>
              <p className="saved-question-settings">
                {question.mode === 'date' ? 'Couple' : 'Friends'} / {question.stage}
              </p>
              <button
                className="saved-question-delete"
                type="button"
                onClick={() => handleDelete(question.id)}
                disabled={deletingId === question.id}
              >
                {deletingId === question.id ? 'Deleting...' : 'Delete'}
              </button>
            </article>
          ))}
        </div>
      )}
      {message && <p className="saved-message" role="alert">{message}</p>}
      <div className="page-actions">
        <Link className="button" to="/game">
          Back to Game <span aria-hidden="true">?</span>
        </Link>
      </div>
    </section>
  )
}

export default SavedQuestions
