function StatusMessage({ loading, error, empty, retry }) {

  if (loading) {

    return (
      <div
        role="status"
        className="flex flex-col items-center py-16"
      >

        <div className="h-9 w-9 animate-spin rounded-full
          border-4 border-brand-light border-t-brand" />

        <p className="mt-4 text-gray-600">
          Se încarcă rețetele...
        </p>

      </div>
    )
  }

  if (error) {

    return (
      <div role="alert" className="my-6 rounded-xl border
        border-red-200 bg-red-50 p-6 text-center">

        <h2 className="font-bold text-red-700">
          A apărut o eroare
        </h2>

        <p className="mt-2 text-sm text-red-600">
          {error}
        </p>

        {retry && (
          <button
            onClick={retry}
            className="mt-4 rounded-lg bg-brand px-5 py-2 text-white"
          >
            Încearcă din nou
          </button>
        )}

      </div>
    )
  }

  if (empty) {

    return (
      <div className="rounded-xl border border-gray-200
        bg-white px-6 py-16 text-center">

        <h2 className="text-xl font-bold text-brand">
          Nicio rețetă găsită
        </h2>

        <p className="mt-2 text-gray-500">
          Încearcă un alt termen de căutare sau modifică filtrele.
        </p>

      </div>
    )
  }

  return null
}

export default StatusMessage