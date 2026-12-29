
import {
  Search,
  SlidersHorizontal,
  RotateCcw,
  Clock3,
  ArrowDownWideNarrow,
  Tag,
} from 'lucide-react'

function SearchFilters({
  filters,
  tags = [],
  onApply,
  onReset,
}) {

  const handleSubmit = (event) => {
    event.preventDefault()

    const formData = new FormData(event.currentTarget)

    onApply({
      search: String(formData.get('search')).trim(),
      tag: String(formData.get('tag')),
      maxPrepTime: String(formData.get('maxPrepTime')),
      sort: String(formData.get('sort')),
    })
  }

  return (
    <form onSubmit={handleSubmit} className="content-panel mb-8">

      <div className="mb-6 flex items-center gap-3">

        <div className="flex h-11 w-11 items-center
          justify-center rounded-xl bg-brand-light text-brand">

          <SlidersHorizontal size={22} />

        </div>

        <div>
          <h2 className="font-bold text-ink">
            Găsește rețeta potrivită
          </h2>

          <p className="text-xs text-muted">
            Personalizează rezultatele după preferințele tale.
          </p>
        </div>

      </div>

      {/* Cautare */}
      <div className="relative">

        <label htmlFor="search" className="sr-only">
          Caută o rețetă
        </label>

        <Search
          size={20}
          className="pointer-events-none absolute left-4
            top-1/2 -translate-y-1/2 text-brand"
        />

        <input
          id="search"
          name="search"
          type="search"
          maxLength={100}
          defaultValue={filters.search || ''}
          placeholder="Caută după titlu, ingrediente sau etichete..."
          className="form-input pl-12"
        />

      </div>

      {/* Filtre */}
      <div className="mt-5 grid gap-5 md:grid-cols-3">

        <div>

          <label htmlFor="tag" className="mb-2 flex
            items-center gap-2 text-sm font-semibold text-ink">

            <Tag size={15} className="text-brand" />
            Categorie / preferință

          </label>

          <select
            id="tag"
            name="tag"
            defaultValue={filters.tag || ''}
            className="form-input"
          >

            <option value="">Toate etichetele</option>

            {filters.tag && !tags.includes(filters.tag) && (
              <option value={filters.tag}>
                {filters.tag}
              </option>
            )}

            {tags.map(tag => (
              <option key={tag} value={tag}>
                {tag}
              </option>
            ))}

          </select>

        </div>

        <div>

          <label htmlFor="maxPrepTime" className="mb-2 flex
            items-center gap-2 text-sm font-semibold text-ink">

            <Clock3 size={15} className="text-brand" />
            Timp maxim (minute)

          </label>

          <input
            id="maxPrepTime"
            name="maxPrepTime"
            type="number"
            min={1}
            max={1440}
            defaultValue={filters.maxPrepTime || ''}
            placeholder="Exemplu: 30"
            className="form-input"
          />

        </div>

        <div>

          <label htmlFor="sort" className="mb-2 flex
            items-center gap-2 text-sm font-semibold text-ink">

            <ArrowDownWideNarrow size={15} className="text-brand" />
            Sortează după

          </label>

          <select
            id="sort"
            name="sort"
            defaultValue={filters.sort || 'newest'}
            className="form-input"
          >

            <option value="newest">Cele mai recente</option>
            <option value="popular">Cele mai populare</option>
            <option value="prepTime">Timp de preparare</option>
            <option value="rating">Cele mai bine evaluate</option>

          </select>

        </div>

      </div>

      <div className="mt-6 flex flex-wrap gap-3
        border-t border-line pt-5">

        <button type="submit" className="btn-primary">
          <Search size={17} />
          Aplică filtrele
        </button>

        <button
          type="button"
          className="btn-secondary"
          onClick={event => {
            event.currentTarget.form.reset()
            onReset()
          }}
        >
          <RotateCcw size={17} />
          Resetează
        </button>

      </div>

    </form>
  )
}

export default SearchFilters
