import './Gameplay.css'

function Gameplay({ gameSettings }) {
  return (
    <section className="gameplay">
      <div className="page-heading">
        <p className="eyebrow">Gameplay</p>
        <h1>Truth or Dare?</h1>
        <p>Your next challenge will appear here.</p>
      </div>

      <div className="gameplay-types" aria-hidden="true">
        <span>Truth</span>
        <span>Dare</span>
      </div>
      <div className="gameplay-question">
        <p className="gameplay-card-label">Your question</p>
        <h2>A little truth. A little dare.</h2>
        <p>Player turns and question cards are coming next.</p>
      </div>
      <p className="gameplay-settings">
        {gameSettings.mode === 'date' ? 'Couple' : 'Friends'} / {gameSettings.stage}
      </p>
    </section>
  )
}

export default Gameplay
