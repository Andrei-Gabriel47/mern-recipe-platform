// Optiunile de sortare acceptate
const ALLOWED_SORTS = [
  'newest',
  'popular',
  'prepTime',
  'rating'
];

// Creeaza o eroare pentru date invalide
const badRequest = (message) => {
  const error = new Error(message);
  error.status = 400;
  return error;
};

// Verifica parametrii de tip text
const readText = (value, name, maxLength) => {
  if (value === undefined) {
    return '';
  }

  if (typeof value !== 'string') {
    throw badRequest(`Parametrul ${name} este invalid.`);
  }

  const text = value.trim();

  if (text.length > maxLength) {
    throw badRequest(
      `Parametrul ${name} poate avea maximum ${maxLength} caractere.`
    );
  }

  return text;
};

// Protejeaza caracterele speciale din expresiile regulate
const escapeRegex = (text) => {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
};

// Permite cautarea cu sau fara diacritice romanesti
const createSearchPattern = (text) => {

  const characters = {
    a: '[aăâ]',
    i: '[iî]',
    s: '[sșş]',
    t: '[tțţ]'
  };

  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .split('')
    .map(char => characters[char] || escapeRegex(char))
    .join('');
};

// Validarea parametrilor primiti prin query
const validateRecipeQuery = (query) => {

  const search = readText(query.search, 'search', 100);
  const tag = readText(query.tag, 'tag', 50);

  const sort = query.sort === undefined
    ? 'newest'
    : readText(query.sort, 'sort', 20);

  if (!ALLOWED_SORTS.includes(sort)) {
    throw badRequest('Optiunea de sortare este invalida.');
  }

  let maxPrepTime = null;

  if (query.maxPrepTime !== undefined) {

    if (
      typeof query.maxPrepTime !== 'string' ||
      !/^\d+$/.test(query.maxPrepTime)
    ) {
      throw badRequest('Timpul de preparare este invalid.');
    }

    maxPrepTime = Number(query.maxPrepTime);

    if (
      !Number.isInteger(maxPrepTime) ||
      maxPrepTime < 1 ||
      maxPrepTime > 1440
    ) {
      throw badRequest(
        'Timpul de preparare trebuie sa fie intre 1 si 1440 minute.'
      );
    }
  }

  return {
    search,
    tag,
    sort,
    maxPrepTime
  };
};

// Construieste filtrul utilizat de MongoDB
const buildRecipeFilter = (options) => {

  const filter = {};

  if (options.search) {

    const regex = new RegExp(
      createSearchPattern(options.search),
      'i'
    );

    filter.$or = [
      { title: regex },
      { 'ingredients.name': regex },
      { tags: regex }
    ];
  }

  if (options.tag) {

    filter.tags = new RegExp(
      `^${createSearchPattern(options.tag)}$`,
      'i'
    );
  }

  if (options.maxPrepTime !== null) {

    filter.prepTime = {
      $lte: options.maxPrepTime
    };
  }

  return filter;
};

module.exports = {
  validateRecipeQuery,
  buildRecipeFilter
};