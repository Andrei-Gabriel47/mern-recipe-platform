import { useContext } from 'react';

import FavoritesContext from '../context/FavoritesContext';

export default function useFavorites() {

  const context = useContext(FavoritesContext);

  if (!context) {
    throw new Error(
      'useFavorites trebuie utilizat în interiorul FavoritesProvider.'
    );
  }

  return context;
}