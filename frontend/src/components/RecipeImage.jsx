
import { useState } from 'react'
import { UtensilsCrossed } from 'lucide-react'

// Imagini locale pentru retetele demonstrative
const demoImages = [
  { keyword: 'paste', path: '/images/recipes/paste.webp' },
  { keyword: 'salata', path: '/images/recipes/salata.webp' },
  { keyword: 'clatite', path: '/images/recipes/clatite.webp' },
  { keyword: 'briose', path: '/images/recipes/briose.webp' },
  { keyword: 'supa', path: '/images/recipes/supa.webp' },
  { keyword: 'pui', path: '/images/recipes/pui.webp' },
]

function getDemoImage(title = '') {
  const normalizedTitle = title
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')

  return demoImages.find(item =>
    normalizedTitle.includes(item.keyword)
  )?.path
}

function RecipeImage({
  imageUrl,
  title,
  className = '',
  loading = 'lazy',
}) {
  const [failedUrl, setFailedUrl] = useState(null)

  const source = imageUrl || getDemoImage(title)

  if (!source || source === failedUrl) {
    return (
      <div
        className={`flex items-center justify-center
          bg-linear-to-br from-brand-light to-peach
          ${className}`}
      >
        <div className="flex flex-col items-center gap-3">
          <div className="rounded-full bg-white/70 p-5">
            <UtensilsCrossed
              size={36}
              strokeWidth={1.3}
              className="text-brand"
            />
          </div>

          <span className="text-xs font-medium text-muted">
            Imagine indisponibilă
          </span>
        </div>
      </div>
    )
  }

  return (
    <img
      src={source}
      alt={title}
      loading={loading}
      onError={() => setFailedUrl(source)}
      className={`w-full object-cover ${className}`}
    />
  )
}

export default RecipeImage
