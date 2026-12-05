import './GameSetup.css'

// setGameSettings will be used when the setup controls are added.
function GameSetup({ gameSettings, setGameSettings: _setGameSettings }) {
  return (
    <section className="game-setup">
      <div className="page-heading">
        <p className="eyebrow">Game Setup</p>
        <h1>Truth or Dare</h1>
        <p>Set up your group and choose how bold you want to go.</p>
      </div>

      <div className="setup-grid">
        <section className="panel setup-mode">
          <div className="setup-card-heading">
            <span className="setup-step" aria-hidden="true">1</span>
            <div>
              <h2>Choose a mode</h2>
              <p>Who are you playing with?</p>
            </div>
          </div>
          <p className="setup-value">{gameSettings.mode === 'date' ? 'Couple' : 'Friends'}</p>
          <p className="setup-note">Mode selection is coming next.</p>
        </section>

        <section className="panel setup-players">
          <div className="setup-card-heading">
            <span className="setup-step" aria-hidden="true">2</span>
            <div>
              <h2>Add players</h2>
              <p>Bring your favorite people.</p>
            </div>
          </div>
          <div className="setup-player-placeholder">
            <p>No players added yet.</p>
            <p className="setup-note">Player controls are coming next.</p>
          </div>
        </section>

        <section className="panel setup-level">
          <div className="setup-card-heading">
            <span className="setup-step" aria-hidden="true">3</span>
            <div>
              <h2>Pick a level</h2>
              <p>Questions to match your group.</p>
            </div>
          </div>
          <p className="setup-value setup-level-value">{gameSettings.stage}</p>
          <p className="setup-note">Level selection is coming next.</p>
        </section>
      </div>
    </section>
  )
}

export default GameSetup
