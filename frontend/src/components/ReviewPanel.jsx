import { useEffect, useState } from 'react';

import {
  Link,
  useLocation
} from 'react-router-dom';

import {
  Star,
  MessageSquare,
  Trash2,
  LoaderCircle,
  AlertCircle
} from 'lucide-react';

import useAuth from '../hooks/useAuth';

import {
  getReviews,
  saveReview,
  removeReview
} from '../services/reviewApi';

function Stars({ value, onChange, disabled = false }) {

  return (
    <div className="flex items-center gap-1">

      {[1, 2, 3, 4, 5].map((star) => {

        const icon = (
          <Star
            size={onChange ? 30 : 17}
            fill={
              star <= value
                ? 'currentColor'
                : 'none'
            }
            className={
              star <= value
                ? 'text-amber-500'
                : 'text-muted/40'
            }
          />
        );

        return onChange ? (

          <button
            key={star}
            type="button"
            disabled={disabled}
            onClick={() => onChange(star)}
            aria-label={`Acordă ${star} stele`}
            aria-pressed={star === value}
            className="rounded-lg p-1 transition
                       hover:scale-110 disabled:opacity-50"
          >
            {icon}
          </button>

        ) : (

          <span key={star}>{icon}</span>

        );
      })}

    </div>
  );
}

function ReviewPanel({ recipeId, onChanged }) {

  const { user, isAuthenticated } = useAuth();

  const location = useLocation();

  const userId = user?._id;

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [attempt, setAttempt] = useState(0);

  const [score, setScore] = useState(0);
  const [comment, setComment] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [actionError, setActionError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {

    const controller = new AbortController();

    getReviews(recipeId, controller.signal)

      .then((result) => {

        if (controller.signal.aborted) {
          return;
        }

        setData(result);

        const existing = result.reviews.find(
          (review) => review.user?._id === userId
        );

        setScore(existing?.score || 0);
        setComment(existing?.comment || '');
        setLoadError('');
        setLoading(false);

      })

      .catch((error) => {

        if (controller.signal.aborted) {
          return;
        }

        setLoadError(
          error.response?.data?.message ||
          'Recenziile nu au putut fi încărcate.'
        );

        setLoading(false);

      });

    return () => controller.abort();

  }, [recipeId, userId, attempt]);

  const myReview = data?.reviews.find(
    (review) => review.user?._id === userId
  );

  async function handleSubmit(event) {

    event.preventDefault();

    setActionError('');
    setMessage('');

    if (score < 1 || score > 5) {
      setActionError('Selectează o evaluare între 1 și 5 stele.');

      return;
    }

    setSubmitting(true);

    try {

      const result = await saveReview(recipeId, {
        score,
        comment: comment.trim()
      });

      setData(result);

      setMessage('Evaluarea a fost salvată cu succes.');

      onChanged?.(result);

    } catch (error) {

      setActionError(
        error.response?.data?.message ||
        'Evaluarea nu a putut fi salvată.'
      );

    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete() {

    setSubmitting(true);
    setActionError('');
    setMessage('');

    try {

      const result = await removeReview(recipeId);

      setData(result);
      setScore(0);
      setComment('');

      setMessage('Evaluarea ta a fost eliminată.');

      onChanged?.(result);

    } catch (error) {

      setActionError(
        error.response?.data?.message ||
        'Evaluarea nu a putut fi eliminată.'
      );

    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="content-panel p-6 sm:p-8">

      <div className="mb-7 flex items-center gap-3">

        <div className="grid h-12 w-12 place-items-center
                        rounded-2xl bg-brand-light text-brand">
          <MessageSquare size={24} />
        </div>

        <div>
          <h2 className="font-display text-2xl
                         font-semibold text-ink">
            Evaluări și recenzii
          </h2>

          <p className="text-sm text-muted">
            Descoperă părerile comunității RecipeHub.
          </p>
        </div>

      </div>

      {loading ? (

        <div className="flex items-center
                        justify-center gap-3 py-12">
          <LoaderCircle
            size={25}
            className="animate-spin text-brand"
          />
          <span className="text-muted">
            Se încarcă recenziile...
          </span>
        </div>

      ) : loadError ? (

        <div role="alert" className="space-y-4">

          <p className="text-red-600">
            {loadError}
          </p>

          <button
            type="button"
            className="btn-secondary"
            onClick={() => {
              setLoading(true);
              setLoadError('');
              setAttempt((previous) => previous + 1);
            }}
          >
            Încearcă din nou
          </button>

        </div>

      ) : (

        <>

          {/* Rezumatul evaluărilor */}
          <div className="grid gap-8 rounded-2xl
                          bg-cream p-6
                          sm:grid-cols-[1fr_2fr]">

            <div className="flex flex-col items-center
                            justify-center gap-2">

              <p className="font-display text-5xl
                            font-bold text-ink">

                {data.averageRating.toFixed(1)}

              </p>

              <Stars value={Math.round(data.averageRating)} />

              <span className="text-sm text-muted">
                {data.ratingsCount} evaluări
              </span>

            </div>

            <div className="space-y-3">

              {[5, 4, 3, 2, 1].map((star) => (

                <div
                  key={star}
                  className="flex items-center gap-3"
                >

                  <span className="w-6 text-sm text-muted">
                    {star}
                  </span>

                  <Star
                    size={15}
                    className="text-amber-500"
                    fill="currentColor"
                  />

                  <div className="h-2 flex-1
                                  overflow-hidden rounded-full
                                  bg-line">

                    <div
                      className="h-full rounded-full bg-amber-500"
                      style={{
                        width: `${
                          data.ratingsCount
                            ? data.distribution[star] /
                              data.ratingsCount * 100
                            : 0
                        }%`
                      }}
                    />

                  </div>

                  <span className="w-6 text-right text-xs text-muted">
                    {data.distribution[star]}
                  </span>

                </div>

              ))}

            </div>

          </div>

          {/* Formularul utilizatorului */}
          {isAuthenticated ? (

            <form
              onSubmit={handleSubmit}
              className="mt-8 space-y-4 rounded-2xl
                         border border-line p-5"
            >

              <h3 className="font-display text-xl
                             font-semibold text-ink">
                {myReview
                  ? 'Evaluarea ta'
                  : 'Lasă o evaluare'}
              </h3>

              <Stars
                value={score}
                onChange={setScore}
                disabled={submitting}
              />

              <label
                htmlFor="review-comment"
                className="block text-sm font-semibold text-ink"
              >
                Comentariu opțional
              </label>

              <textarea
                id="review-comment"
                value={comment}
                onChange={(event) =>
                  setComment(event.target.value)
                }
                rows={4}
                maxLength={500}
                disabled={submitting}
                placeholder="Cum ți s-a părut rețeta?"
                className="form-input w-full resize-y"
              />

              <p className="text-right text-xs text-muted">
                {comment.length}/500 caractere
              </p>

              {actionError && (

                <p
                  role="alert"
                  className="flex items-center gap-2
                             text-sm text-red-600"
                >
                  <AlertCircle size={18} />
                  {actionError}
                </p>

              )}

              {message && (

                <p
                  role="status"
                  className="text-sm text-green-700"
                >
                  {message}
                </p>

              )}

              <div className="flex flex-wrap gap-3">

                <button
                  type="submit"
                  disabled={submitting || score === 0}
                  className="btn-primary disabled:opacity-50"
                >
                  {submitting
                    ? 'Se salvează...'
                    : myReview
                      ? 'Actualizează evaluarea'
                      : 'Publică evaluarea'}
                </button>

                {myReview && (

                  <button
                    type="button"
                    disabled={submitting}
                    onClick={handleDelete}
                    className="inline-flex items-center gap-2
                               rounded-xl border border-red-200
                               px-4 py-3 text-sm font-semibold
                               text-red-600 hover:bg-red-50
                               disabled:opacity-50"
                  >
                    <Trash2 size={17} />
                    Șterge evaluarea
                  </button>

                )}

              </div>

            </form>

          ) : (

            <div className="mt-8 rounded-2xl bg-brand-light p-5">

              <p className="text-sm text-ink">
                Autentifică-te pentru a evalua această rețetă.
              </p>

              <Link
                to="/login"
                state={{
                  from: location.pathname + location.search
                }}
                className="btn-primary mt-4 inline-flex"
              >
                Autentificare
              </Link>

            </div>

          )}

          {/* Lista recenziilor */}
          <div className="mt-8 space-y-5">

            {data.reviews.length === 0 ? (

              <p className="py-5 text-center text-sm text-muted">
                Această rețetă nu are încă evaluări.
              </p>

            ) : (

              data.reviews.map((review, index) => (

                <article
                  key={review._id || review.user?._id || index}
                  className="border-t border-line pt-5"
                >

                  <div className="flex flex-wrap
                                  items-center gap-3">

                    <div className="grid h-11 w-11
                                    place-items-center rounded-full
                                    bg-brand-light font-bold
                                    text-brand">

                      {(review.user?.name || 'U')
                        .charAt(0)
                        .toUpperCase()}

                    </div>

                    <div className="flex-1">

                      <p className="font-semibold text-ink">
                        {review.user?.name || 'Utilizator'}
                      </p>

                      <Stars value={review.score} />

                    </div>

                    {(review.updatedAt || review.createdAt) && (

                      <span className="text-xs text-muted">

                        {new Date(
                          review.updatedAt || review.createdAt
                        ).toLocaleDateString('ro-RO')}

                      </span>

                    )}

                  </div>

                  {review.comment && (

                    <p className="mt-3 whitespace-pre-wrap
                                  wrap-break-word text-sm
                                  leading-relaxed text-ink">
                      {review.comment}
                    </p>

                  )}

                </article>

              ))

            )}

          </div>

        </>

      )}

    </section>
  );
}

export default ReviewPanel;