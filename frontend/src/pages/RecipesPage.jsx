
import { useCallback } from 'react'
import { Link, useSearchParams } from 'react-router-dom'

import {
  Compass,
  ChevronRight,
  LayoutGrid,
  RefreshCw,
} from 'lucide-react'

import RecipeGrid from '../components/RecipeGrid'
import SearchFilters from '../components/SearchFilters'
import StatusMessage from '../components/StatusMessage'

import {
  getRecipes,
  getTags,
} from '../services/recipeApi'

import { useApi } from '../hooks/useApi'

function RecipesPage() {

  const [searchParams, setSearchParams] = useSearchParams()

  const query = searchParams.toString()
  const filters = Object.fromEntries(searchParams.entries())

  const loadRecipes = useCallback(signal => {

    const params = Object.fromEntries(
      new URLSearchParams(query)
    )

    return getRecipes(params, signal)

  }, [query])

  const {
    data,
    loading,
    error,
    retry,
  } = useApi(loadRecipes)

  const {
    data: tagsData,
    loading: tagsLoading,
    error: tagsError,
    retry: retryTags,
  } = useApi(getTags)

  const applyFilters = values => {

    const params = new URLSearchParams()

    Object.entries(values).forEach(([key, value]) => {
      if (value) {
        params.set(key, value)
      }
    })

    setSearchParams(params)
  }

  const resetFilters = () => {
    setSearchParams({})
  }

  return (
    <div className="page-container animate-fade-in
      pb-16 pt-8 sm:pt-12">

      {/* Breadcrumb */}
      <nav aria-label="Fir de navigare"
        className="mb-6 flex items-center gap-2
          text-xs font-medium text-muted">

        <Link to="/" className="hover:text-brand">
          Acasă
        </Link>

        <ChevronRight size={14} />

        <span className="text-brand">
          Explorează rețete
        </span>

      </nav>

      {/* Titlul catalogului */}
      <section className="hero-panel mb-8 flex
        flex-wrap items-center justify-between gap-6
        rounded-[28px] p-7 sm:p-10">

        <div>

          <span className="section-label">
            Descoperă gusturi noi
          </span>

          <h1 className="mt-3 font-display text-4xl
            font-bold text-ink sm:text-5xl">

            Explorează rețete

          </h1>

          <p className="mt-4 max-w-xl text-sm
            leading-relaxed text-muted sm:text-base">

            De la idei rapide pentru micul dejun până
            la preparate speciale pentru întreaga familie.

          </p>

        </div>

        <div className="hidden h-24 w-24 items-center
          justify-center rounded-3xl bg-white/80
          text-brand sm:flex">

          <Compass size={48} strokeWidth={1.4} />

        </div>

      </section>

      {/* Filtre */}
      {tagsLoading ? (

        <p role="status" className="mb-6 text-sm text-muted">
          Se încarcă filtrele...
        </p>

      ) : (

        <>

          {tagsError && (
            <div className="mb-4 flex flex-wrap items-center
              gap-3 rounded-xl bg-red-50 p-4 text-sm
              text-red-700">

              Etichetele nu au putut fi încărcate.

              <button
                onClick={retryTags}
                className="flex items-center gap-2 font-semibold"
              >
                <RefreshCw size={15} />
                Reîncearcă
              </button>

            </div>
          )}

          <SearchFilters
            key={query}
            filters={filters}
            tags={tagsData?.tags || []}
            onApply={applyFilters}
            onReset={resetFilters}
          />

        </>

      )}

      {/* Rezultate */}
      {loading || error ? (

        <StatusMessage
          loading={loading}
          error={error}
          retry={retry}
        />

      ) : (

        <>

          <div className="mb-6 flex flex-wrap items-center
            justify-between gap-3">

            <div className="flex items-center gap-3">

              <LayoutGrid size={20} className="text-brand" />

              <h2 className="font-semibold text-ink">
                {data.total === 1
                  ? '1 rețetă găsită'
                  : `${data.total} rețete găsite`}
              </h2>

            </div>

            {filters.search && (
              <span className="recipe-tag">
                Căutare: {filters.search}
              </span>
            )}

          </div>

          <RecipeGrid recipes={data.recipes} />

        </>

      )}

    </div>
  )
}

export default RecipesPage
