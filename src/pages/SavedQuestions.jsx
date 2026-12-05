import { Link } from 'react-router-dom'
import './SavedQuestions.css'

function SavedQuestions() {
  return (
    <section className="saved-questions">
      <div className="page-heading">
        <p className="eyebrow">Your collection</p>
        <h1>Saved Questions</h1>
        <p>Keep your favorite questions close for later.</p>
      </div>
      <div className="panel saved-placeholder">
        <h2>Your collection starts here</h2>
        <p>Saved questions will appear here once question saving is added.</p>
      </div>
      <div className="page-actions">
        <Link className="button" to="/game">
          Back to Game <span aria-hidden="true">?</span>
        </Link>
      </div>
    </section>
  )
}

export default SavedQuestions
