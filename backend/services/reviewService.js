const mongoose = require('mongoose');

const Recipe = require('../models/Recipe');

function createError(message, statusCode) {

  const error = new Error(message);

  error.status = statusCode;
  error.statusCode = statusCode;

  return error;
}

function validateRecipeId(recipeId) {

  if (!mongoose.isObjectIdOrHexString(recipeId)) {
    throw createError(
      'ID-ul rețetei este invalid.',
      400
    );
  }
}

function validateReview(data) {

  const { score, comment = '' } = data || {};

  if (
    !Number.isInteger(score) ||
    score < 1 ||
    score > 5
  ) {
    throw createError(
      'Evaluarea trebuie să fie un număr întreg între 1 și 5.',
      400
    );
  }

  if (
    typeof comment !== 'string' ||
    comment.trim().length > 500
  ) {
    throw createError(
      'Comentariul poate conține maximum 500 de caractere.',
      400
    );
  }

  return {
    score,
    comment: comment.trim()
  };
}

// Returnează recenziile publice ale unei rețete.
async function getReviews(recipeId) {

  validateRecipeId(recipeId);

  const recipe = await Recipe.findById(recipeId)
    .select('ratings')
    .populate('ratings.user', 'name')
    .lean();

  if (!recipe) {
    throw createError(
      'Rețeta nu a fost găsită.',
      404
    );
  }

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

  const distribution = {
    1: 0,
    2: 0,
    3: 0,
    4: 0,
    5: 0
  };

  const reviews = ratings.map((rating) => {

    distribution[rating.score]++;

    return {
      _id: rating._id,
      user: rating.user
        ? {
            _id: rating.user._id,
            name: rating.user.name
          }
        : null,
      score: rating.score,
      comment: rating.comment || '',
      createdAt: rating.createdAt,
      updatedAt: rating.updatedAt
    };

  });

  reviews.sort(
    (a, b) =>
      new Date(b.updatedAt || b.createdAt || 0) -
      new Date(a.updatedAt || a.createdAt || 0)
  );

  return {
    reviews,
    averageRating,
    ratingsCount,
    distribution
  };
}

// Creează sau actualizează evaluarea utilizatorului.
async function saveReview(recipeId, userId, data) {

  validateRecipeId(recipeId);

  const { score, comment } = validateReview(data);

  const now = new Date();

  // Încercăm mai întâi actualizarea evaluării existente.
  // Dacă nu există, adăugăm una nouă.
  for (let attempt = 0; attempt < 3; attempt++) {

    const updated = await Recipe.updateOne(
      {
        _id: recipeId,
        'ratings.user': userId
      },
      {
        $set: {
          'ratings.$.score': score,
          'ratings.$.comment': comment,
          'ratings.$.updatedAt': now
        }
      },
      {
        runValidators: true
      }
    );

    if (updated.matchedCount > 0) {
      return {
        created: false,
        ...(await getReviews(recipeId))
      };
    }

    // Adaugă evaluarea doar dacă utilizatorul nu are deja una.
    const inserted = await Recipe.updateOne(
      {
        _id: recipeId,
        'ratings.user': {
          $ne: userId
        }
      },
      {
        $push: {
          ratings: {
            user: userId,
            score,
            comment,
            createdAt: now,
            updatedAt: now
          }
        }
      },
      {
        runValidators: true
      }
    );

    if (inserted.matchedCount > 0) {
      return {
        created: true,
        ...(await getReviews(recipeId))
      };
    }

    if (!(await Recipe.exists({ _id: recipeId }))) {
      throw createError(
        'Rețeta nu a fost găsită.',
        404
      );
    }
  }

  throw createError(
    'Evaluarea nu a putut fi actualizată. Încearcă din nou.',
    409
  );
}

// Elimină evaluarea utilizatorului autentificat.
async function removeReview(recipeId, userId) {

  validateRecipeId(recipeId);

  const result = await Recipe.updateOne(
    {
      _id: recipeId
    },
    {
      $pull: {
        ratings: {
          user: userId
        }
      }
    }
  );

  if (result.matchedCount === 0) {
    throw createError(
      'Rețeta nu a fost găsită.',
      404
    );
  }

  return getReviews(recipeId);
}

module.exports = {
  getReviews,
  saveReview,
  removeReview
};