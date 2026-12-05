import { useState } from 'react'
import { Route, Routes } from 'react-router-dom'
import Header from './components/Header.jsx'
import GameSetup from './pages/GameSetup.jsx'
import Gameplay from './pages/Gameplay.jsx'
import SavedQuestions from './pages/SavedQuestions.jsx'
import Login from './pages/Login.jsx'
import './App.css'

function App() {
  const [gameSettings, setGameSettings] = useState({
    mode: 'party',
    stage: 'chill',
    players: [],
  })

  return (
    <>
      <Header />
      <main className="page-container">
        <Routes>
          <Route
            path="/"
            element={
              <GameSetup
                gameSettings={gameSettings}
                setGameSettings={setGameSettings}
              />
            }
          />
          <Route path="/game" element={<Gameplay gameSettings={gameSettings} />} />
          <Route path="/saved" element={<SavedQuestions />} />
          <Route path="/login" element={<Login />} />
        </Routes>
      </main>
    </>
  )
}

export default App
