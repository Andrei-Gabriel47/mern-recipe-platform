import { Link, NavLink } from 'react-router-dom'

function Navbar() {

  const linkClass = ({ isActive }) =>
    `rounded-lg px-4 py-2 text-sm font-medium transition ${
      isActive
        ? 'bg-brand-light text-brand'
        : 'text-gray-600 hover:bg-gray-100 hover:text-brand'
    }`

  return (
    <header className="sticky top-0 z-30 border-b border-gray-200 bg-white">

      <nav className="mx-auto flex max-w-7xl flex-wrap items-center
        justify-between gap-4 px-5 py-4 sm:px-8">

        <Link to="/" className="flex items-center gap-2">

          <span className="flex h-10 w-10 items-center justify-center
            rounded-xl bg-brand text-xl font-bold text-white">
            R
          </span>

          <span className="text-xl font-bold text-brand">
            RecipeHub
          </span>

        </Link>

        <div className="flex items-center gap-2">

          <NavLink to="/" end className={linkClass}>
            Acasă
          </NavLink>

          <NavLink to="/recipes" className={linkClass}>
            Explorează rețete
          </NavLink>

        </div>

      </nav>

    </header>
  )
}

export default Navbar