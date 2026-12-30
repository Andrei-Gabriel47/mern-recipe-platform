const express = require('express');
const mongoose = require('mongoose');

const requireAuth = require('../middleware/authMiddleware');
const uploadRecipeImage = require('../middleware/uploadMiddleware');
const readRecipePayload = require('../utils/recipePayload');

const {
  getMyRecipes,
  createRecipe,
  updateRecipe,
  deleteRecipe
} = require('../services/recipeWriteService');

const {
  getReviews,
  saveReview,
  removeReview
} = require('../services/reviewService');

const {
  readCatalogOptions,
  applyCatalogOptions
} = require('../utils/catalogOptions');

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
 * Returneaza lista retetelor cu filtrare,
 * cautare, sortare si paginare.
 */
router.get('/', async (req, res, next) => {

  try {

    // Citim optiunile noi pentru filtrare si paginare.
    const catalogOptions = readCatalogOptions(req.query);

    // Separam parametrii noi de filtrele existente.
    const originalQuery = { ...req.query };

    delete originalQuery.diet;
    delete originalQuery.page;
    delete originalQuery.limit;

    // Validam filtrele existente.
    const options = validateRecipeQuery(originalQuery);

    // Obtinem retetele filtrate si sortate.
    const recipes = await getRecipes(options);

    // Aplicam filtrarea alimentara si paginarea.
    const catalog = applyCatalogOptions(
      recipes,
      catalogOptions
    );

    res.status(200).json({
      success: true,
      ...catalog,
      filters: {
        search: options.search || null,
        tag: options.tag || null,
        maxPrepTime: options.maxPrepTime,
        sort: options.sort,
        diet: catalogOptions.diet || null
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
 * GET /api/recipes/mine
 * Returneaza retetele utilizatorului autentificat.
 */
router.get('/mine', requireAuth, async (req, res, next) => {

  try {

    const recipes = await getMyRecipes(req.user._id);

    res.status(200).json({
      success: true,
      recipes,
      total: recipes.length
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

/**
 * POST /api/recipes
 * Creeaza o reteta noua, cu imagine optionala.
 */
router.post(
  '/',
  requireAuth,
  uploadRecipeImage,

  async (req, res, next) => {

    try {

      const data = readRecipePayload(req);

      const recipe = await createRecipe(
        data,
        req.user._id,
        req.file
      );

      res.status(201).json({
        success: true,
        message: 'Rețeta a fost creată cu succes.',
        recipe
      });

    } catch (error) {
      next(error);
    }
  }
);

/**
 * PUT /api/recipes/:id
 * Actualizeaza o reteta existenta.
 */
router.put(
  '/:id',
  requireAuth,
  uploadRecipeImage,

  async (req, res, next) => {

    try {

      const data = readRecipePayload(req);

      const recipe = await updateRecipe(
        req.params.id,
        data,
        req.user._id,
        req.file
      );

      res.status(200).json({
        success: true,
        message: 'Rețeta a fost actualizată cu succes.',
        recipe
      });

    } catch (error) {
      next(error);
    }
  }
);

/**
 * DELETE /api/recipes/:id
 * Sterge o reteta existenta.
 */
router.delete(
  '/:id',
  requireAuth,

  async (req, res, next) => {

    try {

      await deleteRecipe(
        req.params.id,
        req.user._id
      );

      res.status(200).json({
        success: true,
        message: 'Rețeta a fost ștearsă cu succes.'
      });

    } catch (error) {
      next(error);
    }
  }
);

/**
 * GET /api/recipes/:id/reviews
 * Returneaza evaluarile si recenziile unei retete.
 */
router.get('/:id/reviews', async (req, res, next) => {

  try {

    const result = await getReviews(req.params.id);

    res.status(200).json({
      success: true,
      ...result
    });

  } catch (error) {
    next(error);
  }
});

/**
 * PUT /api/recipes/:id/reviews
 * Creeaza sau actualizeaza evaluarea utilizatorului.
 */
router.put(
  '/:id/reviews',
  requireAuth,

  async (req, res, next) => {

    try {

      const result = await saveReview(
        req.params.id,
        req.user._id,
        req.body
      );

      res.status(result.created ? 201 : 200).json({
        success: true,
        message: 'Evaluarea a fost salvată.',
        ...result
      });

    } catch (error) {
      next(error);
    }
  }
);

/**
 * DELETE /api/recipes/:id/reviews
 * Sterge evaluarea utilizatorului autentificat.
 */
router.delete(
  '/:id/reviews',
  requireAuth,

  async (req, res, next) => {

    try {

      const result = await removeReview(
        req.params.id,
        req.user._id
      );

      res.status(200).json({
        success: true,
        message: 'Evaluarea a fost eliminată.',
        ...result
      });

    } catch (error) {
      next(error);
    }
  }
);

module.exports = router;