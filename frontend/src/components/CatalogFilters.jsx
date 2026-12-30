import {
  Search,
  SlidersHorizontal,
  RotateCcw
} from 'lucide-react';

function CatalogFilters({
  params,
  tags,
  onApply,
  onReset
}) {

  function handleSubmit(event) {

    event.preventDefault();

    const formData = new FormData(
      event.currentTarget
    );

    const nextParams = new URLSearchParams();

    for (const [name, value] of formData.entries()) {

      const cleanValue = String(value).trim();

      if (cleanValue) {
        nextParams.set(name, cleanValue);
      }
    }

    // Când modificăm filtrele revenim la prima pagină.
    nextParams.set('page', '1');

    onApply(nextParams);
  }

  const labelClass =
    'mb-2 block text-sm font-semibold text-ink';

  return (
    <form
      onSubmit={handleSubmit}
      className="content-panel p-5 sm:p-7"
    >

      <div className="mb-5 flex items-center gap-3">

        <SlidersHorizontal
          size={23}
          className="text-brand"
        />

        <h2 className="font-display text-xl
                       font-semibold text-ink">
          Caută și filtrează
        </h2>

      </div>

      <div className="grid gap-4 sm:grid-cols-2
                      lg:grid-cols-4">

        <div className="sm:col-span-2 lg:col-span-4">

          <label htmlFor="catalog-search" className={labelClass}>
            Caută o rețetă
          </label>

          <div className="relative">

            <Search
              size={20}
              className="pointer-events-none absolute
                         left-4 top-1/2 -translate-y-1/2
                         text-muted"
            />

            <input
              id="catalog-search"
              name="search"
              defaultValue={params.get('search') || ''}
              placeholder="Ex: paste, roșii, ciocolată..."
              className="form-input w-full"
              style={{ paddingLeft: '2.9rem' }}
            />

          </div>

        </div>

        <div>

          <label htmlFor="catalog-tag" className={labelClass}>
            Categorie / etichetă
          </label>

          <select
            id="catalog-tag"
            name="tag"
            defaultValue={params.get('tag') || ''}
            className="form-input w-full"
          >

            <option value="">Toate</option>

            {tags.map((tag) => (

              <option key={tag} value={tag}>
                {tag}
              </option>

            ))}

          </select>

        </div>

        <div>

          <label htmlFor="catalog-diet" className={labelClass}>
            Preferințe alimentare
          </label>

          <select
            id="catalog-diet"
            name="diet"
            defaultValue={params.get('diet') || ''}
            className="form-input w-full"
          >
            <option value="">Toate</option>
            <option value="vegetarian">Vegetarian</option>
            <option value="vegan">Vegan</option>
            <option value="fara-gluten">Fără gluten</option>
            <option value="fara-lactoza">Fără lactoză</option>
          </select>

        </div>

        <div>

          <label htmlFor="catalog-time" className={labelClass}>
            Timp maxim (min)
          </label>

          <input
            id="catalog-time"
            name="maxPrepTime"
            type="number"
            min={1}
            max={1440}
            defaultValue={params.get('maxPrepTime') || ''}
            placeholder="Orice durată"
            className="form-input w-full"
          />

        </div>

        <div>

          <label htmlFor="catalog-sort" className={labelClass}>
            Sortează după
          </label>

          <select
            id="catalog-sort"
            name="sort"
            defaultValue={params.get('sort') || 'newest'}
            className="form-input w-full"
          >
            <option value="newest">Cele mai recente</option>
            <option value="popular">Popularitate</option>
            <option value="rating">Evaluare</option>
            <option value="prepTime">Timp de preparare</option>
          </select>

        </div>

      </div>

      <div className="mt-5 flex flex-wrap
                      justify-end gap-3">

        <button
          type="button"
          onClick={onReset}
          className="btn-secondary inline-flex items-center gap-2"
        >
          <RotateCcw size={17} />
          Resetează
        </button>

        <button
          type="submit"
          className="btn-primary inline-flex items-center gap-2"
        >
          <Search size={18} />
          Aplică filtrele
        </button>

      </div>

      <p className="mt-4 text-xs text-muted">
        Preferințele alimentare se bazează pe etichetele
        declarate de autorii rețetelor.
      </p>

    </form>
  );
}

export default CatalogFilters;