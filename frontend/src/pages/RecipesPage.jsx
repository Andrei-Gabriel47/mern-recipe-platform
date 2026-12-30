import { useEffect, useState } from 'react';

import { useSearchParams } from 'react-router-dom';

import {
  ChevronLeft,
  ChevronRight,
  ChefHat,
  AlertCircle,
  LoaderCircle
} from 'lucide-react';

import RecipeCard from '../components/RecipeCard';
import CatalogFilters from '../components/CatalogFilters';

import {
  getRecipes,
  getTags
} from '../services/recipeApi';

const PAGE_SIZE = 6;

function RecipesPage() {

  const [params, setParams] = useSearchParams();

  const queryKey = params.toString();

  const [tags, setTags] = useState([]);
  const [tagsError, setTagsError] = useState('');

  const [result, setResult] = useState(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {

    const controller = new AbortController();

    getTags(controller.signal)

      .then((data) => {

        if (!controller.signal.aborted) {
          setTags(data.tags || []);
        }

      })

      .catch(() => {

        if (!controller.signal.aborted) {
          setTagsError('Etichetele nu au putut fi încărcate.');
        }

      });

    return () => controller.abort();

  }, []);

  useEffect(() => {

    const controller = new AbortController();

    const query = new URLSearchParams(queryKey);

    const filters = {
      search: query.get('search') || undefined,
      tag: query.get('tag') || undefined,
      diet: query.get('diet') || undefined,
      maxPrepTime: query.get('maxPrepTime') || undefined,
      sort: query.get('sort') || 'newest',
      page: query.get('page') || '1',
      limit: PAGE_SIZE
    };

    getRecipes(filters, controller.signal)

      .then((data) => {

        if (controller.signal.aborted) {
          return;
        }

        setResult({
          key: queryKey,
          attempt,
          data,
          error: ''
        });

      })

      .catch((error) => {

        if (controller.signal.aborted) {
          return;
        }

        setResult({
          key: queryKey,
          attempt,
          data: null,
          error:
            error.response?.data?.message ||
            'Rețetele nu au putut fi încărcate.'
        });

      });

    return () => controller.abort();

  }, [queryKey, attempt]);

  const loading =
    !result ||
    result.key !== queryKey ||
    result.attempt !== attempt;

  const data = result?.data;

  const recipes = data?.recipes || [];

  const pagination = data?.pagination;

  function changePage(page) {

    const next = new URLSearchParams(params);

    next.set('page', String(page));

    setParams(next);
  }

  return (
    <div className="page-container py-10 lg:py-14">

      {/* Antet */}
      <div className="relative overflow-hidden
                      rounded-4xl bg-[#263d33]
                      p-8 text-white sm:p-12">

        <ChefHat
          aria-hidden="true"
          size={220}
          strokeWidth={0.7}
          className="absolute -right-8 -top-10
                     rotate-12 text-white/5"
        />

        <div className="relative">

          <p className="text-xs font-semibold
                        uppercase tracking-[0.2em]
                        text-[#e9ba8b]">
            Găsește inspirație
          </p>

          <h1 className="mt-3 font-display text-4xl
                         font-semibold sm:text-5xl">
            Explorează rețete
          </h1>

          <p className="mt-4 max-w-xl text-white/75">
            Descoperă preparate delicioase și găsește
            rețeta potrivită pentru fiecare ocazie.
          </p>

        </div>

      </div>

      {/* Filtre */}
      <div className="mt-8">

        <CatalogFilters
          key={`${queryKey}-${tags.length}`}
          params={params}
          tags={tags}
          onApply={setParams}
          onReset={() => setParams({})}
        />

        {tagsError && (
          <p role="status" className="mt-3 text-sm text-muted">
            {tagsError}
          </p>
        )}

      </div>

      {/* Rezultate */}
      <div className="mt-10">

        {loading ? (

          <div className="content-panel flex flex-col
                          items-center justify-center
                          gap-3 py-20">

            <LoaderCircle
              size={36}
              className="animate-spin text-brand"
            />

            <p className="text-muted">
              Se încarcă rețetele...
            </p>

          </div>

        ) : result.error ? (

          <div
            role="alert"
            className="content-panel flex flex-col
                       items-center gap-4 p-10 text-center"
          >

            <AlertCircle size={36} className="text-red-500" />

            <p className="text-muted">
              {result.error}
            </p>

            <button
              onClick={() =>
                setAttempt((previous) => previous + 1)
              }
              className="btn-secondary"
            >
              Încearcă din nou
            </button>

          </div>

        ) : (

          <>

            <div className="mb-6 flex flex-wrap
                            items-center justify-between gap-3">

              <h2 className="font-display text-2xl
                             font-semibold text-ink">

                {data.total === 1
                  ? 'O rețetă găsită'
                  : `${data.total} rețete găsite`}

              </h2>

              {pagination && (

                <span className="text-sm text-muted">
                  Pagina {pagination.page} din {pagination.totalPages}
                </span>

              )}

            </div>

            {recipes.length === 0 ? (

              <div className="content-panel flex flex-col
                              items-center gap-4 p-12 text-center">

                <ChefHat size={42} className="text-brand" />

                <h3 className="font-display text-2xl text-ink">
                  Nu am găsit rețete pe această pagină
                </h3>

                <p className="text-muted">
                  Încearcă alte filtre sau revino la prima pagină.
                </p>

                <button
                  onClick={() => setParams({})}
                  className="btn-primary"
                >
                  Resetează filtrele
                </button>

              </div>

            ) : (

              <div className="grid gap-6
                              sm:grid-cols-2 lg:grid-cols-3">

                {recipes.map((recipe) => (

                  <RecipeCard
                    key={recipe._id}
                    recipe={recipe}
                  />

                ))}

              </div>

            )}

            {/* Paginare */}
            {pagination && (
              pagination.totalPages > 1 ||
              pagination.page > 1
            ) && (

              <nav
                aria-label="Paginarea rețetelor"
                className="mt-10 flex flex-wrap
                           items-center justify-center gap-3"
              >

                <button
                  disabled={!pagination.hasPrevious}
                  onClick={() => changePage(pagination.page - 1)}
                  className="btn-secondary inline-flex items-center
                             gap-2 disabled:opacity-40"
                >

                  <ChevronLeft size={18} />
                  Anterior

                </button>

                <button
                  onClick={() => changePage(1)}
                  className="rounded-xl bg-brand-light
                             px-5 py-3 font-semibold text-brand"
                  title="Revino la prima pagină"
                >
                  {pagination.page} / {pagination.totalPages}
                </button>

                <button
                  disabled={!pagination.hasNext}
                  onClick={() => changePage(pagination.page + 1)}
                  className="btn-secondary inline-flex items-center
                             gap-2 disabled:opacity-40"
                >

                  Următor
                  <ChevronRight size={18} />

                </button>

              </nav>

            )}

          </>

        )}

      </div>
    </div>
  );
}

export default RecipesPage;