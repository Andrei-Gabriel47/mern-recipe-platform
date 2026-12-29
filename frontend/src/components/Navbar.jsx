
import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import {
  ChefHat,
  Compass,
  Home,
  Menu,
  X,
} from 'lucide-react'

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)

  const links = [
    { to: '/', label: 'Acasă', icon: Home },
    {
      to: '/recipes',
      label: 'Explorează rețete',
      icon: Compass,
    },
  ]

  const navClass = ({ isActive }) =>
    `flex items-center gap-2 rounded-xl px-4 py-3
    text-sm font-semibold transition-colors ${
      isActive
        ? 'bg-brand-light text-brand-dark'
        : 'text-muted hover:bg-cream hover:text-brand'
    }`

  return (
    <header className="sticky top-0 z-50 border-b
      border-line bg-white/95 backdrop-blur-md">

      <div className="page-container flex h-20
        items-center justify-between">

        <Link
          to="/"
          className="flex items-center gap-3"
          onClick={() => setMenuOpen(false)}
        >
          <div className="flex h-11 w-11 items-center
            justify-center rounded-2xl bg-brand text-white">
            <ChefHat size={25} strokeWidth={1.8} />
          </div>

          <span className="text-2xl font-extrabold
            tracking-tight text-ink">
            Recipe<span className="text-brand">Hub.</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-2 md:flex"
          aria-label="Navigare principală">

          {links.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={navClass}
            >
              <Icon size={17} />
              {label}
            </NavLink>
          ))}

        </nav>

        <button
          type="button"
          className="rounded-xl p-3 text-ink
            hover:bg-brand-light md:hidden"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label={menuOpen ? 'Închide meniul' : 'Deschide meniul'}
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
        >
          {menuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>

      </div>

      {menuOpen && (
        <nav
          id="mobile-navigation"
          className="page-container space-y-2 pb-4 md:hidden"
          aria-label="Navigare mobilă"
        >
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={navClass}
              onClick={() => setMenuOpen(false)}
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>
      )}

    </header>
  )
}

export default Navbar
