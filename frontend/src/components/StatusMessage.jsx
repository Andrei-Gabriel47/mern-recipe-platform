
import {
  LoaderCircle,
  AlertCircle,
  SearchX,
  RefreshCw,
} from 'lucide-react'

function StatusMessage({ loading, error, empty, retry }) {

  if (loading) {
    return (
      <div
        role="status"
        className="flex flex-col items-center gap-4 py-20"
      >
        <LoaderCircle
          size={38}
          className="animate-spin text-brand"
        />

        <p className="text-sm font-medium text-muted">
          Se încarcă rețetele...
        </p>
      </div>
    )
  }

  if (error) {
    return (
      <div role="alert" className="content-panel my-6
        flex flex-col items-center py-12 text-center">

        <div className="mb-5 rounded-full bg-red-50 p-5">
          <AlertCircle size={34} className="text-danger" />
        </div>

        <h2 className="font-display text-2xl font-bold text-ink">
          Ceva nu a funcționat
        </h2>

        <p className="mt-3 max-w-md text-sm text-muted">
          {error}
        </p>

        {retry && (
          <button onClick={retry} className="btn-primary mt-6">
            <RefreshCw size={17} />
            Încearcă din nou
          </button>
        )}

      </div>
    )
  }

  if (empty) {
    return (
      <div className="content-panel flex flex-col
        items-center py-16 text-center">

        <div className="mb-5 rounded-full bg-brand-light p-6">
          <SearchX size={38} className="text-brand" />
        </div>

        <h2 className="font-display text-2xl font-bold text-ink">
          Nicio rețetă găsită
        </h2>

        <p className="mt-3 max-w-md text-sm text-muted">
          Încearcă un alt ingredient, un alt termen de
          căutare sau modifică filtrele selectate.
        </p>

      </div>
    )
  }

  return null
}

export default StatusMessage
