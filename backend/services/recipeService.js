const Recipe = require('../models/Recipe');
const Favorite = require('../models/Favorite');
const User = require("../models/User");

const {
  buildRecipeFilter
} = require('../utils/recipeFilters');

// Calculeaza media evaluarilor unei retete
const calculateAverageRating = (ratings = []) => {

  if (ratings.length === 0) {
    return 0;
  }

  const total = ratings.reduce(
    (sum, rating) => sum + rating.score,
    0
  );

  return Number(
    (total / ratings.length).toFixed(2)
  );
};

// Calculeaza numarul de favorite pentru fiecare reteta
const getFavoriteCounts = async (recipeIds) => {

  const results = await Favorite.aggregate([
    {
      $match: {
        recipe: {
          $in: recipeIds
        }
      }
    },
    {
      $group: {
        _id: '$recipe',
        count: {
          $sum: 1
        }
      }
    }
  ]);

  return new Map(
    results.map(item => [
      item._id.toString(),
      item.count
    ])
  );
};

// Pregateste datele publice ale unei retete
const formatRecipe = (
  recipe,
  favoritesCount = 0,
  includeDetails = false
) => {

  const ratings = recipe.ratings || [];

  const result = {
    _id: recipe._id,
    title: recipe.title,
    description: recipe.description,
    servings: recipe.servings,
    prepTime: recipe.prepTime,
    tags: recipe.tags,
    imageUrl: recipe.imageUrl,
    author: recipe.author,
    averageRating: calculateAverageRating(ratings),
    ratingsCount: ratings.length,
    favoritesCount,
    createdAt: recipe.createdAt,
    updatedAt: recipe.updatedAt
  };

  if (includeDetails) {

    result.ingredients = recipe.ingredients;
    result.steps = recipe.steps;

    result.ratings = ratings.map(rating => ({
      score: rating.score,
      comment: rating.comment,
      createdAt: rating.createdAt,
      updatedAt: rating.updatedAt
    }));
  }

  return result;
};

// Sorteaza lista de retete
const sortRecipes = (recipes, sort) => {

  const compareNewest = (a, b) => {
    return (
      new Date(b.createdAt) - new Date(a.createdAt) ||
      b._id.toString().localeCompare(a._id.toString())
    );
  };

  switch (sort) {

    case 'popular':
      return recipes.sort((a, b) =>
        b.favoritesCount - a.favoritesCount ||
        b.averageRating - a.averageRating ||
        compareNewest(a, b)
      );

    case 'prepTime':
      return recipes.sort((a, b) =>
        a.prepTime - b.prepTime ||
        compareNewest(a, b)
      );

    case 'rating':
      return recipes.sort((a, b) =>
        b.averageRating - a.averageRating ||
        b.ratingsCount - a.ratingsCount ||
        compareNewest(a, b)
      );

    case 'newest':
    default:
      return recipes.sort(compareNewest);
  }
};

// Obtine toate retetele care respecta filtrele
const getRecipes = async (options) => {

  const filter = buildRecipeFilter(options);

  const recipes = await Recipe.find(filter)
    .populate('author', 'name')
    .lean();

  const recipeIds = recipes.map(
    recipe => recipe._id
  );

  const favorites = await getFavoriteCounts(recipeIds);

  const formattedRecipes = recipes.map(recipe => {

    const favoritesCount = favorites.get(
      recipe._id.toString()
    ) || 0;

    return formatRecipe(
      recipe,
      favoritesCount
    );
  });

  return sortRecipes(
    formattedRecipes,
    options.sort
  );
};

// Obtine detaliile unei retete dupa ID
const getRecipeById = async (id) => {

  const recipe = await Recipe.findById(id)
    .populate('author', 'name')
    .lean();

  if (!recipe) {
    return null;
  }

  const favoritesCount = await Favorite.countDocuments({
    recipe: recipe._id
  });

  return formatRecipe(
    recipe,
    favoritesCount,
    true
  );
};

// Obtine toate etichetele disponibile
const getAvailableTags = async () => {

  const tags = await Recipe.distinct('tags');

  return tags.sort((a, b) =>
    a.localeCompare(b, 'ro')
  );
};

module.exports = {
  calculateAverageRating,
  getRecipes,
  getRecipeById,
  getAvailableTags
};