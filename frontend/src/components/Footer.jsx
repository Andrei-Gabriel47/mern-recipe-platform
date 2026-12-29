import { Link } from 'react-router-dom'

function Footer() {

  return (
    <footer className="mt-16 border-t border-gray-200 bg-white">

      <div className="mx-auto flex max-w-7xl flex-wrap items-center
        justify-between gap-5 px-5 py-8 sm:px-8">

        <div>

          <Link to="/" className="text-xl font-bold text-brand">
            RecipeHub
          </Link>

          <p className="mt-2 text-sm text-gray-500">
            Descoperă și distribuie rețete culinare.
          </p>

        </div>

        <div className="text-sm text-gray-500">

          <p>© {new Date().getFullYear()} RecipeHub</p>
          <p>Proiectul 10 – Dezvoltarea Sistemelor Web</p>

        </div>

      </div>

    </footer>
  )
}

export default Footer