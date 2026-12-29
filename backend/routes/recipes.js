const express = require('express');
const mongoose = require('mongoose');

const {
  getRecipes,
  getRecipeById,
  getAvailableTags
} = require('../services/recipeService');

const {
  validateRecipeQuery
} = require('../utils/recipeFilters');

const router = express.Router();

/**
 * GET /api/recipes
 * Returneaza lista retetelor.
 */
router.get('/', async (req, res, next) => {

  try {

    const options = validateRecipeQuery(req.query);

    const recipes = await getRecipes(options);

    res.status(200).json({
      success: true,
      recipes,
      total: recipes.length,
      filters: {
        search: options.search || null,
        tag: options.tag || null,
        maxPrepTime: options.maxPrepTime,
        sort: options.sort
      }
    });

  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/recipes/tags
 * Returneaza etichetele disponibile.
 */
router.get('/tags', async (req, res, next) => {

  try {

    const tags = await getAvailableTags();

    res.status(200).json({
      success: true,
      tags,
      total: tags.length
    });

  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/recipes/:id
 * Returneaza detaliile unei retete.
 */
router.get('/:id', async (req, res, next) => {

  try {

    const { id } = req.params;

    if (!mongoose.isObjectIdOrHexString(id)) {

      return res.status(400).json({
        success: false,
        message: 'Identificatorul retetei este invalid.'
      });
    }

    const recipe = await getRecipeById(id);

    if (!recipe) {

      return res.status(404).json({
        success: false,
        message: 'Reteta nu a fost gasita.'
      });
    }

    res.status(200).json({
      success: true,
      recipe
    });

  } catch (error) {
    next(error);
  }
});

module.exports = router;