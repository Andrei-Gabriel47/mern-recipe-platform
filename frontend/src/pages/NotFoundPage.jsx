import { Link } from 'react-router-dom'

function NotFoundPage() {

  return (
    <div className="mx-auto flex min-h-[60vh] max-w-3xl
      flex-col items-center justify-center px-5 text-center">

      <h1 className="text-7xl font-bold text-brand">
        404
      </h1>

      <h2 className="mt-4 text-2xl font-bold">
        Pagina nu a fost găsită
      </h2>

      <p className="mt-3 text-gray-600">
        Pagina pe care o cauți nu există.
      </p>

      <Link
        to="/"
        className="mt-6 rounded-lg bg-brand px-6 py-3
          font-medium text-white"
      >
        Înapoi la pagina principală
      </Link>

    </div>
  )
}

export default NotFoundPage