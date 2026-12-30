import { useEffect, useState } from 'react';

import { Link } from 'react-router-dom';

import {
  Heart,
  ArrowRight,
  AlertCircle,
  LoaderCircle,
  ShoppingBasket
} from 'lucide-react';

import RecipeCard from '../components/RecipeCard';

import useFavorites from '../hooks/useFavorites';

import { getFavorites } from '../services/favoriteApi';

function FavoritesPage() {

  const {
    totalFavorites,
    loading: contextLoading,
    loadError: contextError,
    revision,
    isFavorite,
    retryFavorites
  } = useFavorites();

  const [attempt, setAttempt] = useState(0);

  const [result, setResult] = useState(null);

  // Încarcă informațiile complete despre rețete.
  // Cererea este refăcută după modificarea favoritelor.
  useEffect(() => {

    const controller = new AbortController();

    getFavorites(controller.signal)

      .then((data) => {

        if (controller.signal.aborted) {
          return;
        }

        setResult({
          revision,
          attempt,
          recipes: data.recipes,
          error: ''
        });

      })

      .catch((error) => {

        if (controller.signal.aborted) {
          return;
        }

        setResult({
          revision,
          attempt,
          recipes: [],
          error:
            error.response?.data?.message ||
            'Rețetele favorite nu au putut fi încărcate.'
        });

      });

    return () => controller.abort();

  }, [revision, attempt]);

  const loading =
    contextLoading ||
    !result ||
    result.revision !== revision ||
    result.attempt !== attempt;

  const error = contextError || result?.error;

  const recipes = (result?.recipes || []).filter(
    (recipe) => isFavorite(recipe._id)
  );

  function handleRetry() {

    if (contextError) {
      retryFavorites();
    }

    setAttempt((previous) => previous + 1);
  }

  return (
    <div className="page-container py-10 lg:py-14">

      {/* Antet */}
      <div className="relative overflow-hidden
                      rounded-4xl bg-[#263d33]
                      p-8 text-white sm:p-12">
<div className="mt-6 flex justify-end">

  <Link
    to="/shopping-list"
    className="btn-secondary inline-flex
               items-center justify-center gap-2"
  >

    <ShoppingBasket size={19} />

    Generează lista de cumpărături

  </Link>

</div>
        <Heart
          aria-hidden="true"
          size={240}
          strokeWidth={0.7}
          className="pointer-events-none absolute
                     -right-10 -top-14 rotate-12
                     text-white/5"
        />

        <div className="relative">

          <div className="mb-5 grid h-14 w-14
                          place-items-center rounded-2xl
                          bg-white/10 text-[#e9ba8b]">

            <Heart size={28} />

          </div>

          <h1 className="font-display text-4xl
                         font-semibold sm:text-5xl">
            Rețetele favorite
          </h1>

          <p className="mt-3 max-w-lg text-sm
                        leading-relaxed text-white/75
                        sm:text-base">
            Colecția ta personală de inspirație culinară.
            Păstrează aproape toate preparatele pe care
            îți dorești să le încerci.
          </p>

          {!contextLoading && !contextError && (

            <div className="mt-6 inline-flex items-center
                            gap-2 rounded-full bg-white/10
                            px-4 py-2 text-sm font-semibold
                            text-[#e9ba8b]">

              <Heart size={16} />

              {totalFavorites === 1
                ? '1 rețetă salvată'
                : `${totalFavorites} rețete salvate`}

            </div>

          )}

        </div>

      </div>

      {/* Conținut */}
      <div className="mt-8">

        {loading ? (

          <div className="content-panel flex flex-col
                          items-center justify-center
                          gap-4 py-20">

            <LoaderCircle
              size={36}
              className="animate-spin text-brand"
            />

            <p className="text-muted">
              Se încarcă rețetele favorite...
            </p>

          </div>

        ) : error ? (

          <div
            role="alert"
            className="content-panel flex flex-col
                       items-center gap-4 p-10 text-center"
          >

            <AlertCircle
              size={40}
              className="text-red-500"
            />

            <h2 className="font-display text-2xl
                           font-semibold text-ink">
              Nu am putut încărca favoritele
            </h2>

            <p className="text-muted">
              {error}
            </p>

            <button
              type="button"
              onClick={handleRetry}
              className="btn-secondary"
            >
              Încearcă din nou
            </button>

          </div>

        ) : recipes.length === 0 ? (

          <div className="content-panel flex flex-col
                          items-center gap-4 p-10
                          text-center sm:p-16">

            <div className="grid h-24 w-24
                            place-items-center rounded-full
                            bg-brand-light text-brand">

              <Heart size={44} strokeWidth={1.5} />

            </div>

            <h2 className="font-display text-3xl
                           font-semibold text-ink">
              Încă nu ai rețete favorite
            </h2>

            <p className="max-w-md leading-relaxed text-muted">
              Explorează colecția RecipeHub și apasă
              pe inimioara rețetelor care îți plac
              pentru a le salva aici.
            </p>

            <Link
              to="/recipes"
              className="btn-primary mt-3 inline-flex
                         items-center justify-center gap-2"
            >
              Descoperă rețete
              <ArrowRight size={19} />
            </Link>

          </div>

        ) : (

          <>

            <div className="mb-6 flex flex-wrap
                            items-center justify-between gap-3">

              <h2 className="font-display text-2xl
                             font-semibold text-ink">
                Colecția ta
              </h2>

              <span className="text-sm text-muted">
                Cele mai recent salvate
              </span>

            </div>

            <div className="grid gap-6
                            sm:grid-cols-2
                            lg:grid-cols-3">

              {recipes.map((recipe) => (

                <RecipeCard
                  key={recipe._id}
                  recipe={recipe}
                />

              ))}

            </div>

          </>

        )}

      </div>
    </div>
  );
}

export default FavoritesPage;