function readRecipePayload(req) {

  if (!req.is('multipart/form-data')) {
    return req.body;
  }

  try {
    if (typeof req.body?.recipe !== 'string') {
      throw new Error('Missing recipe data');
    }

    const data = JSON.parse(req.body.recipe);

    if (
      !data ||
      typeof data !== 'object' ||
      Array.isArray(data)
    ) {
      throw new Error('Invalid recipe data');
    }

    return data;

  } catch {
    const error = new Error(
      'Datele rețetei nu sunt valide.'
    );

    error.status = 400;
    error.statusCode = 400;

    throw error;
  }
}

module.exports = readRecipePayload;