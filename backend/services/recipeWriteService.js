const mongoose = require('mongoose');

const Recipe = require('../models/Recipe');
const Favorite = require('../models/Favorite');

const validateRecipe = require('../utils/recipeValidation');

function createError(message, statusCode) {
  const error = new Error(message);

  error.status = statusCode;
  error.statusCode = statusCode;

  return error;
}

// Verifică existența rețetei și drepturile de autor.
async function findOwnedRecipe(recipeId, userId) {
  if (!mongoose.isObjectIdOrHexString(recipeId)) {
    throw createError('ID-ul rețetei este invalid.', 400);
  }

  const recipe = await Recipe.findById(recipeId);

  if (!recipe) {
    throw createError('Rețeta nu a fost găsită.', 404);
  }

  if (String(recipe.author) !== String(userId)) {
    throw createError(
      'Doar autorul poate modifica sau șterge această rețetă.',
      403
    );
  }

  return recipe;
}

// Returnează rețetele utilizatorului autentificat.
async function getMyRecipes(userId) {
  return Recipe.find({
    author: userId
  })
    .select(
      'title description servings prepTime tags imageUrl createdAt updatedAt'
    )
    .sort({ createdAt: -1 })
    .lean();
}

// Creează o rețetă.
async function createRecipe(data, userId) {
  const validatedData = validateRecipe(data);

  const recipe = await Recipe.create({
    ...validatedData,
    author: userId
  });

  return recipe;
}

// Actualizează o rețetă existentă.
async function updateRecipe(recipeId, data, userId) {
  const recipe = await findOwnedRecipe(recipeId, userId);

  const validatedData = validateRecipe(data);

  recipe.set(validatedData);

  await recipe.save();

  return recipe;
}

// Șterge o rețetă și referințele către aceasta din favorite.
async function deleteRecipe(recipeId, userId) {
  const recipe = await findOwnedRecipe(recipeId, userId);

  await recipe.deleteOne();

  await Favorite.deleteMany({
    recipe: recipe._id
  });
}

module.exports = {
  getMyRecipes,
  createRecipe,
  updateRecipe,
  deleteRecipe
};