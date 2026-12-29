
import RecipeCard from './RecipeCard'
import StatusMessage from './StatusMessage'

function RecipeGrid({ recipes = [] }) {

  if (recipes.length === 0) {
    return <StatusMessage empty />
  }

  return (
    <div className="grid grid-cols-1 gap-6
      sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">

      {recipes.map(recipe => (
        <RecipeCard
          key={recipe._id}
          recipe={recipe}
        />
      ))}

    </div>
  )
}

export default RecipeGrid
