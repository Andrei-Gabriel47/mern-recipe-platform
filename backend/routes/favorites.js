const express = require('express');

const requireAuth = require('../middleware/authMiddleware');

const {
  getFavorites,
  addFavorite,
  removeFavorite
} = require('../services/favoriteService');

const router = express.Router();

// Toate rutele necesită autentificare.
router.use(requireAuth);

// GET /api/favorites
router.get('/', async (req, res, next) => {

  try {

    const recipes = await getFavorites(req.user._id);

    res.status(200).json({
      success: true,
      recipes,
      total: recipes.length
    });

  } catch (error) {
    next(error);
  }
});

// PUT /api/favorites/:recipeId
router.put('/:recipeId', async (req, res, next) => {

  try {

    const result = await addFavorite(
      req.user._id,
      req.params.recipeId
    );

    res.status(result.created ? 201 : 200).json({
      success: true,
      message: result.created
        ? 'Rețeta a fost adăugată la favorite.'
        : 'Rețeta se află deja în favorite.',
      ...result
    });

  } catch (error) {
    next(error);
  }
});

// DELETE /api/favorites/:recipeId
router.delete('/:recipeId', async (req, res, next) => {

  try {

    const result = await removeFavorite(
      req.user._id,
      req.params.recipeId
    );

    res.status(200).json({
      success: true,
      message: 'Rețeta a fost eliminată din favorite.',
      ...result
    });

  } catch (error) {
    next(error);
  }
});

module.exports = router;