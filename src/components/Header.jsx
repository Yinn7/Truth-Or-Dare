import { Link, NavLink } from 'react-router-dom'
import './Header.css'

function Header() {
  return (
    <header className="header">
      <Link className="header-icon" to="/" aria-label="Truth or Dare home">
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <g transform="rotate(-8 16 16)">
            <rect x="5" y="5" width="22" height="22" rx="5" stroke="currentColor" strokeWidth="1.8" />
            <circle cx="11" cy="11" r="1.6" fill="currentColor" />
            <circle cx="21" cy="11" r="1.6" fill="currentColor" />
            <circle cx="16" cy="16" r="1.6" fill="currentColor" />
            <circle cx="11" cy="21" r="1.6" fill="currentColor" />
            <circle cx="21" cy="21" r="1.6" fill="currentColor" />
          </g>
        </svg>
      </Link>
      <nav className="header-nav" aria-label="Main navigation">
        <NavLink to="/" end>Game Setup</NavLink>
        <NavLink to="/game">Gameplay</NavLink>
        <NavLink to="/saved">Saved Questions</NavLink>
        <NavLink to="/login">Login</NavLink>
      </nav>
    </header>
  )
}

export default Header
