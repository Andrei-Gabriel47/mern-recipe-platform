import { useCallback } from 'react'
import { Link, useParams } from 'react-router-dom'

import RecipeImage from '../components/RecipeImage'
import StatusMessage from '../components/StatusMessage'

import { getRecipeById } from '../services/recipeApi'
import { useApi } from '../hooks/useApi'

function RecipeDetailsPage() {

  const { id } = useParams()

  const loadRecipe = useCallback((signal) => {

    return getRecipeById(id, signal)

  }, [id])

  const {
    data,
    loading,
    error,
    retry
  } = useApi(loadRecipe)

  if (loading || error) {

    return (
      <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8">

        <Link to="/recipes" className="text-brand hover:underline">
          ← Înapoi la rețete
        </Link>

        <StatusMessage
          loading={loading}
          error={error}
          retry={retry}
        />

      </div>
    )
  }

  const recipe = data.recipe

  return (
    <article className="mx-auto max-w-7xl px-5 py-10 sm:px-8">

      <Link
        to="/recipes"
        className="mb-6 inline-block text-sm font-medium
          text-brand hover:underline"
      >
        ← Înapoi la rețete
      </Link>

      {/* Informatiile principale */}
      <div className="grid grid-cols-1 items-center
        gap-8 lg:grid-cols-2">

        <RecipeImage
          imageUrl={recipe.imageUrl}
          title={recipe.title}
          className="h-72 rounded-2xl sm:h-96"
        />

        <div>

          <div className="mb-4 flex flex-wrap gap-2">

            {recipe.tags.map((tag, index) => (

              <Link
                key={`${tag}-${index}`}
                to={`/recipes?${new URLSearchParams({ tag })}`}
                className="rounded-full bg-brand-light
                  px-3 py-1 text-sm text-brand hover:opacity-80"
              >
                {tag}
              </Link>

            ))}

          </div>

          <h1 className="text-4xl font-bold text-brand sm:text-5xl">
            {recipe.title}
          </h1>

          <p className="mt-4 leading-7 text-gray-600">
            {recipe.description}
          </p>

          <p className="mt-5 text-sm text-gray-500">
            Publicată de {recipe.author?.name || 'Utilizator necunoscut'}
          </p>

          <div className="mt-6 grid grid-cols-3 gap-3">

            <div className="rounded-xl bg-white p-4 text-center">

              <p className="text-xs text-gray-500">Timp</p>

              <p className="mt-1 font-bold text-brand">
                {recipe.prepTime} min
              </p>

            </div>

            <div className="rounded-xl bg-white p-4 text-center">

              <p className="text-xs text-gray-500">Porții</p>

              <p className="mt-1 font-bold text-brand">
                {recipe.servings}
              </p>

            </div>

            <div className="rounded-xl bg-white p-4 text-center">

              <p className="text-xs text-gray-500">Evaluare</p>

              <p className="mt-1 font-bold text-brand">

                {recipe.ratingsCount > 0
                  ? `${recipe.averageRating.toFixed(1)}/5`
                  : '—'}

              </p>

            </div>

          </div>

        </div>

      </div>

      {/* Ingrediente si instructiuni */}
      <div className="mt-10 grid grid-cols-1 items-start
        gap-8 lg:grid-cols-3">

        <section className="rounded-2xl border
          border-gray-200 bg-white p-6">

          <h2 className="mb-6 text-2xl font-bold text-brand">
            Ingrediente
          </h2>

          <ul className="divide-y divide-gray-100">

            {recipe.ingredients.map((ingredient, index) => (

              <li
                key={index}
                className="flex items-start justify-between
                  gap-4 py-3 text-sm"
              >

                <span>{ingredient.name}</span>

                <span className="shrink-0 font-medium text-brand">
                  {ingredient.quantity} {ingredient.unit}
                </span>

              </li>

            ))}

          </ul>

        </section>

        <section className="rounded-2xl border
          border-gray-200 bg-white p-6 lg:col-span-2">

          <h2 className="mb-6 text-2xl font-bold text-brand">
            Mod de preparare
          </h2>

          <ol className="space-y-6">

            {recipe.steps.map((step, index) => (

              <li key={index} className="flex items-start gap-4">

                <span className="flex h-9 w-9 shrink-0
                  items-center justify-center rounded-full
                  bg-brand text-sm font-bold text-white">
                  {index + 1}
                </span>

                <p className="pt-1 leading-7 text-gray-700">
                  {step}
                </p>

              </li>

            ))}

          </ol>

        </section>

      </div>

    </article>
  )
}

export default RecipeDetailsPage