import api from './api';

export async function getReviews(recipeId, signal) {

  const response = await api.get(
    `/recipes/${recipeId}/reviews`,
    { signal }
  );

  return response.data;
}

export async function saveReview(recipeId, data) {

  const response = await api.put(
    `/recipes/${recipeId}/reviews`,
    data
  );

  return response.data;
}

export async function removeReview(recipeId) {

  const response = await api.delete(
    `/recipes/${recipeId}/reviews`
  );

  return response.data;
}