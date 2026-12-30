const DIET_TAGS = {
  vegetarian: [
    'vegetarian',
    'vegetariana'
  ],
  vegan: [
    'vegan',
    'vegana'
  ],
  'fara-gluten': [
    'fara-gluten',
    'gluten-free'
  ],
  'fara-lactoza': [
    'fara-lactoza',
    'lactose-free'
  ]
};

function badRequest(message) {

  const error = new Error(message);

  error.status = 400;
  error.statusCode = 400;

  throw error;
}

function normalizeTag(tag) {

  return String(tag)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[\s_-]+/g, '-');
}

function readInteger(value, name, maximum) {

  if (
    typeof value !== 'string' ||
    !/^[1-9]\d*$/.test(value) ||
    Number(value) > maximum
  ) {
    badRequest(`${name} este invalid.`);
  }

  return Number(value);
}

function readCatalogOptions(query) {

  const { diet, page, limit } = query;

  if (
    diet !== undefined &&
    (
      typeof diet !== 'string' ||
      (diet !== '' &&
        !Object.hasOwn(DIET_TAGS, diet))
    )
  ) {
    badRequest('Preferința alimentară este invalidă.');
  }

  return {
    diet: diet || '',

    paginated:
      page !== undefined ||
      limit !== undefined,

    page: page === undefined
      ? 1
      : readInteger(page, 'Pagina', 100000),

    limit: limit === undefined
      ? 6
      : readInteger(limit, 'Limita', 50)
  };
}

function applyCatalogOptions(recipes, options) {

  let filteredRecipes = recipes;

  if (options.diet) {

    const allowedTags = DIET_TAGS[options.diet];

    filteredRecipes = recipes.filter((recipe) =>

      (recipe.tags || []).some((tag) =>
        allowedTags.includes(normalizeTag(tag))
      )

    );
  }

  const total = filteredRecipes.length;

  if (!options.paginated) {
    return {
      recipes: filteredRecipes,
      total,
      pagination: null
    };
  }

  const totalPages = Math.max(
    1,
    Math.ceil(total / options.limit)
  );

  const start = (options.page - 1) * options.limit;

  return {
    recipes: filteredRecipes.slice(
      start,
      start + options.limit
    ),

    total,

    pagination: {
      page: options.page,
      limit: options.limit,
      totalPages,
      hasPrevious: options.page > 1,
      hasNext: options.page < totalPages
    }
  };
}

module.exports = {
  readCatalogOptions,
  applyCatalogOptions
};