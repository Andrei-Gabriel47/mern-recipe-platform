import { useState } from 'react'

function RecipeImage({ imageUrl, title, className = '' }) {

  const [failedUrl, setFailedUrl] = useState(null)

  const hasImage = imageUrl && imageUrl !== failedUrl

  if (!hasImage) {

    return (
      <div className={`flex items-center justify-center
        bg-brand-light text-brand ${className}`}>

        <div className="text-center">

          <span className="block text-5xl" aria-hidden="true">
            🍽️
          </span>

          <span className="mt-3 block text-sm">
            Imagine indisponibilă
          </span>

        </div>

      </div>
    )
  }

  return (
    <img
      src={imageUrl}
      alt={title}
      loading="lazy"
      onError={() => setFailedUrl(imageUrl)}
      className={`w-full object-cover ${className}`}
    />
  )
}

export default RecipeImage