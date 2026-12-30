import api from './api'

function buildRecipeRequest(data, imageSelection = {}) {

  const { file, removeImage = false } = imageSelection;

  const payload = {
    ...data,
    removeImage
  };

  // Dacă nu avem un fișier, continuăm să utilizăm JSON.
  if (!file) {
    return payload;
  }

  // Dacă avem o imagine, utilizăm multipart/form-data.
  const formData = new FormData();

  formData.append('recipe', JSON.stringify(payload));
  formData.append('image', file);

  return formData;
}

// Obtine lista retetelor
export const getRecipes = async (filters = {}, signal) => {

  const response = await api.get('/recipes', {
    params: filters,
    signal
  })

  return response.data
}

// Obtine o reteta dupa ID
export const getRecipeById = async (id, signal) => {

  const response = await api.get(`/recipes/${id}`, {
    signal
  })

  return response.data
}

// Obtine etichetele disponibile
export const getTags = async (signal) => {

  const response = await api.get('/recipes/tags', {
    signal
  })

  return response.data
}
// Returnează rețetele utilizatorului autentificat.
export async function getMyRecipes(signal) {
  const response = await api.get('/recipes/mine', {
    signal
  });

  return response.data;
}

// Creează o rețetă nouă.
export async function createRecipe(data, imageSelection) {

  const body = buildRecipeRequest(data, imageSelection);

  const response = await api.post('/recipes', body, {
    timeout: 90000
  });

  return response.data;
}

// Actualizează o rețetă.
export async function updateRecipe(id, data, imageSelection) {

  const body = buildRecipeRequest(data, imageSelection);

  const response = await api.put(`/recipes/${id}`, body, {
    timeout: 90000
  });

  return response.data;
}

// Șterge o rețetă.
export async function deleteRecipe(id) {
  const response = await api.delete(`/recipes/${id}`);

  return response.data;
}