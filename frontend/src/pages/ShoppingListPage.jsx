import {
  useEffect,
  useRef,
  useState
} from 'react';

import {
  ShoppingBasket,
  Search,
  ClipboardList,
  Copy,
  Check,
  RotateCcw,
  LoaderCircle,
  AlertCircle,
  ChefHat
} from 'lucide-react';

import {
  getRecipes,
  getRecipeById
} from '../services/recipeApi';

import {
  buildShoppingList,
  normalizeText
} from '../utils/shoppingList';

const formatter = new Intl.NumberFormat('ro-RO', {
  maximumFractionDigits: 3
});

function ShoppingListPage() {

  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [attempt, setAttempt] = useState(0);

  const [search, setSearch] = useState('');

  const [selected, setSelected] = useState(
    () => new Set()
  );

  const [items, setItems] = useState([]);

  const [checked, setChecked] = useState(
    () => new Set()
  );

  const [generating, setGenerating] = useState(false);

  const [generated, setGenerated] = useState(false);

  const [actionError, setActionError] = useState('');

  const [copied, setCopied] = useState(false);

  const generationController = useRef(null);

  // Încarcă toate rețetele disponibile.
  useEffect(() => {

    const controller = new AbortController();

    getRecipes({}, controller.signal)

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

  }, [attempt]);

  useEffect(() => {

    return () => generationController.current?.abort();

  }, []);

  const filteredRecipes = recipes.filter((recipe) =>
    normalizeText(recipe.title)
      .includes(normalizeText(search))
  );

  const progress = items.length
    ? checked.size / items.length * 100
    : 0;

  function toggleRecipe(id) {

    setSelected((previous) => {

      const next = new Set(previous);

      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }

      return next;
    });

    setGenerated(false);
    setItems([]);
    setChecked(new Set());
    setCopied(false);
    setActionError('');
  }

  function resetSelection() {

    setSelected(new Set());
    setItems([]);
    setChecked(new Set());
    setGenerated(false);
    setCopied(false);
    setActionError('');
  }

  async function generateList() {

    if (selected.size === 0 || generating) {
      return;
    }

    setGenerating(true);
    setGenerated(false);
    setActionError('');
    setCopied(false);

    const controller = new AbortController();

    generationController.current = controller;

    try {

      // Încărcăm detaliile rețetelor selectate.
      const ids = [...selected];

      const details = [];

      // Procesăm câte maximum 5 cereri în paralel.
      for (let index = 0; index < ids.length; index += 5) {

        const batch = ids.slice(index, index + 5);

        const results = await Promise.all(
          batch.map((id) =>
            getRecipeById(id, controller.signal)
          )
        );

        details.push(
          ...results.map((result) => result.recipe)
        );
      }

      if (controller.signal.aborted) {
        return;
      }

      const shoppingList = buildShoppingList(details);

      setItems(shoppingList);
      setChecked(new Set());
      setGenerated(true);

    } catch (error) {

      if (!controller.signal.aborted) {

        setActionError(
          error.response?.data?.message ||
          'Lista de cumpărături nu a putut fi generată.'
        );
      }

    } finally {

      if (!controller.signal.aborted) {
        setGenerating(false);
      }

    }
  }

  function toggleItem(id) {

    setChecked((previous) => {

      const next = new Set(previous);

      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }

      return next;
    });
  }

  async function copyList() {

    const text = [
      'Lista de cumpărături - RecipeHub',
      '',
      ...items.map((item) =>
        `${checked.has(item.id) ? '[x]' : '[ ]'} ` +
        `${item.name}: ${formatter.format(item.quantity)} ${item.unit}`
      )
    ].join('\n');

    try {

      await navigator.clipboard.writeText(text);

      setCopied(true);
      setActionError('');

    } catch {

      setActionError(
        'Lista nu a putut fi copiată în clipboard.'
      );

    }
  }

  return (
    <div className="page-container py-10 lg:py-14">

      {/* Antet */}
      <div className="relative overflow-hidden
                      rounded-4xl bg-[#263d33]
                      p-8 text-white sm:p-12">

        <ShoppingBasket
          aria-hidden="true"
          size={240}
          strokeWidth={0.7}
          className="pointer-events-none absolute
                     -right-10 -top-10 rotate-12
                     text-white/5"
        />

        <div className="relative">

          <div className="mb-5 grid h-14 w-14
                          place-items-center rounded-2xl
                          bg-white/10 text-[#e9ba8b]">

            <ShoppingBasket size={29} />

          </div>

          <h1 className="font-display text-4xl
                         font-semibold sm:text-5xl">
            Lista de cumpărături
          </h1>

          <p className="mt-3 max-w-xl text-white/75">
            Selectează preparatele pe care vrei să le gătești
            și generează automat lista ingredientelor necesare.
          </p>

        </div>

      </div>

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

      <div className="mt-8 grid items-start
                      gap-6 lg:grid-cols-2">

        {/* Selectarea rețetelor */}
        <section className="content-panel p-6 sm:p-8">

          <div className="mb-5 flex items-center
                          justify-between gap-3">

            <h2 className="font-display text-2xl
                           font-semibold text-ink">
              Selectează rețete
            </h2>

            <span className="rounded-full bg-brand-light
                             px-3 py-1 text-sm
                             font-semibold text-brand">
              {selected.size} selectate
            </span>

          </div>

          <div className="relative mb-5">

            <Search
              size={19}
              className="pointer-events-none absolute
                         left-4 top-1/2 -translate-y-1/2
                         text-muted"
            />

            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Caută o rețetă..."
              aria-label="Caută o rețetă pentru lista de cumpărături"
              className="form-input w-full"
              style={{ paddingLeft: '2.9rem' }}
            />

          </div>

          {loading ? (

            <div className="flex items-center
                            justify-center gap-3 py-10">

              <LoaderCircle
                size={24}
                className="animate-spin text-brand"
              />

              <span className="text-muted">
                Se încarcă rețetele...
              </span>

            </div>

          ) : loadError ? (

            <div role="alert" className="space-y-3">

              <p className="text-sm text-red-600">
                {loadError}
              </p>

              <button
                type="button"
                onClick={() => {
                  setLoading(true);
                  setLoadError('');
                  setAttempt((previous) => previous + 1);
                }}
                className="btn-secondary"
              >
                Încearcă din nou
              </button>

            </div>

          ) : filteredRecipes.length === 0 ? (

            <p className="py-8 text-center text-muted">
              Nu există rețete care corespund căutării.
            </p>

          ) : (

            <div className="max-h-130 space-y-3
                            overflow-y-auto pr-1">

              {filteredRecipes.map((recipe) => (

                <label
                  key={recipe._id}
                  className={`flex cursor-pointer items-center
                              gap-3 rounded-2xl border
                              p-3 transition ${
                                selected.has(recipe._id)
                                  ? 'border-brand bg-brand-light'
                                  : 'border-line bg-surface'
                              }`}
                >

                  <div className="relative grid h-16 w-16
                                  shrink-0 place-items-center
                                  overflow-hidden rounded-xl
                                  bg-cream text-brand">

                    <ChefHat size={25} />

                    {recipe.imageUrl && (

                      <img
                        src={recipe.imageUrl}
                        alt=""
                        loading="lazy"
                        className="absolute inset-0
                                   h-full w-full object-cover"
                        onError={(event) => {
                          event.currentTarget.style.display = 'none';
                        }}
                      />

                    )}

                  </div>

                  <div className="min-w-0 flex-1">

                    <p className="wrap-break-word font-semibold text-ink">
                      {recipe.title}
                    </p>

                    <p className="mt-1 text-xs text-muted">
                      {recipe.servings} porții
                      {' · '}
                      {recipe.prepTime} min
                    </p>

                  </div>

                  <input
                    type="checkbox"
                    checked={selected.has(recipe._id)}
                    disabled={generating}
                    onChange={() => toggleRecipe(recipe._id)}
                    className="h-5 w-5 shrink-0 accent-brand"
                  />

                </label>

              ))}

            </div>

          )}

          <div className="mt-6 flex flex-wrap gap-3">

            <button
              type="button"
              disabled={selected.size === 0 || generating}
              onClick={generateList}
              className="btn-primary inline-flex
                         flex-1 items-center
                         justify-center gap-2
                         disabled:opacity-50"
            >

              {generating
                ? <LoaderCircle size={20} className="animate-spin" />
                : <ClipboardList size={20} />}

              {generating
                ? 'Se generează...'
                : 'Generează lista'}

            </button>

            <button
              type="button"
              disabled={generating || selected.size === 0}
              onClick={resetSelection}
              className="btn-secondary disabled:opacity-50"
              aria-label="Resetează selecția"
            >
              <RotateCcw size={19} />
            </button>

          </div>

        </section>

        {/* Lista generată */}
        <section className="content-panel p-6 sm:p-8">

          <div className="mb-5 flex items-center gap-3">

            <ShoppingBasket
              size={25}
              className="text-brand"
            />

            <h2 className="font-display text-2xl
                           font-semibold text-ink">
              Ingredientele necesare
            </h2>

          </div>

          {!generated ? (

            <div className="flex min-h-65 flex-col
                            items-center justify-center
                            gap-4 rounded-2xl
                            bg-cream p-8 text-center">

              <ClipboardList size={44} className="text-brand" />

              <p className="font-display text-xl
                            font-semibold text-ink">
                Lista ta va apărea aici
              </p>

              <p className="max-w-xs text-sm text-muted">
                Selectează una sau mai multe rețete
                și apasă pe Generează lista.
              </p>

            </div>

          ) : items.length === 0 ? (

            <p className="py-8 text-center text-muted">
              Nu există ingrediente disponibile.
            </p>

          ) : (

            <>

              <div className="mb-5">

                <div className="mb-2 flex justify-between
                                gap-2 text-sm text-muted">

                  <span>
                    {checked.size}/{items.length} ingrediente cumpărate
                  </span>

                  <span>
                    {Math.round(progress)}%
                  </span>

                </div>

                <div className="h-2 overflow-hidden
                                rounded-full bg-line">

                  <div
                    className="h-full rounded-full
                               bg-brand transition-all"
                    style={{ width: `${progress}%` }}
                  />

                </div>

              </div>

              <div className="space-y-3">

                {items.map((item) => (

                  <label
                    key={item.id}
                    className={`flex items-center gap-3
                                rounded-xl p-3 ${
                                  checked.has(item.id)
                                    ? 'bg-brand-light opacity-60'
                                    : 'bg-cream'
                                }`}
                  >

                    <input
                      type="checkbox"
                      checked={checked.has(item.id)}
                      onChange={() => toggleItem(item.id)}
                      className="h-5 w-5 shrink-0 accent-brand"
                    />

                    <span className={`min-w-0 flex-1
                                     wrap-break-word text-sm
                                     font-medium text-ink ${
                                       checked.has(item.id)
                                         ? 'line-through'
                                         : ''
                                     }`}>

                      {item.name}

                    </span>

                    <span className="text-right text-sm
                                     font-semibold text-brand">

                      {formatter.format(item.quantity)}
                      {' '}
                      {item.unit}

                    </span>

                  </label>

                ))}

              </div>

              <button
                type="button"
                onClick={copyList}
                className="btn-secondary mt-6 inline-flex
                           w-full items-center
                           justify-center gap-2"
              >

                {copied
                  ? <Check size={19} />
                  : <Copy size={19} />}

                {copied
                  ? 'Lista a fost copiată!'
                  : 'Copiază lista de cumpărături'}

              </button>

            </>

          )}

        </section>

      </div>
    </div>
  );
}

export default ShoppingListPage;