
import { useCallback, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import FavoriteButton from '../components/FavoriteButton';
import ReviewPanel from '../components/ReviewPanel';
import RecipeIngredients from '../components/RecipeIngredients';
import {
  ArrowLeft,
  Clock3,
  Users,
  Star,
  UserRound,
  ListChecks,
  ChefHat,
  ChevronRight,
  RotateCcw,
  Check,
} from 'lucide-react'

import RecipeImage from '../components/RecipeImage'
import StatusMessage from '../components/StatusMessage'

import { getRecipeById } from '../services/recipeApi'
import { useApi } from '../hooks/useApi'

// Componenta reutilizabila pentru informatii
function RecipeStat({ icon: Icon, label, value }) {
  return (
    <div className="flex flex-col items-center gap-2
      rounded-2xl border border-line bg-white
      px-2 py-4 text-center sm:px-4">

      <Icon
        size={23}
        strokeWidth={1.7}
        className="text-brand"
      />

      <span className="text-lg font-bold text-ink">
        {value}
      </span>

      <span className="text-xs text-muted">
        {label}
      </span>

    </div>
  )
}

// Lista interactiva de ingrediente
function IngredientsPanel({ ingredients }) {

  const [checked, setChecked] = useState([])

  const toggleIngredient = index => {

    setChecked(previous =>
      previous.includes(index)
        ? previous.filter(item => item !== index)
        : [...previous, index]
    )
  }

  const progress = ingredients.length > 0
    ? Math.round(checked.length / ingredients.length * 100)
    : 0

  return (
    <section className="content-panel">

      <div className="mb-5 flex items-center gap-3">

        <div className="rounded-xl bg-brand-light p-3 text-brand">
          <ListChecks size={23} />
        </div>

        <div>
          <h2 className="font-display text-2xl font-bold text-ink">
            Ingrediente
          </h2>

          <p className="text-xs text-muted">
            Pregătește tot ce ai nevoie.
          </p>
        </div>

      </div>

      {/* Progresul ingredientelor */}
      <div className="mb-5 rounded-xl bg-cream p-4">

        <div className="mb-2 flex items-center justify-between
          gap-2 text-xs font-semibold text-muted">

          <span>
            {checked.length} din {ingredients.length} pregătite
          </span>

          <span className="text-brand">
            {progress}%
          </span>

        </div>

        <div
          role="progressbar"
          aria-label="Ingrediente pregătite"
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={100}
          className="h-2 overflow-hidden rounded-full bg-peach"
        >

          <div
            className="h-full rounded-full bg-brand
              transition-all duration-300"
            style={{ width: `${progress}%` }}
          />

        </div>

      </div>

      <ul className="divide-y divide-line">

        {ingredients.map((ingredient, index) => {

          const isChecked = checked.includes(index)

          return (
            <li key={index}>

              <label className="flex cursor-pointer
                items-start gap-3 py-4">

                <input
                  type="checkbox"
                  checked={isChecked}
                  onChange={() => toggleIngredient(index)}
                  className="peer sr-only"
                />

                <span className={`flex h-5 w-5 shrink-0
                  items-center justify-center rounded-md
                  border transition-colors
                  peer-focus-visible:ring-2
                  peer-focus-visible:ring-brand
                  peer-focus-visible:ring-offset-2 ${
                    isChecked
                      ? 'border-brand bg-brand text-white'
                      : 'border-line bg-white'
                  }`}>

                  {isChecked && <Check size={14} />}

                </span>

                <span className={`min-w-0 flex-1 text-sm ${
                  isChecked
                    ? 'text-muted line-through'
                    : 'text-ink'
                }`}>
                  {ingredient.name}
                </span>

                <span className="shrink-0 text-sm
                  font-semibold text-brand">

                  {ingredient.quantity} {ingredient.unit}

                </span>

              </label>

            </li>
          )
        })}

      </ul>

      {checked.length > 0 && (

        <button
          type="button"
          onClick={() => setChecked([])}
          className="text-link mt-5"
        >
          <RotateCcw size={15} />
          Resetează lista
        </button>

      )}

    </section>
  )
}

function RecipeDetailsPage() {

  const { id } = useParams()

  const loadRecipe = useCallback(signal => {
    return getRecipeById(id, signal)
  }, [id])

  const {
    data,
    loading,
    error,
    retry,
  } = useApi(loadRecipe)

  if (loading || error) {
    return (
      <div className="page-container py-12">

        <Link to="/recipes" className="text-link">
          <ArrowLeft size={17} />
          Înapoi la rețete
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
    <article className="page-container animate-fade-in
      pb-16 pt-8 sm:pt-12">

      {/* Breadcrumb */}
      <nav aria-label="Fir de navigare"
        className="mb-7 flex flex-wrap items-center gap-2
          text-xs font-medium text-muted">

        <Link to="/" className="hover:text-brand">
          Acasă
        </Link>

        <ChevronRight size={14} />

        <Link to="/recipes" className="hover:text-brand">
          Rețete
        </Link>

        <ChevronRight size={14} />

        <span className="text-brand">
          {recipe.title}
        </span>

      </nav>

      {/* Prezentarea retetei */}
      <div className="grid items-center gap-8
        lg:grid-cols-2 lg:gap-12">

        <div className="overflow-hidden rounded-[26px]
          shadow-card">

          <RecipeImage
            imageUrl={recipe.imageUrl}
            title={recipe.title}
            loading="eager"
            className="aspect-5/4"
          />

        </div>

        <div>

          <div className="mb-5 flex flex-wrap gap-2">

            {(recipe.tags || []).map((tag, index) => (

              <Link
                key={`${tag}-${index}`}
                to={`/recipes?${new URLSearchParams({ tag })}`}
                className="recipe-tag hover:bg-peach"
              >
                {tag}
              </Link>

            ))}

          </div>

          <h1 className="font-display text-4xl font-bold
            leading-tight text-ink sm:text-5xl">

            {recipe.title}

          </h1>

          <p className="mt-5 text-base leading-relaxed
            text-muted sm:text-lg">

            {recipe.description}

          </p>

          {/* Autor */}
          <div className="mt-6 flex items-center gap-3">

            <div className="flex h-11 w-11 items-center
              justify-center rounded-full bg-brand-light
              text-brand">

              <UserRound size={22} />

            </div>

            <div>
              <p className="text-xs text-muted">
                Rețetă publicată de
              </p>

              <p className="text-sm font-bold text-ink">
                {recipe.author?.name || 'Utilizator necunoscut'}
              </p>
            </div>
            <div className="mt-5">

              <FavoriteButton
                recipe={recipe}
                showLabel
              />

            </div>
          </div>

          {/* Informatii */}
          <div className="mt-7 grid grid-cols-3 gap-3">

            <RecipeStat
              icon={Clock3}
              label="Preparare"
              value={`${recipe.prepTime} min`}
            />

            <RecipeStat
              icon={Users}
              label="Porții"
              value={recipe.servings}
            />

            <RecipeStat
              icon={Star}
              label="Evaluare"
              value={
                recipe.ratingsCount > 0
                  ? `${Number(recipe.averageRating).toFixed(1)}/5`
                  : '—'
              }
            />

          </div>

        </div>

      </div>

      {/* Ingrediente si mod de preparare */}
      <div className="mt-12 grid items-start gap-7
        lg:grid-cols-3">

            <RecipeIngredients
      key={recipe._id}
      recipe={recipe}
    />

        <section className="content-panel lg:col-span-2">

          <div className="mb-8 flex items-center gap-3">

            <div className="rounded-xl bg-brand-light
              p-3 text-brand">

              <ChefHat size={24} />

            </div>

            <div>

              <h2 className="font-display text-2xl
                font-bold text-ink sm:text-3xl">

                Mod de preparare

              </h2>

              <p className="text-xs text-muted">
                Urmează instrucțiunile pas cu pas.
              </p>

            </div>

          </div>

          <ol className="space-y-6">

            {(recipe.steps || []).map((step, index) => (

              <li
                key={index}
                className="flex items-start gap-4
                  rounded-2xl border border-line
                  bg-cream p-4 sm:gap-5 sm:p-6"
              >

                <div className="flex h-10 w-10 shrink-0
                  items-center justify-center rounded-xl
                  bg-brand text-sm font-bold text-white">

                  {String(index + 1).padStart(2, '0')}

                </div>

                <div>

                  <h3 className="mb-2 text-sm
                    font-bold text-brand">

                    Pasul {index + 1}

                  </h3>

                  <p className="text-sm leading-relaxed
                    text-ink sm:text-base">

                    {step}

                  </p>

                </div>

              </li>

            ))}

          </ol>
          <div className="mt-8">

          <ReviewPanel
            key={recipe._id}
            recipeId={recipe._id}
            onChanged={retry}
          />

          </div>

          <div className="mt-8 rounded-2xl
            bg-brand-light p-6 text-center">

            <ChefHat
              size={30}
              className="mx-auto mb-3 text-brand"
            />

            <p className="font-display text-2xl
              font-bold text-brand-dark">

              Poftă bună!

            </p>

            <p className="mt-2 text-sm text-muted">
              Bucură-te de preparatul tău.
            </p>

          </div>

        </section>

      </div>

      <Link to="/recipes" className="btn-secondary mt-10">
        <ArrowLeft size={17} />
        Explorează alte rețete
      </Link>

    </article>
  )
}

export default RecipeDetailsPage
