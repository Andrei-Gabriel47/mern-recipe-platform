const inputClass = `w-full rounded-lg border border-gray-300
  bg-white px-4 py-3 text-sm text-gray-700
  focus:border-brand focus:outline-none focus:ring-2
  focus:ring-brand-light`

function SearchFilters({
  filters,
  tags = [],
  onApply,
  onReset
}) {

  const handleSubmit = (event) => {

    event.preventDefault()

    const formData = new FormData(event.currentTarget)

    onApply({
      search: String(formData.get('search')).trim(),
      tag: String(formData.get('tag')),
      maxPrepTime: String(formData.get('maxPrepTime')),
      sort: String(formData.get('sort'))
    })
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mb-8 rounded-2xl border border-gray-200
        bg-white p-5 shadow-sm"
    >

      <div className="grid grid-cols-1 gap-4
        sm:grid-cols-2 lg:grid-cols-4">

        <div>

          <label htmlFor="search" className="mb-2 block
            text-sm font-medium text-brand">
            Caută o rețetă
          </label>

          <input
            id="search"
            name="search"
            type="search"
            maxLength={100}
            defaultValue={filters.search || ''}
            placeholder="Titlu, ingredient..."
            className={inputClass}
          />

        </div>

        <div>

          <label htmlFor="tag" className="mb-2 block
            text-sm font-medium text-brand">
            Categorie / preferință
          </label>

          <select
            id="tag"
            name="tag"
            defaultValue={filters.tag || ''}
            className={inputClass}
          >

            <option value="">
              Toate etichetele
            </option>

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

          <label htmlFor="maxPrepTime" className="mb-2 block
            text-sm font-medium text-brand">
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
            className={inputClass}
          />

        </div>

        <div>

          <label htmlFor="sort" className="mb-2 block
            text-sm font-medium text-brand">
            Sortează după
          </label>

          <select
            id="sort"
            name="sort"
            defaultValue={filters.sort || 'newest'}
            className={inputClass}
          >

            <option value="newest">Cele mai recente</option>
            <option value="popular">Cele mai populare</option>
            <option value="prepTime">Timp de preparare</option>
            <option value="rating">Cele mai bine evaluate</option>

          </select>

        </div>

      </div>

      <div className="mt-5 flex flex-wrap gap-3">

        <button
          type="submit"
          className="rounded-lg bg-brand px-6 py-3
            text-sm font-medium text-white hover:opacity-90"
        >
          Aplică filtrele
        </button>

        <button
          type="button"
          onClick={(event) => {
            event.currentTarget.form.reset()
            onReset()
          }}
          className="rounded-lg border border-gray-300 px-6
            py-3 text-sm text-gray-600 hover:bg-gray-50"
        >
          Resetează
        </button>

      </div>

    </form>
  )
}

export default SearchFilters