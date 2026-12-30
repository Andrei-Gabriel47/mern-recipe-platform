import { useEffect, useState } from 'react';

import {
  ImagePlus,
  UploadCloud,
  Trash2,
  RotateCcw,
  AlertCircle,
  CheckCircle
} from 'lucide-react';

const MAX_FILE_SIZE = 2 * 1024 * 1024;

const ALLOWED_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp'
];

function RecipeImageField({
  currentImage = '',
  selection,
  onChange
}) {

  const [previewUrl, setPreviewUrl] = useState('');
  const [error, setError] = useState('');

  // Eliberează memoria folosită de previzualizare.
  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const displayedImage = selection.file
    ? previewUrl
    : selection.removeImage
      ? ''
      : currentImage;

  function handleFileChange(event) {

    const file = event.target.files?.[0];

    // Permite selectarea din nou a aceluiași fișier.
    event.target.value = '';

    if (!file) {
      return;
    }

    setError('');

    if (!ALLOWED_TYPES.includes(file.type)) {
      setError(
        'Selectează o imagine JPEG, PNG sau WebP.'
      );

      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setError(
        'Imaginea nu poate depăși 2 MB.'
      );

      return;
    }

    setPreviewUrl(URL.createObjectURL(file));

    onChange({
      file,
      removeImage: false
    });
  }

  function handleCancelSelection() {

    setPreviewUrl('');
    setError('');

    onChange({
      file: null,
      removeImage: false
    });
  }

  function handleRemoveImage() {

    setPreviewUrl('');
    setError('');

    onChange({
      file: null,
      removeImage: Boolean(currentImage)
    });
  }

  return (
    <section className="content-panel p-6 sm:p-8">

      {/* Antet */}
      <div className="mb-6 flex items-center gap-3">

        <div className="grid h-12 w-12 shrink-0
                        place-items-center rounded-2xl
                        bg-brand-light text-brand">
          <ImagePlus size={25} />
        </div>

        <div>
          <h2 className="font-display text-2xl
                         font-semibold text-ink">
            Imaginea rețetei
          </h2>

          <p className="text-sm text-muted">
            Arată comunității cum arată preparatul tău.
          </p>
        </div>

      </div>

      {/* Previzualizare */}
      {displayedImage ? (

        <div className="overflow-hidden rounded-2xl
                        border border-line">

          <img
            src={displayedImage}
            alt="Previzualizarea imaginii rețetei"
            className="aspect-video w-full object-cover"
          />

          <div className="flex flex-wrap items-center
                          justify-between gap-3 bg-cream p-4">

            <div className="flex min-w-0 items-center gap-2
                            text-sm font-medium text-green-700">

              <CheckCircle size={18} className="shrink-0" />

              <span className="break-all">
                {selection.file
                  ? selection.file.name
                  : 'Imaginea curentă'}
              </span>

            </div>

            {selection.file ? (

              <button
                type="button"
                onClick={handleCancelSelection}
                className="inline-flex items-center gap-2
                           text-sm font-semibold text-brand
                           hover:underline"
              >
                <RotateCcw size={17} />
                Renunță la selecție
              </button>

            ) : (

              <button
                type="button"
                onClick={handleRemoveImage}
                className="inline-flex items-center gap-2
                           text-sm font-semibold text-red-600
                           hover:underline"
              >
                <Trash2 size={17} />
                Elimină imaginea
              </button>

            )}

          </div>

        </div>

      ) : (

        <div className="flex flex-col items-center
                        justify-center gap-4 rounded-2xl
                        border-2 border-dashed border-line
                        bg-cream px-5 py-10 text-center">

          <div className="grid h-16 w-16 place-items-center
                          rounded-2xl bg-brand-light text-brand">
            <UploadCloud size={34} />
          </div>

          <div>
            <p className="font-display text-xl
                          font-semibold text-ink">
              Încarcă o fotografie
            </p>

            <p className="mt-2 text-sm text-muted">
              JPEG, PNG sau WebP. Maximum 2 MB.
            </p>
          </div>

        </div>

      )}

      {/* Selectarea fișierului */}
      <div className="mt-5">

        <label
          htmlFor="recipe-image"
          className="mb-2 block text-sm font-semibold text-ink"
        >
          {displayedImage
            ? 'Schimbă imaginea'
            : 'Selectează o imagine'}
        </label>

        <input
          id="recipe-image"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleFileChange}
          className="block w-full rounded-xl border
                     border-line bg-cream p-2 text-sm
                     text-muted file:mr-4 file:cursor-pointer
                     file:rounded-lg file:border-0
                     file:bg-brand file:px-4 file:py-3
                     file:font-semibold file:text-white"
        />

      </div>

      {/* Mesaj pentru eliminarea imaginii */}
      {selection.removeImage && (

        <div className="mt-4 flex flex-wrap
                        items-center justify-between gap-3
                        rounded-xl border border-amber-200
                        bg-amber-50 p-4 text-sm text-amber-800">

          <span>
            Imaginea va fi eliminată la salvarea modificărilor.
          </span>

          <button
            type="button"
            onClick={handleCancelSelection}
            className="inline-flex items-center gap-2
                       font-semibold hover:underline"
          >
            <RotateCcw size={16} />
            Anulează eliminarea
          </button>

        </div>
      )}

      {/* Mesaje de eroare */}
      {error && (

        <div
          role="alert"
          className="mt-4 flex items-center gap-2
                     rounded-xl border border-red-200
                     bg-red-50 p-4 text-sm text-red-700"
        >
          <AlertCircle size={20} className="shrink-0" />
          {error}
        </div>

      )}

      <p className="mt-4 text-xs leading-relaxed text-muted">
        Imaginea este opțională și va fi redimensionată
        și optimizată automat la salvarea rețetei.
      </p>

    </section>
  );
}

export default RecipeImageField;