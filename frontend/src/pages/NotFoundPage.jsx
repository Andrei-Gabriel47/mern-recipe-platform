
import { Link } from 'react-router-dom'

import {
  ChefHat,
  ArrowLeft,
  Compass,
} from 'lucide-react'

function NotFoundPage() {

  return (
    <div className="page-container flex min-h-[65vh]
      items-center justify-center py-12">

      <div className="hero-panel animate-fade-in w-full
        rounded-[30px] px-6 py-16 text-center sm:py-24">

        <div className="mx-auto mb-6 flex h-24 w-24
          items-center justify-center rounded-full
          bg-white text-brand shadow-soft">

          <ChefHat size={48} strokeWidth={1.5} />

        </div>

        <p className="font-display text-8xl
          font-bold text-brand sm:text-9xl">

          404

        </p>

        <h1 className="mt-5 font-display text-3xl
          font-bold text-ink sm:text-4xl">

          Se pare că ne-am rătăcit în bucătărie.

        </h1>

        <p className="mx-auto mt-4 max-w-md
          text-sm leading-relaxed text-muted">

          Pagina pe care o cauți nu există sau a fost mutată.
          Dar mai avem o mulțime de rețete de descoperit!

        </p>

        <div className="mt-8 flex flex-wrap
          justify-center gap-3">

          <Link to="/" className="btn-primary">
            <ArrowLeft size={17} />
            Înapoi acasă
          </Link>

          <Link to="/recipes" className="btn-secondary">
            <Compass size={17} />
            Explorează rețete
          </Link>

        </div>

      </div>

    </div>
  )
}

export default NotFoundPage
