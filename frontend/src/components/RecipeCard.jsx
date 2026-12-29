import { Link } from 'react-router-dom'
import RecipeImage from './RecipeImage'

function RecipeCard({ recipe }) {

  const {
    _id,
    title,
    description,
    prepTime,
    servings,
    tags = [],
    imageUrl,
    averageRating,
    ratingsCount,
    author
  } = recipe

  return (
    <article className="group flex h-full flex-col overflow-hidden
      rounded-2xl border border-gray-200 bg-white shadow-sm
      transition duration-200 hover:-translate-y-1 hover:shadow-lg">

      <Link to={`/recipes/${_id}`}>

        <RecipeImage
          imageUrl={imageUrl}
          title={title}
          className="h-52"
        />

      </Link>

      <div className="flex flex-1 flex-col p-5">

        <div className="mb-3 flex flex-wrap gap-2">

          {tags.slice(0, 3).map((tag, index) => (

            <span
              key={`${tag}-${index}`}
              className="rounded-full bg-brand-light px-3 py-1
                text-xs font-medium text-brand"
            >
              {tag}
            </span>

          ))}

        </div>

        <Link to={`/recipes/${_id}`}>

          <h2 className="text-xl font-bold text-brand
            group-hover:underline">
            {title}
          </h2>

        </Link>

        <p className="mt-2 line-clamp-2 text-sm leading-6 text-gray-600">
          {description}
        </p>

        <div className="mt-4 flex flex-wrap gap-4 text-sm text-gray-600">

          <span>{prepTime} min</span>
          <span>{servings} porții</span>

        </div>

        <div className="mt-4 flex items-center gap-2 text-sm">

          <span className="text-accent">★</span>

          {ratingsCount > 0 ? (
            <span>
              {averageRating.toFixed(1)} ({ratingsCount})
            </span>
          ) : (
            <span className="text-gray-500">
              Fără evaluări
            </span>
          )}

        </div>

        <div className="mt-auto pt-5">

          <div className="mb-4 border-t border-gray-100" />

          <p className="mb-3 text-xs text-gray-500">
            Publicată de {author?.name || 'Utilizator necunoscut'}
          </p>

          <Link
            to={`/recipes/${_id}`}
            className="block rounded-lg bg-brand px-4 py-3
              text-center text-sm font-medium text-white
              transition hover:opacity-90"
          >
            Vezi rețeta
          </Link>

        </div>

      </div>

    </article>
  )
}

export default RecipeCard