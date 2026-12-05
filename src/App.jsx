import { useEffect, useState } from 'react'
import { onAuthStateChanged } from 'firebase/auth'
import { Route, Routes } from 'react-router-dom'
import { auth } from './firebase.js'
import Header from './components/Header.jsx'
import GameSetup from './pages/GameSetup.jsx'
import Gameplay from './pages/Gameplay.jsx'
import SavedQuestions from './pages/SavedQuestions.jsx'
import Login from './pages/Login.jsx'
import './App.css'

function App() {
  const [user, setUser] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [gameSettings, setGameSettings] = useState({
    mode: 'party',
    stage: 'chill',
    players: [],
  })

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser)
      setAuthLoading(false)
    })

    return unsubscribe
  }, [])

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
                user={user}
                authLoading={authLoading}
              />
            }
          />
          <Route
            path="/game"
            element={<Gameplay gameSettings={gameSettings} user={user} authLoading={authLoading} />}
          />
          <Route path="/saved" element={<SavedQuestions user={user} authLoading={authLoading} />} />
          <Route path="/login" element={<Login user={user} authLoading={authLoading} />} />
        </Routes>
      </main>
    </>
  )
}

export default App
