import { useState } from 'react'
import { Link } from 'react-router-dom'
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut } from 'firebase/auth'
import { auth } from '../firebase.js'
import './Login.css'

const authErrors = {
  'auth/email-already-in-use': 'An account already uses this email. Try logging in.',
  'auth/invalid-email': 'Enter a valid email address.',
  'auth/weak-password': 'Choose a stronger password with at least 6 characters.',
  'auth/password-does-not-meet-requirements': 'Your password does not meet the password policy. Try a longer password with uppercase, lowercase, numbers, and symbols.',
  'auth/invalid-credential': 'The email or password is incorrect. Please try again.',
  'auth/wrong-password': 'The email or password is incorrect. Please try again.',
  'auth/user-not-found': 'The email or password is incorrect. Please try again.',
  'auth/user-disabled': 'This account has been disabled.',
  'auth/too-many-requests': 'Too many attempts. Please wait and try again.',
  'auth/network-request-failed': 'Could not connect. Check your internet connection and try again.',
  'auth/operation-not-allowed': 'Email/password sign-in is not enabled. Enable it in Firebase Console > Authentication > Sign-in method.',
  'auth/configuration-not-found': 'Authentication is not configured. Enable Email/Password in Firebase Console.',
  'auth/unauthorized-domain': 'This domain is not authorized. Check Firebase Authentication settings.',
}

function Login({ user, authLoading }) {
  const [isRegistering, setIsRegistering] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  function changeForm(registering) {
    setIsRegistering(registering)
    setPassword('')
    setError('')
    setMessage('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setMessage('')

    if (!email.trim() || !password) {
      setError('Enter your email and password.')
      return
    }

    setPending(true)
    try {
      if (isRegistering) {
        await createUserWithEmailAndPassword(auth, email.trim(), password)
        setMessage('Account created. You are now logged in.')
      } else {
        await signInWithEmailAndPassword(auth, email.trim(), password)
        setMessage('You are now logged in.')
      }
      setPassword('')
    } catch (error) {
      setError(authErrors[error.code] || 'Could not sign in. Please try again.')
    } finally {
      setPending(false)
    }
  }

  async function handleLogout() {
    setError('')
    setMessage('')
    setPending(true)

    try {
      await signOut(auth)
      setPassword('')
      setMessage('You are logged out. You can still play as a guest.')
    } catch (error) {
      setError(authErrors[error.code] || 'Could not log out. Please try again.')
    } finally {
      setPending(false)
    }
  }

  return (
    <section className="login">
      <div className="page-heading">
        <p className="eyebrow">Your space</p>
        <h1>{user ? 'Your Account' : isRegistering ? 'Join the fun' : 'Welcome back'}</h1>
        <p>Keep your favorite questions and game preferences close.</p>
      </div>

      <div className="panel login-card" aria-busy={pending || authLoading}>
        {authLoading ? (
          <p role="status">Checking your sign-in status...</p>
        ) : user ? (
          <div className="login-account">
            <h2>You are logged in</h2>
            <p className="login-email">{user.email}</p>
            <p>Head to Game Setup to save or load your preferences.</p>
            <button type="button" onClick={handleLogout} disabled={pending}>
              {pending ? 'Logging out...' : 'Log out'}
            </button>
          </div>
        ) : (
          <>
            <div className="login-options" role="group" aria-label="Account options">
              <button
                type="button"
                aria-pressed={!isRegistering}
                onClick={() => changeForm(false)}
                disabled={pending}
              >
                Log in
              </button>
              <button
                type="button"
                aria-pressed={isRegistering}
                onClick={() => changeForm(true)}
                disabled={pending}
              >
                Create account
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <label htmlFor="login-email">Email</label>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                disabled={pending}
                required
              />

              <label htmlFor="login-password">Password</label>
              <input
                id="login-password"
                type="password"
                autoComplete={isRegistering ? 'new-password' : 'current-password'}
                minLength={isRegistering ? 6 : undefined}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                aria-describedby={isRegistering ? 'password-help' : undefined}
                disabled={pending}
                required
              />
              {isRegistering && <p id="password-help" className="login-help">Use at least 6 characters.</p>}

              <button className="login-submit" type="submit" disabled={pending}>
                {pending
                  ? isRegistering ? 'Creating account...' : 'Logging in...'
                  : isRegistering ? 'Create account' : 'Log in'}
              </button>
            </form>
            <p className="login-help">You are playing on one shared device. Only one account is needed to save preferences.</p>
          </>
        )}

        {error && <p className="login-error" role="alert">{error}</p>}
        {message && <p className="login-message" role="status">{message}</p>}
      </div>

      <p className="login-guest">
        <Link to="/">{user ? 'Back to Game Setup' : 'Continue as a guest'} <span aria-hidden="true">&rarr;</span></Link>
      </p>
    </section>
  )
}

export default Login
