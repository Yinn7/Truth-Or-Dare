import { Link, NavLink } from 'react-router-dom'
import './Header.css'

function Header() {
  return (
    <header className="header">
      <Link className="header-title" to="/" aria-label="Truth or Dare home">
        T / D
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
