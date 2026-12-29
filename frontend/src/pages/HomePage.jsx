
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import {
  Search,
  ArrowRight,
  Coffee,
  Utensils,
  Salad,
  CakeSlice,
  Leaf,
  Soup,
  ChefHat,
  Sparkles,
  BookOpen,
} from 'lucide-react'

import RecipeGrid from '../components/RecipeGrid'
import StatusMessage from '../components/StatusMessage'

import { getRecipes } from '../services/recipeApi'
import { useApi } from '../hooks/useApi'

const categories = [
  { name: 'Mic dejun', search: 'mic dejun', icon: Coffee },
  { name: 'Prânz', search: 'pranz', icon: Utensils },
  { name: 'Salate', search: 'salata', icon: Salad },
  { name: 'Deserturi', search: 'desert', icon: CakeSlice },
  { name: 'Vegetarian', search: 'vegetarian', icon: Leaf },
  { name: 'Supe', search: 'supa', icon: Soup },
]

// Incarca retetele populare si recente
const loadHome = async (signal) => {

  const [popular, recent] = await Promise.all([
    getRecipes({ sort: 'popular' }, signal),
    getRecipes({ sort: 'newest' }, signal),
  ])

  return {
    popular: popular.recipes.slice(0, 3),
    recent: recent.recipes.slice(0, 3),
  }
}

function HomePage() {
  const navigate = useNavigate()

  const [heroImageFailed, setHeroImageFailed] = useState(false)

  const {
    data,
    loading,
    error,
    retry,
  } = useApi(loadHome)

  const handleSearch = (event) => {
    event.preventDefault()

    const formData = new FormData(event.currentTarget)
    const search = String(formData.get('search')).trim()

    const params = new URLSearchParams()

    if (search) {
      params.set('search', search)
    }

    navigate({
      pathname: '/recipes',
      search: params.toString(),
    })
  }

  return (
    <div className="animate-fade-in">

      {/* HERO */}
      <section className="page-container pt-8 sm:pt-12">

        <div className="hero-panel grid items-center gap-10
          overflow-hidden rounded-[30px] p-6
          sm:p-10 lg:grid-cols-2 lg:p-14">

          {/* Continutul principal */}
          <div>

            <span className="inline-flex items-center gap-2
              rounded-full bg-white/80 px-4 py-2
              text-xs font-bold uppercase tracking-wider
              text-brand">

              <Sparkles size={15} />
              Inspirație pentru fiecare zi

            </span>

            <h1 className="hero-title mt-6 text-ink">
              Bucuria de a găti
              <span className="block text-brand">
                începe aici.
              </span>
            </h1>

            <p className="mt-6 max-w-lg text-base
              leading-relaxed text-muted sm:text-lg">

              Descoperă rețete delicioase, ingrediente simple
              și idei creative pentru fiecare moment al zilei.

            </p>

            {/* Formular de cautare */}
            <form
              onSubmit={handleSearch}
              className="mt-8 flex flex-col gap-2 rounded-2xl
                border border-line bg-white p-2
                shadow-soft sm:flex-row sm:items-center"
            >

              <div className="flex min-w-0 flex-1
                items-center gap-3 px-3">

                <Search size={21} className="shrink-0 text-brand" />

                <label htmlFor="home-search" className="sr-only">
                  Caută o rețetă
                </label>

                <input
                  id="home-search"
                  name="search"
                  type="search"
                  maxLength={100}
                  placeholder="Ce ai poftă să gătești?"
                  className="w-full min-w-0 bg-transparent
                    py-3 text-sm text-ink outline-none
                    placeholder:text-muted/70"
                />

              </div>

              <button type="submit" className="btn-primary">
                Caută
                <ArrowRight size={18} />
              </button>

            </form>

            <Link
              to="/recipes"
              className="text-link mt-6"
            >
              Explorează toate rețetele
              <ArrowRight size={16} />
            </Link>

          </div>

          {/* Fotografia principala */}
          <div className="relative">

            {heroImageFailed ? (

              <div className="hero-image flex flex-col
                items-center justify-center gap-4
                bg-peach text-brand">

                <ChefHat size={80} strokeWidth={1.2} />

                <span className="font-display text-2xl font-bold">
                  RecipeHub
                </span>

              </div>

            ) : (

              <img
                src="/images/hero.webp"
                alt="Preparate culinare cu ingrediente proaspete"
                className="hero-image shadow-card"
                onError={() => setHeroImageFailed(true)}
              />

            )}

            <div className="absolute bottom-4 left-4
              flex items-center gap-3 rounded-2xl
              bg-white/95 p-3 shadow-card sm:bottom-6
              sm:left-6 sm:p-4">

              <div className="flex h-11 w-11 items-center
                justify-center rounded-xl bg-brand-light
                text-brand">

                <ChefHat size={24} />

              </div>

              <div>
                <p className="text-sm font-bold text-ink">
                  Gătește cu pasiune
                </p>

                <p className="text-xs text-muted">
                  Descoperă gusturi noi
                </p>
              </div>

            </div>

          </div>

        </div>

      </section>

      {/* CATEGORII */}
      <section className="page-container py-16 sm:py-20">

        <div className="mb-9 text-center">

          <span className="section-label">
            Pentru toate gusturile
          </span>

          <h2 className="section-title mt-3">
            Ce ai poftă să gătești?
          </h2>

          <p className="mt-3 text-sm text-muted">
            Alege categoria preferată și găsește inspirație.
          </p>

        </div>

        <div className="grid grid-cols-2 gap-3
          sm:grid-cols-3 lg:grid-cols-6 lg:gap-5">

          {categories.map(({ name, search, icon: Icon }) => (

            <Link
              key={name}
              to={`/recipes?${new URLSearchParams({ search })}`}
              className="category-card"
            >

              <div className="category-icon">
                <Icon size={27} strokeWidth={1.7} />
              </div>

              <span className="text-sm font-bold text-ink">
                {name}
              </span>

            </Link>

          ))}

        </div>

      </section>

      {/* RETETE DIN API */}
      <div className="page-container pb-16">

        {loading || error ? (

          <StatusMessage
            loading={loading}
            error={error}
            retry={retry}
          />

        ) : (

          <>

            {/* Retete populare */}
            <section className="mb-16 sm:mb-20">

              <div className="mb-8 flex flex-wrap items-end
                justify-between gap-4">

                <div>

                  <span className="section-label">
                    Preferatele comunității
                  </span>

                  <h2 className="section-title mt-3">
                    Rețete populare
                  </h2>

                  <p className="mt-3 text-sm text-muted">
                    Descoperă preparatele apreciate de comunitate.
                  </p>

                </div>

                <Link
                  to="/recipes?sort=popular"
                  className="text-link"
                >
                  Vezi toate
                  <ArrowRight size={18} />
                </Link>

              </div>

              <RecipeGrid recipes={data.popular} />

            </section>

            {/* Retete recente */}
            <section>

              <div className="mb-8 flex flex-wrap items-end
                justify-between gap-4">

                <div>

                  <span className="section-label">
                    Inspirație proaspătă
                  </span>

                  <h2 className="section-title mt-3">
                    Adăugate recent
                  </h2>

                  <p className="mt-3 text-sm text-muted">
                    Cele mai noi rețete din comunitatea RecipeHub.
                  </p>

                </div>

                <Link
                  to="/recipes?sort=newest"
                  className="text-link"
                >
                  Vezi toate
                  <ArrowRight size={18} />
                </Link>

              </div>

              <RecipeGrid recipes={data.recent} />

            </section>

          </>

        )}

      </div>

      {/* Sectiune finala */}
      <section className="page-container pb-16">

        <div className="relative overflow-hidden
          rounded-[28px] bg-ink px-6 py-12 text-center
          text-white sm:px-12 sm:py-16">

          <div aria-hidden="true"
            className="absolute -left-20 -top-20 h-64 w-64
              rounded-full bg-brand/20 blur-3xl" />

          <div aria-hidden="true"
            className="absolute -bottom-20 -right-20 h-64 w-64
              rounded-full bg-brand/20 blur-3xl" />

          <div className="relative mx-auto max-w-2xl">

            <div className="mx-auto mb-6 flex h-16 w-16
              items-center justify-center rounded-2xl
              bg-white/10">

              <BookOpen size={30} className="text-[#F3A184]" />

            </div>

            <h2 className="font-display text-3xl font-bold
              sm:text-4xl">

              Fiecare rețetă spune o poveste.

            </h2>

            <p className="mt-4 text-sm leading-relaxed
              text-white/70 sm:text-base">

              De la preparate rapide până la deserturi
              spectaculoase, găsește inspirația de care
              ai nevoie pentru următoarea ta masă.

            </p>

            <Link to="/recipes" className="btn-primary mt-7">
              Descoperă rețetele
              <ArrowRight size={18} />
            </Link>

          </div>

        </div>

      </section>

    </div>
  )
}

export default HomePage
