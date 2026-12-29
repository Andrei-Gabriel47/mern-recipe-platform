import { useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'

import RecipeGrid from '../components/RecipeGrid'
import SearchFilters from '../components/SearchFilters'
import StatusMessage from '../components/StatusMessage'

import {
  getRecipes,
  getTags
} from '../services/recipeApi'

import { useApi } from '../hooks/useApi'

function RecipesPage() {

  const [searchParams, setSearchParams] = useSearchParams()

  const query = searchParams.toString()

  const filters = Object.fromEntries(searchParams.entries())

  // Incarca retetele in functie de parametrii URL
  const loadRecipes = useCallback((signal) => {

    const params = Object.fromEntries(
      new URLSearchParams(query)
    )

    return getRecipes(params, signal)

  }, [query])

  const {
    data,
    loading,
    error,
    retry
  } = useApi(loadRecipes)

  // Incarca etichetele disponibile
  const {
    data: tagsData,
    loading: tagsLoading,
    error: tagsError,
    retry: retryTags
  } = useApi(getTags)

  const applyFilters = (values) => {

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
    <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8">

      <h1 className="text-4xl font-bold text-brand">
        Explorează rețete
      </h1>

      <p className="mb-8 mt-3 text-gray-600">
        Găsește rețeta potrivită după ingrediente,
        preferințe sau timpul disponibil.
      </p>

      {tagsLoading ? (

        <p role="status" className="mb-6 text-sm text-gray-500">
          Se încarcă filtrele...
        </p>

      ) : (

        <>

          {tagsError && (

            <div className="mb-4 rounded-lg bg-red-50 p-4
              text-sm text-red-700">

              Etichetele nu au putut fi încărcate.

              <button
                onClick={retryTags}
                className="ml-3 font-medium underline"
              >
                Încearcă din nou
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

      {loading || error ? (

        <StatusMessage
          loading={loading}
          error={error}
          retry={retry}
        />

      ) : (

        <>

          <p className="mb-5 text-sm text-gray-600">

            {data.total === 1
              ? '1 rețetă găsită'
              : `${data.total} rețete găsite`}

          </p>

          <RecipeGrid recipes={data.recipes} />

        </>

      )}

    </div>
  )
}

export default RecipesPage