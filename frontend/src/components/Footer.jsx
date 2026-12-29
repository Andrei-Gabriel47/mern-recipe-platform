
import { Link } from 'react-router-dom'
import { ChefHat, Heart, ArrowUpRight } from 'lucide-react'

function Footer() {
  return (
    <footer className="mt-auto bg-ink text-white">

      <div className="page-container py-14">

        <div className="grid gap-10 md:grid-cols-3">

          <div>
            <Link to="/" className="inline-flex items-center gap-3">
              <div className="flex h-11 w-11 items-center
                justify-center rounded-2xl bg-brand">
                <ChefHat size={25} strokeWidth={1.8} />
              </div>

              <span className="text-2xl font-extrabold">
                Recipe<span className="text-[#F3A184]">Hub.</span>
              </span>
            </Link>

            <p className="mt-5 max-w-sm text-sm
              leading-relaxed text-white/65">
              Inspirație pentru fiecare masă.
              Descoperă rețete delicioase și transformă
              gătitul într-o experiență de care să te bucuri.
            </p>
          </div>

          <div>
            <h3 className="mb-5 text-sm font-bold uppercase
              tracking-widest text-white">
              Navigare
            </h3>

            <div className="flex flex-col items-start gap-3">
              <Link
                to="/"
                className="text-sm text-white/65
                  transition-colors hover:text-white"
              >
                Acasă
              </Link>

              <Link
                to="/recipes"
                className="flex items-center gap-2 text-sm
                  text-white/65 hover:text-white"
              >
                Explorează rețete
                <ArrowUpRight size={14} />
              </Link>
            </div>
          </div>

          <div>
            <h3 className="mb-5 text-sm font-bold uppercase
              tracking-widest text-white">
              Despre RecipeHub
            </h3>

            <p className="text-sm leading-relaxed text-white/65">
              O platformă dedicată pasionaților de gătit,
              unde inspirația culinară întâlnește
              simplitatea și creativitatea.
            </p>
          </div>

        </div>

        <div className="mt-12 flex flex-col gap-4 border-t
          border-white/10 pt-6 text-sm text-white/60
          sm:flex-row sm:items-center sm:justify-between">

          <p>
            © {new Date().getFullYear()} RecipeHub.
            Toate drepturile rezervate.
          </p>

          <p className="flex items-center gap-2">
            Realizat cu
            <Heart size={15} className="text-[#F3A184]" />
            pentru pasionații de gătit.
          </p>

        </div>

      </div>

    </footer>
  )
}

export default Footer