import { useEffect, useState } from 'react';
import useFavorites from '../hooks/useFavorites';

import {
  Link,
  useLocation
} from 'react-router-dom';

import {
  Plus,
  ChefHat,
  BookOpen,
  Clock,
  Users,
  Eye,
  Pencil,
  Trash2,
  Tags,
  CheckCircle,
  AlertCircle,
  LoaderCircle
} from 'lucide-react';

import {
  getMyRecipes,
  deleteRecipe
} from '../services/recipeApi';

function MyRecipesPage() {
  const location = useLocation();
  const { forgetRecipe } = useFavorites();

  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [actionError, setActionError] = useState('');
  const [retryCount, setRetryCount] = useState(0);

  const [message, setMessage] = useState(
    location.state?.message || ''
  );

  const [confirmId, setConfirmId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    getMyRecipes(controller.signal)
      .then((data) => {
        if (controller.signal.aborted) {
          return;
        }

        setRecipes(data.recipes);
        setLoadError('');
        setLoading(false);
      })
      .catch((error) => {
        if (controller.signal.aborted) {
          return;
        }

        setLoadError(
          error.response?.data?.message ||
          'Rețetele nu au putut fi încărcate.'
        );

        setLoading(false);
      });

    return () => controller.abort();
  }, [retryCount]);

  function handleRetry() {
    setLoading(true);
    setLoadError('');
    setRetryCount((previous) => previous + 1);
  }

  async function handleDelete(id) {
    setDeletingId(id);
    setActionError('');
    setMessage('');

    try {
      await deleteRecipe(id);
      forgetRecipe(id);

      setRecipes((previous) =>
        previous.filter((recipe) => recipe._id !== id)
      );

      setMessage('Rețeta a fost ștearsă cu succes.');
      setConfirmId(null);
    } catch (error) {
      setActionError(
        error.response?.data?.message ||
        'Rețeta nu a putut fi ștearsă.'
      );
    } finally {
      setDeletingId(null);
    }
  }

  // Statistici calculate din rețetele personale.
  const uniqueTags = new Set(
    recipes.flatMap((recipe) => recipe.tags || [])
  ).size;

  return (
    <div className="page-container py-10 lg:py-14">

      <div className="mx-auto max-w-6xl">

        {/* Antet */}
        <div className="relative overflow-hidden
                        rounded-4xl bg-[#263d33]
                        p-7 text-white sm:p-10">

          <ChefHat
            aria-hidden="true"
            size={220}
            strokeWidth={0.7}
            className="pointer-events-none absolute
                       -right-8 -top-14 rotate-12
                       text-white/5"
          />

          <div className="relative flex flex-col gap-5
                          sm:flex-row sm:items-center
                          sm:justify-between">

            <div>
              <h1 className="font-display text-4xl
                             font-semibold sm:text-5xl">
                Rețetele mele
              </h1>

              <p className="mt-3 max-w-md text-sm
                            leading-relaxed text-white/70">
                Creează și gestionează toate rețetele
                pe care le-ai împărtășit cu comunitatea.
              </p>
            </div>

            <Link
              to="/recipes/new"
              className="btn-primary inline-flex shrink-0
                         items-center justify-center gap-2"
            >
              <Plus size={20} />
              Rețetă nouă
            </Link>

          </div>

        </div>

        {/* Mesaj de succes */}
        {message && (
          <div
            role="status"
            className="mt-6 flex items-center gap-3
                       rounded-xl border border-green-200
                       bg-green-50 p-4 text-sm text-green-700"
          >

            <CheckCircle size={20} className="shrink-0" />
            {message}

          </div>
        )}

        {/* Eroare la ștergere */}
        {actionError && (
          <div
            role="alert"
            className="mt-6 flex items-center gap-3
                       rounded-xl border border-red-200
                       bg-red-50 p-4 text-sm text-red-700"
          >
            <AlertCircle size={20} className="shrink-0" />
            {actionError}
          </div>
        )}

        {loading ? (

          <div className="content-panel mt-8 flex flex-col
                          items-center justify-center gap-4 py-20">

            <LoaderCircle
              size={36}
              className="animate-spin text-brand"
            />

            <p className="text-muted">
              Se încarcă rețetele tale...
            </p>

          </div>

        ) : loadError ? (

          <div
            role="alert"
            className="content-panel mt-8 flex flex-col
                       items-center gap-4 p-10 text-center"
          >

            <AlertCircle size={36} className="text-red-500" />

            <p className="text-muted">{loadError}</p>

            <button
              onClick={handleRetry}
              className="btn-secondary"
            >
              Încearcă din nou
            </button>

          </div>

        ) : (

          <>

            {/* Statistici */}
            <div className="mt-8 grid gap-4 sm:grid-cols-2">

              <div className="content-panel flex items-center
                              gap-4 p-6">

                <div className="grid h-14 w-14 shrink-0
                                place-items-center rounded-2xl
                                bg-brand-light text-brand">
                  <BookOpen size={26} />
                </div>

                <div>
                  <p className="text-sm text-muted">
                    Rețete publicate
                  </p>

                  <p className="font-display text-3xl
                                font-bold text-ink">
                    {recipes.length}
                  </p>
                </div>

              </div>

              <div className="content-panel flex items-center
                              gap-4 p-6">

                <div className="grid h-14 w-14 shrink-0
                                place-items-center rounded-2xl
                                bg-[#e8f0e5] text-[#42684a]">
                  <Tags size={26} />
                </div>

                <div>
                  <p className="text-sm text-muted">
                    Etichete utilizate
                  </p>

                  <p className="font-display text-3xl
                                font-bold text-ink">
                    {uniqueTags}
                  </p>
                </div>

              </div>

            </div>

            <h2 className="mb-5 mt-10 font-display
                           text-2xl font-semibold text-ink">
              Colecția ta
            </h2>

            {/* Listă goală */}
            {recipes.length === 0 ? (

              <div className="content-panel flex flex-col
                              items-center gap-4 p-10 text-center
                              sm:p-16">

                <div className="grid h-20 w-20
                                place-items-center rounded-full
                                bg-brand-light text-brand">
                  <ChefHat size={38} />
                </div>

                <h3 className="font-display text-3xl
                               font-semibold text-ink">
                  Prima ta rețetă te așteaptă
                </h3>

                <p className="max-w-md text-muted">
                  Nu ai publicat încă nicio rețetă.
                  Adaugă prima ta creație culinară.
                </p>

                <Link
                  to="/recipes/new"
                  className="btn-primary inline-flex
                             items-center gap-2"
                >
                  <Plus size={19} />
                  Creează prima rețetă
                </Link>

              </div>

            ) : (

              <div className="space-y-4">

                {recipes.map((recipe) => (

                  <article
                    key={recipe._id}
                    className="content-panel overflow-hidden p-5"
                  >

                    <div className="flex flex-col gap-5
                                    md:flex-row md:items-center
                                    md:justify-between">

                      <div className="flex min-w-0 items-center gap-4">

                        <div className="relative grid h-20 w-20 shrink-0
                place-items-center overflow-hidden
                rounded-2xl bg-brand-light
                text-brand">

                <ChefHat size={32} />

                {recipe.imageUrl && (

                  <img
                    key={recipe.imageUrl}
                    src={recipe.imageUrl}
                    alt={recipe.title}
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover"
                    onError={(event) => {
                      event.currentTarget.style.display = 'none';
                    }}
                  />

                )}

              </div>

                        <div className="min-w-0">

                          <Link
                            to={`/recipes/${recipe._id}`}
                            className="wrap-break-word font-display
                                       text-xl font-semibold text-ink
                                       hover:text-brand"
                          >
                            {recipe.title}
                          </Link>

                          <div className="mt-2 flex flex-wrap
                                          items-center gap-4
                                          text-sm text-muted">

                            <span className="flex items-center gap-1">
                              <Clock size={16} />
                              {recipe.prepTime} min
                            </span>

                            <span className="flex items-center gap-1">
                              <Users size={16} />
                              {recipe.servings} porții
                            </span>

                          </div>

                          <div className="mt-3 flex flex-wrap gap-2">

                            {recipe.tags?.slice(0, 3).map((tag) => (
                              <span key={tag} className="recipe-tag">
                                {tag}
                              </span>
                            ))}

                          </div>

                        </div>

                      </div>

                      {/* Acțiuni */}
                      <div className="flex flex-wrap gap-2">

                        <Link
                          to={`/recipes/${recipe._id}`}
                          className="flex items-center gap-2
                                     rounded-xl border border-line
                                     px-4 py-3 text-sm font-semibold
                                     text-muted hover:bg-cream"
                        >
                          <Eye size={17} />
                          Vezi
                        </Link>

                        <Link
                          to={`/recipes/${recipe._id}/edit`}
                          className="flex items-center gap-2
                                     rounded-xl bg-brand-light
                                     px-4 py-3 text-sm font-semibold
                                     text-brand hover:opacity-80"
                        >
                          <Pencil size={17} />
                          Editează
                        </Link>

                        <button
                          type="button"
                          disabled={Boolean(deletingId)}
                          onClick={() => {
                            setConfirmId(recipe._id);
                            setActionError('');
                            setMessage('');
                          }}
                          className="flex items-center gap-2
                                     rounded-xl border border-red-100
                                     px-4 py-3 text-sm font-semibold
                                     text-red-600 hover:bg-red-50
                                     disabled:opacity-50"
                        >
                          <Trash2 size={17} />
                          Șterge
                        </button>

                      </div>

                    </div>

                    {/* Confirmarea ștergerii */}
                    {confirmId === recipe._id && (

                      <div className="mt-5 flex flex-col gap-4
                                      rounded-xl border border-red-200
                                      bg-red-50 p-4 sm:flex-row
                                      sm:items-center sm:justify-between">

                        <div>
                          <p className="font-semibold text-red-700">
                            Ștergi această rețetă?
                          </p>

                          <p className="mt-1 text-sm text-red-600">
                            Această acțiune este permanentă.
                          </p>
                        </div>

                        <div className="flex gap-2">

                          <button
                            type="button"
                            disabled={Boolean(deletingId)}
                            onClick={() => setConfirmId(null)}
                            className="rounded-xl border
                                       border-red-200 bg-white
                                       px-4 py-2 text-sm
                                       font-semibold text-muted
                                       disabled:opacity-50"
                          >
                            Anulează
                          </button>

                          <button
                            type="button"
                            disabled={Boolean(deletingId)}
                            onClick={() => handleDelete(recipe._id)}
                            className="flex items-center gap-2
                                       rounded-xl bg-red-600
                                       px-4 py-2 text-sm
                                       font-semibold text-white
                                       hover:bg-red-700
                                       disabled:opacity-60"
                          >

                            {deletingId === recipe._id && (
                              <LoaderCircle
                                size={17}
                                className="animate-spin"
                              />
                            )}

                            {deletingId === recipe._id
                              ? 'Se șterge...'
                              : 'Confirmă ștergerea'}

                          </button>

                        </div>

                      </div>

                    )}

                  </article>

                ))}

              </div>

            )}

          </>

        )}

      </div>
    </div>
  );
}

export default MyRecipesPage;