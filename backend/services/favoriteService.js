const mongoose = require('mongoose');

const Favorite = require('../models/Favorite');
const Recipe = require('../models/Recipe');

function createError(message, statusCode) {

  const error = new Error(message);

  error.statusCode = statusCode;
  error.status = statusCode;

  return error;
}

// Verifică dacă ID-ul rețetei este valid.
function validateRecipeId(recipeId) {

  if (!mongoose.isObjectIdOrHexString(recipeId)) {
    throw createError(
      'ID-ul rețetei este invalid.',
      400
    );
  }
}

// Pregătește datele pentru cardurile de rețete.
function serializeRecipe(recipe, favoritesCount) {

  const ratings = recipe.ratings || [];

  const ratingsCount = ratings.length;

  const averageRating = ratingsCount
    ? Number(
        (
          ratings.reduce(
            (sum, rating) => sum + rating.score,
            0
          ) / ratingsCount
        ).toFixed(1)
      )
    : 0;

  return {
    _id: recipe._id,
    title: recipe.title,
    description: recipe.description,
    servings: recipe.servings,
    prepTime: recipe.prepTime,
    tags: recipe.tags || [],
    imageUrl: recipe.imageUrl || '',
    author: recipe.author,
    createdAt: recipe.createdAt,
    updatedAt: recipe.updatedAt,
    averageRating,
    ratingsCount,
    favoritesCount
  };
}

// Returnează rețetele favorite ale utilizatorului.
async function getFavorites(userId) {

  const favorites = await Favorite.find({
    user: userId
  })
    .populate({
      path: 'recipe',
      populate: {
        path: 'author',
        select: 'name'
      }
    })
    .sort({ createdAt: -1 })
    .lean();

  // Ignoră eventualele referințe către rețete inexistente.
  const validFavorites = favorites.filter(
    (favorite) => favorite.recipe
  );

  const recipeIds = validFavorites.map(
    (favorite) => favorite.recipe._id
  );

  // Calculează numărul total de salvări pentru fiecare rețetă.
  const counts = await Favorite.aggregate([
    {
      $match: {
        recipe: { $in: recipeIds }
      }
    },
    {
      $group: {
        _id: '$recipe',
        count: { $sum: 1 }
      }
    }
  ]);

  const countsMap = new Map(
    counts.map((item) => [
      String(item._id),
      item.count
    ])
  );

  return validFavorites.map((favorite) =>
    serializeRecipe(
      favorite.recipe,
      countsMap.get(String(favorite.recipe._id)) || 0
    )
  );
}

// Adaugă o rețetă la favorite.
async function addFavorite(userId, recipeId) {

  validateRecipeId(recipeId);

  const recipe = await Recipe.exists({
    _id: recipeId
  });

  if (!recipe) {
    throw createError(
      'Rețeta nu a fost găsită.',
      404
    );
  }

  let created = false;

  try {

    const result = await Favorite.updateOne(
      {
        user: userId,
        recipe: recipeId
      },
      {
        $setOnInsert: {
          user: userId,
          recipe: recipeId
        }
      },
      {
        upsert: true
      }
    );

    created = result.upsertedCount === 1;

  } catch (error) {

    // Indexul unic previne inclusiv duplicatele
    // produse de cereri simultane.
    if (error.code !== 11000) {
      throw error;
    }
  }

  const favoritesCount = await Favorite.countDocuments({
    recipe: recipeId
  });

  return {
    recipeId,
    isFavorite: true,
    favoritesCount,
    created
  };
}

// Elimină o rețetă din favorite.
async function removeFavorite(userId, recipeId) {

  validateRecipeId(recipeId);

  await Favorite.deleteOne({
    user: userId,
    recipe: recipeId
  });

  const favoritesCount = await Favorite.countDocuments({
    recipe: recipeId
  });

  return {
    recipeId,
    isFavorite: false,
    favoritesCount
  };
}

module.exports = {
  getFavorites,
  addFavorite,
  removeFavorite
};