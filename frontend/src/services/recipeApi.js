import api from './api'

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