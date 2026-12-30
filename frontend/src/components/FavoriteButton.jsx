import { useState } from 'react';

import {
  useNavigate,
  useLocation
} from 'react-router-dom';

import {
  Heart,
  LoaderCircle,
  AlertCircle
} from 'lucide-react';

import useAuth from '../hooks/useAuth';
import useFavorites from '../hooks/useFavorites';

function FavoriteButton({
  recipe,
  showLabel = false
}) {

  const navigate = useNavigate();
  const location = useLocation();

  const {
    isAuthenticated,
    loading: authLoading
  } = useAuth();

  const {
    loading,
    loadError,
    isFavorite,
    isPending,
    getFavoriteCount,
    retryFavorites,
    toggleFavorite
  } = useFavorites();

  const [error, setError] = useState('');

  const recipeId = recipe._id;

  const saved = isFavorite(recipeId);

  const pending = isPending(recipeId);

  const favoritesCount = getFavoriteCount(
    recipeId,
    recipe.favoritesCount || 0
  );

  const actionLabel = saved
    ? 'Elimină din favorite'
    : 'Adaugă la favorite';

  async function handleClick() {

    setError('');

    if (!isAuthenticated) {

      navigate('/login', {
        state: {
          from: location.pathname + location.search
        }
      });

      return;
    }

    if (loadError) {

      retryFavorites();

      return;
    }

    try {

      await toggleFavorite(recipeId);

    } catch (err) {

      setError(
        err.response?.data?.message ||
        err.message ||
        'Favoritele nu au putut fi actualizate.'
      );

    }
  }

  const buttonClass = showLabel
    ? `inline-flex items-center justify-center gap-2
       rounded-xl border px-4 py-3 text-sm
       font-semibold transition ${
         saved
           ? 'border-brand bg-brand-light text-brand'
           : 'border-line bg-surface text-ink hover:text-brand'
       }`
    : `inline-flex items-center justify-center gap-2
       rounded-full border border-line bg-white
       px-3 py-2 text-sm font-semibold shadow-sm
       transition hover:scale-105 ${
         saved
           ? 'text-brand'
           : 'text-[#786f65] hover:text-brand'
       }`;

  return (
    <div className="inline-flex max-w-full flex-col items-start">

      <button
        type="button"
        onClick={handleClick}
        disabled={authLoading || loading || pending}
        aria-label={
          loadError
            ? 'Reîncearcă încărcarea favoritelor'
            : actionLabel
        }
        aria-pressed={
          isAuthenticated ? saved : undefined
        }
        title={
          loadError
            ? 'Reîncearcă încărcarea favoritelor'
            : actionLabel
        }
        className={`${buttonClass}
                    disabled:cursor-not-allowed
                    disabled:opacity-60`}
      >

        {pending || loading ? (

          <LoaderCircle
            size={20}
            className="animate-spin"
          />

        ) : (

          <Heart
            size={20}
            fill={saved ? 'currentColor' : 'none'}
            strokeWidth={1.8}
          />

        )}

        {showLabel && (
          <span>
            {saved
              ? 'Salvată la favorite'
              : 'Salvează rețeta'}
          </span>
        )}

        <span className="text-xs tabular-nums">
          {favoritesCount}
        </span>

      </button>

      {error && (

        <div
          role="alert"
          className="mt-2 flex max-w-55 items-start
                     gap-2 rounded-lg border border-red-200
                     bg-red-50 p-2 text-xs text-red-700"
        >
          <AlertCircle size={15} className="shrink-0" />
          <span>{error}</span>
        </div>

      )}

    </div>
  );
}

export default FavoriteButton;