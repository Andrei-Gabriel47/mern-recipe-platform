import api from './api';

// Returnează favoritele utilizatorului curent.
export async function getFavorites(signal) {

  const response = await api.get('/favorites', {
    signal
  });

  return response.data;
}

// Adaugă o rețetă la favorite.
export async function addFavorite(recipeId) {

  const response = await api.put(
    `/favorites/${recipeId}`
  );

  return response.data;
}

// Elimină o rețetă din favorite.
export async function removeFavorite(recipeId) {

  const response = await api.delete(
    `/favorites/${recipeId}`
  );

  return response.data;
}