const mongoose = require('mongoose');

const Recipe = require('../models/Recipe');
const Favorite = require('../models/Favorite');

const validateRecipe = require('../utils/recipeValidation');

const {
  uploadImage,
  deleteImageSafely
} = require('./imageService');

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

// Verifică opțiunile de gestionare a imaginii.
function validateImageAction(data, file) {

  if (
    data.removeImage !== undefined &&
    typeof data.removeImage !== 'boolean'
  ) {
    throw createError(
      'Opțiunea de eliminare a imaginii este invalidă.',
      400
    );
  }

  const removeImage = data.removeImage === true;

  if (file && removeImage) {
    throw createError(
      'Nu poți înlocui și elimina imaginea simultan.',
      400
    );
  }

  return removeImage;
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

// Creează o rețetă nouă.
async function createRecipe(data, userId, file) {

  const validatedData = validateRecipe(data);

  const removeImage = validateImageAction(data, file);

  if (removeImage) {
    throw createError(
      'O rețetă nouă nu are o imagine de eliminat.',
      400
    );
  }

  let imageData = {
    imageUrl: '',
    imagePublicId: ''
  };

  if (file) {
    imageData = await uploadImage(file);
  }

  try {

    return await Recipe.create({
      ...validatedData,
      ...imageData,
      author: userId
    });

  } catch (error) {

    // Elimină imaginea nouă dacă salvarea în MongoDB eșuează.
    await deleteImageSafely(imageData.imagePublicId);

    throw error;
  }
}

// Actualizează o rețetă existentă.
async function updateRecipe(recipeId, data, userId, file) {

  const recipe = await findOwnedRecipe(recipeId, userId);

  const validatedData = validateRecipe(data);

  const removeImage = validateImageAction(data, file);

  const oldImagePublicId = recipe.imagePublicId;

  let newImageData = null;

  if (file) {
    newImageData = await uploadImage(file);
  }

  recipe.set(validatedData);

  // Înlocuirea imaginii existente.
  if (newImageData) {

    recipe.imageUrl = newImageData.imageUrl;
    recipe.imagePublicId = newImageData.imagePublicId;

  } else if (removeImage) {

    // Eliminarea imaginii existente.
    recipe.imageUrl = '';
    recipe.imagePublicId = '';
  }

  try {

    await recipe.save();

  } catch (error) {

    // Dacă MongoDB eșuează, imaginea veche rămâne validă.
    if (newImageData) {
      await deleteImageSafely(newImageData.imagePublicId);
    }

    throw error;
  }

  // Ștergem imaginea veche doar după salvarea cu succes.
  if (newImageData || removeImage) {
    await deleteImageSafely(oldImagePublicId);
  }

  return recipe;
}

// Șterge rețeta, favoritele asociate și imaginea.
async function deleteRecipe(recipeId, userId) {

  const recipe = await findOwnedRecipe(recipeId, userId);

  const imagePublicId = recipe.imagePublicId;

  await recipe.deleteOne();

  try {

    await Favorite.deleteMany({
      recipe: recipe._id
    });

  } finally {

    await deleteImageSafely(imagePublicId);

  }
}

module.exports = {
  getMyRecipes,
  createRecipe,
  updateRecipe,
  deleteRecipe
};