
import { Link } from 'react-router-dom'
import {
  Clock3,
  Users,
  Star,
  ArrowUpRight,
  UserRound,
} from 'lucide-react'

import RecipeImage from './RecipeImage'
import FavoriteButton from './FavoriteButton';

function RecipeCard({ recipe }) {
  const {
    _id,
    title,
    description,
    prepTime,
    servings,
    tags = [],
    imageUrl,
    averageRating = 0,
    ratingsCount = 0,
    author,
  } = recipe

  return (
    <article className="recipe-card group flex h-full flex-col">

      {/* Imaginea retetei */}
      <div className="relative overflow-hidden">

        <Link
          to={`/recipes/${_id}`}
          aria-label={`Vezi rețeta ${title}`}
          className="block overflow-hidden"
        >
          <RecipeImage
            imageUrl={imageUrl}
            title={title}
            className="aspect-4/3"
          />
        </Link>

        <div className="absolute right-3 top-3 z-10">
          <FavoriteButton recipe={recipe} />
        </div>


        {tags.length > 0 && (
          <span className="absolute left-4 top-4 rounded-full
            bg-white/95 px-3 py-1.5 text-xs font-bold
            capitalize text-brand shadow-sm">
            {tags[0]}
          </span>
        )}

        <div className="absolute bottom-4 right-4 flex
          items-center gap-1.5 rounded-full bg-white/95
          px-3 py-1.5 text-xs font-semibold text-ink">

          <Clock3 size={14} className="text-brand" />
          {prepTime} min

        </div>

      </div>

      {/* Informatii despre reteta */}
      <div className="flex flex-1 flex-col p-5 sm:p-6">

        <div className="mb-3 flex flex-wrap gap-2">

          {tags.slice(1, 3).map((tag, index) => (
            <span
              key={`${tag}-${index}`}
              className="recipe-tag"
            >
              {tag}
            </span>
          ))}

        </div>

        <Link to={`/recipes/${_id}`}>
          <h2 className="font-display text-2xl font-bold
            text-ink transition-colors group-hover:text-brand">
            {title}
          </h2>
        </Link>

        <p className="mt-3 line-clamp-2 text-sm
          leading-relaxed text-muted">
          {description}
        </p>

        <div className="mt-5 flex flex-wrap items-center
          gap-4 text-sm text-muted">

          <span className="flex items-center gap-2">
            <Users size={16} className="text-brand" />
            {servings} porții
          </span>

          <span className="flex items-center gap-1.5">
            <Star
              size={16}
              className="text-amber-500"
              fill={ratingsCount > 0 ? 'currentColor' : 'none'}
            />

            {ratingsCount > 0
              ? `${Number(averageRating).toFixed(1)} (${ratingsCount})`
              : 'Fără evaluări'}
          </span>

        </div>

        {/* Partea inferioara a cardului */}
        <div className="mt-auto pt-6">

          <div className="flex items-center justify-between
            gap-3 border-t border-line pt-4">

            <div className="flex min-w-0 items-center gap-2">

              <div className="flex h-8 w-8 shrink-0
                items-center justify-center rounded-full
                bg-brand-light text-brand">
                <UserRound size={15} />
              </div>

              <span className="truncate text-xs text-muted">
                {author?.name || 'Utilizator necunoscut'}
              </span>

            </div>

            <Link
              to={`/recipes/${_id}`}
              className="flex shrink-0 items-center gap-1
                text-sm font-bold text-brand hover:text-brand-dark"
            >
              Vezi rețeta
              <ArrowUpRight size={17} />
            </Link>

          </div>

        </div>

      </div>

    </article>
  )
}

export default RecipeCard
