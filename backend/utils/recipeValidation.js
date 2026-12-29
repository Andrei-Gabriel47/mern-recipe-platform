function badRequest(message) {
  const error = new Error(message);

  error.statusCode = 400;
  error.status = 400;

  throw error;
}

function readText(value, label, min, max) {
  if (typeof value !== 'string') {
    badRequest(`${label} trebuie să fie un text.`);
  }

  const text = value.trim();

  if (text.length < min || text.length > max) {
    badRequest(
      `${label} trebuie să conțină între ${min} și ${max} caractere.`
    );
  }

  return text;
}

function readNumber(value, label, min, max, integer = false) {
  if (
    typeof value !== 'number' ||
    !Number.isFinite(value) ||
    value < min ||
    value > max ||
    (integer && !Number.isInteger(value))
  ) {
    badRequest(`${label} trebuie să fie între ${min} și ${max}.`);
  }

  return value;
}

function validateRecipe(data) {
  if (
    !data ||
    typeof data !== 'object' ||
    Array.isArray(data)
  ) {
    badRequest('Datele rețetei sunt invalide.');
  }

  // Informații generale.
  const title = readText(data.title, 'Titlul', 2, 120);

  const description = readText(
    data.description ?? '',
    'Descrierea',
    0,
    2000
  );

  const servings = readNumber(
    data.servings,
    'Numărul de porții',
    1,
    100,
    true
  );

  const prepTime = readNumber(
    data.prepTime,
    'Timpul de preparare',
    1,
    1440,
    true
  );

  // Validarea ingredientelor.
  if (
    !Array.isArray(data.ingredients) ||
    data.ingredients.length === 0 ||
    data.ingredients.length > 100
  ) {
    badRequest(
      'Rețeta trebuie să conțină între 1 și 100 de ingrediente.'
    );
  }

  const ingredients = data.ingredients.map((ingredient, index) => {
    if (
      !ingredient ||
      typeof ingredient !== 'object' ||
      Array.isArray(ingredient)
    ) {
      badRequest(`Ingredientul ${index + 1} este invalid.`);
    }

    return {
      name: readText(
        ingredient.name,
        `Numele ingredientului ${index + 1}`,
        1,
        100
      ),

      quantity: readNumber(
        ingredient.quantity,
        `Cantitatea ingredientului ${index + 1}`,
        0.001,
        1000000
      ),

      unit: readText(
        ingredient.unit,
        `Unitatea ingredientului ${index + 1}`,
        1,
        30
      )
    };
  });

  // Validarea pașilor de preparare.
  if (
    !Array.isArray(data.steps) ||
    data.steps.length === 0 ||
    data.steps.length > 100
  ) {
    badRequest(
      'Rețeta trebuie să conțină între 1 și 100 de pași.'
    );
  }

  const steps = data.steps.map((step, index) =>
    readText(step, `Pasul ${index + 1}`, 1, 2000)
  );

  // Validarea etichetelor.
  const rawTags = data.tags ?? [];

  if (!Array.isArray(rawTags) || rawTags.length > 15) {
    badRequest('Poți adăuga maximum 15 etichete.');
  }

  const tags = [
    ...new Set(
      rawTags.map((tag) =>
        readText(tag, 'Eticheta', 1, 40).toLowerCase()
      )
    )
  ];

  // Sunt returnate exclusiv câmpurile modificabile.
  return {
    title,
    description,
    servings,
    prepTime,
    ingredients,
    steps,
    tags
  };
}

module.exports = validateRecipe;