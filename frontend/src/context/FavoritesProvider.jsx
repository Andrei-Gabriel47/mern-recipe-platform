import {
  useEffect,
  useRef,
  useState
} from 'react';

import FavoritesContext from './FavoritesContext';

import useAuth from '../hooks/useAuth';

import {
  getFavorites,
  addFavorite,
  removeFavorite
} from '../services/favoriteApi';

// Gestionează favoritele pentru o singură sesiune.
function FavoritesSession({ userId, children }) {

  const [favoriteIds, setFavoriteIds] = useState(
    () => new Set()
  );

  const favoriteIdsRef = useRef(new Set());

  const [counts, setCounts] = useState({});

  const [loading, setLoading] = useState(
    Boolean(userId)
  );

  const [loadError, setLoadError] = useState('');

  const [attempt, setAttempt] = useState(0);

  const [revision, setRevision] = useState(0);

  const [pendingIds, setPendingIds] = useState(
    () => new Set()
  );

  const pendingRef = useRef(new Set());

  // Încarcă favoritele la autentificarea utilizatorului.
  useEffect(() => {

    if (!userId) {
      return;
    }

    const controller = new AbortController();

    getFavorites(controller.signal)

      .then((data) => {

        if (controller.signal.aborted) {
          return;
        }

        const ids = new Set(
          data.recipes.map(
            (recipe) => String(recipe._id)
          )
        );

        favoriteIdsRef.current = ids;

        setFavoriteIds(ids);

        setCounts(
          Object.fromEntries(
            data.recipes.map((recipe) => [
              String(recipe._id),
              recipe.favoritesCount || 0
            ])
          )
        );

        setLoadError('');
        setLoading(false);

      })

      .catch((error) => {

        if (controller.signal.aborted) {
          return;
        }

        setLoadError(
          error.response?.data?.message ||
          'Favoritele nu au putut fi încărcate.'
        );

        setLoading(false);

      });

    return () => controller.abort();

  }, [userId, attempt]);

  // Verifică dacă o rețetă este salvată.
  function isFavorite(recipeId) {

    return favoriteIds.has(String(recipeId));
  }

  // Verifică dacă se procesează o operație pentru rețetă.
  function isPending(recipeId) {

    return pendingIds.has(String(recipeId));
  }

  // Returnează numărul actualizat de salvări.
  function getFavoriteCount(recipeId, fallback = 0) {

    return counts[String(recipeId)] ?? fallback;
  }

  // Reîncearcă încărcarea favoritelor.
  function retryFavorites() {

    if (!userId || pendingRef.current.size > 0) {
      return;
    }

    setLoading(true);
    setLoadError('');

    setAttempt((previous) => previous + 1);
  }

  // Adaugă sau elimină o rețetă din favorite.
  async function toggleFavorite(recipeId) {

    const id = String(recipeId);

    if (!userId) {
      throw new Error('Trebuie să fii autentificat.');
    }

    if (loading || loadError) {
      throw new Error(
        'Lista favoritelor nu este disponibilă momentan.'
      );
    }

    if (pendingRef.current.has(id)) {
      return;
    }

    pendingRef.current.add(id);

    setPendingIds(new Set(pendingRef.current));

    try {

      const alreadyFavorite =
        favoriteIdsRef.current.has(id);

      const data = alreadyFavorite
        ? await removeFavorite(id)
        : await addFavorite(id);

      const updatedIds = new Set(
        favoriteIdsRef.current
      );

      if (data.isFavorite) {
        updatedIds.add(id);

      } else {
        updatedIds.delete(id);
      }

      favoriteIdsRef.current = updatedIds;

      setFavoriteIds(updatedIds);

      setCounts((previous) => ({
        ...previous,
        [id]: data.favoritesCount
      }));

      // Anunță pagina FavoritesPage că lista s-a modificat.
      setRevision((previous) => previous + 1);

      return data;

    } finally {

      pendingRef.current.delete(id);

      setPendingIds(
        new Set(pendingRef.current)
      );

    }
  }

  // Sincronizează contextul dacă autorul șterge
  // o rețetă care se afla și în favorite.
  function forgetRecipe(recipeId) {

    const id = String(recipeId);

    const updatedIds = new Set(
      favoriteIdsRef.current
    );

    updatedIds.delete(id);

    favoriteIdsRef.current = updatedIds;

    setFavoriteIds(updatedIds);

    setCounts((previous) => {

      const updatedCounts = { ...previous };

      delete updatedCounts[id];

      return updatedCounts;
    });

    setRevision((previous) => previous + 1);
  }

  const value = {
    totalFavorites: favoriteIds.size,
    loading,
    loadError,
    revision,
    isFavorite,
    isPending,
    getFavoriteCount,
    toggleFavorite,
    retryFavorites,
    forgetRecipe
  };

  return (
    <FavoritesContext.Provider value={value}>
      {children}
    </FavoritesContext.Provider>
  );
}

// Creează o sesiune separată de favorite pentru fiecare cont.
function FavoritesProvider({ children }) {

  const { user, isAuthenticated } = useAuth();

  const userId = isAuthenticated
    ? String(user._id)
    : null;

  return (
    <FavoritesSession
      key={userId || 'guest'}
      userId={userId}
    >
      {children}
    </FavoritesSession>
  );
}

export default FavoritesProvider;