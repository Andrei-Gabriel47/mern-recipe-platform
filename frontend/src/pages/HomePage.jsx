import { Link, useNavigate } from 'react-router-dom'

import RecipeGrid from '../components/RecipeGrid'
import StatusMessage from '../components/StatusMessage'

import { getRecipes } from '../services/recipeApi'
import { useApi } from '../hooks/useApi'

// Incarca retetele populare si recente
const loadHome = async (signal) => {

  const [popular, recent] = await Promise.all([

    getRecipes({ sort: 'popular' }, signal),

    getRecipes({ sort: 'newest' }, signal)

  ])

  return {
    popular: popular.recipes.slice(0, 3),
    recent: recent.recipes.slice(0, 3)
  }
}

function HomePage() {

  const navigate = useNavigate()

  const {
    data,
    loading,
    error,
    retry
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
      search: params.toString()
    })
  }

  return (
    <>

      {/* Sectiunea principala */}
      <section className="bg-brand px-5 py-16 text-white sm:py-24">

        <div className="mx-auto max-w-3xl text-center">

          <h1 className="text-4xl font-bold leading-tight
            sm:text-6xl">

            Ce gătim astăzi?

          </h1>

          <p className="mx-auto mt-5 max-w-xl text-lg
            leading-8 text-green-100">

            Descoperă rețete pentru orice moment al zilei,
            de la un mic dejun rapid până la desertul preferat.

          </p>

          <form
            onSubmit={handleSearch}
            className="mx-auto mt-8 flex max-w-2xl flex-col
              gap-3 rounded-xl bg-white p-2 sm:flex-row"
          >

            <label htmlFor="home-search" className="sr-only">
              Caută rețete
            </label>

            <input
              id="home-search"
              name="search"
              type="search"
              maxLength={100}
              placeholder="Caută o rețetă sau un ingredient..."
              className="min-w-0 flex-1 rounded-lg bg-white
                px-4 py-3 text-gray-700 outline-none"
            />

            <button
              type="submit"
              className="rounded-lg bg-accent px-7 py-3
                font-medium text-white hover:opacity-90"
            >
              Caută
            </button>

          </form>

        </div>

      </section>

      <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8">

        {/* Tratarea erorilor si a incarcarii */}
        {loading || error ? (

          <StatusMessage
            loading={loading}
            error={error}
            retry={retry}
          />

        ) : (

          <>

            {/* Retete populare */}
            <section className="mb-16">

              <div className="mb-6 flex flex-wrap items-center
                justify-between gap-3">

                <h2 className="text-3xl font-bold text-brand">
                  Rețete populare
                </h2>

                <Link
                  to="/recipes?sort=popular"
                  className="text-sm font-medium text-brand hover:underline"
                >
                  Vezi toate →
                </Link>

              </div>

              <RecipeGrid recipes={data.popular} />

            </section>

            {/* Retete recente */}
            <section>

              <div className="mb-6 flex flex-wrap items-center
                justify-between gap-3">

                <h2 className="text-3xl font-bold text-brand">
                  Adăugate recent
                </h2>

                <Link
                  to="/recipes?sort=newest"
                  className="text-sm font-medium text-brand hover:underline"
                >
                  Vezi toate →
                </Link>

              </div>

              <RecipeGrid recipes={data.recent} />

            </section>

          </>

        )}

      </div>

    </>
  )
}

export default HomePage