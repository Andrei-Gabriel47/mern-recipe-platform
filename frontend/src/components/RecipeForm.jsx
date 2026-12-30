import { useState } from 'react';
import { Link } from 'react-router-dom';
import RecipeImageField from './RecipeImageField';

import {
  BookOpen,
  Carrot,
  ListOrdered,
  Tags,
  Plus,
  Trash2,
  Save,
  LoaderCircle,
  AlertCircle
} from 'lucide-react';

function getInitialForm(recipe) {
  return {
    title: recipe?.title ?? '',
    description: recipe?.description ?? '',
    servings: String(recipe?.servings ?? 2),
    prepTime: String(recipe?.prepTime ?? 30),

    ingredients: recipe?.ingredients?.length
      ? recipe.ingredients.map((ingredient) => ({
          name: ingredient.name ?? '',
          quantity: String(ingredient.quantity ?? ''),
          unit: ingredient.unit ?? ''
        }))
      : [{ name: '', quantity: '', unit: '' }],

    steps: recipe?.steps?.length
      ? [...recipe.steps]
      : [''],

    tags: recipe?.tags?.join(', ') ?? ''
  };
}

function RecipeForm({
  initialRecipe,
  onSubmit,
  submitLabel = 'Publică rețeta'
}) {
  const [form, setForm] = useState(
    () => getInitialForm(initialRecipe)
  );

  const [imageSelection, setImageSelection] = useState({
  file: null,
  removeImage: false
});

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Actualizează câmpurile generale.
  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value
    }));

    setError('');
  }

  // Actualizează un ingredient.
  function updateIngredient(index, field, value) {
    setForm((previous) => ({
      ...previous,
      ingredients: previous.ingredients.map(
        (ingredient, currentIndex) =>
          currentIndex === index
            ? { ...ingredient, [field]: value }
            : ingredient
      )
    }));

    setError('');
  }

  // Adaugă un ingredient nou.
  function addIngredient() {
    setForm((previous) => ({
      ...previous,
      ingredients: [
        ...previous.ingredients,
        { name: '', quantity: '', unit: '' }
      ]
    }));
  }

  // Elimină un ingredient.
  function removeIngredient(index) {
    setForm((previous) => ({
      ...previous,
      ingredients: previous.ingredients.filter(
        (_, currentIndex) => currentIndex !== index
      )
    }));
  }

  // Actualizează un pas.
  function updateStep(index, value) {
    setForm((previous) => ({
      ...previous,
      steps: previous.steps.map(
        (step, currentIndex) =>
          currentIndex === index ? value : step
      )
    }));

    setError('');
  }

  // Adaugă un pas nou.
  function addStep() {
    setForm((previous) => ({
      ...previous,
      steps: [...previous.steps, '']
    }));
  }

  // Elimină un pas.
  function removeStep(index) {
    setForm((previous) => ({
      ...previous,
      steps: previous.steps.filter(
        (_, currentIndex) => currentIndex !== index
      )
    }));
  }

  // Validarea și trimiterea formularului.
  async function handleSubmit(event) {
    event.preventDefault();

    setError('');

    const tags = [
      ...new Set(
        form.tags
          .split(',')
          .map((tag) => tag.trim().toLowerCase())
          .filter(Boolean)
      )
    ];

    const data = {
      title: form.title.trim(),
      description: form.description.trim(),
      servings: Number(form.servings),
      prepTime: Number(form.prepTime),

      ingredients: form.ingredients.map((ingredient) => ({
        name: ingredient.name.trim(),
        quantity: Number(ingredient.quantity),
        unit: ingredient.unit.trim()
      })),

      steps: form.steps.map((step) => step.trim()),
      tags
    };

    if (data.title.length < 2) {
      setError('Introdu un titlu valid.');
      return;
    }

    if (
      !Number.isInteger(data.servings) ||
      data.servings < 1 ||
      data.servings > 100
    ) {
      setError('Numărul de porții trebuie să fie între 1 și 100.');
      return;
    }

    if (
      !Number.isInteger(data.prepTime) ||
      data.prepTime < 1 ||
      data.prepTime > 1440
    ) {
      setError('Timpul de preparare trebuie să fie între 1 și 1440 minute.');
      return;
    }

    const invalidIngredient = data.ingredients.some(
      (ingredient) =>
        !ingredient.name ||
        !ingredient.unit ||
        !Number.isFinite(ingredient.quantity) ||
        ingredient.quantity < 0.001 ||
        ingredient.quantity > 1000000
    );

    if (!data.ingredients.length || invalidIngredient) {
      setError('Completează corect toate ingredientele.');
      return;
    }

    if (!data.steps.length || data.steps.some((step) => !step)) {
      setError('Completează toți pașii de preparare.');
      return;
    }

    if (tags.length > 15 || tags.some((tag) => tag.length > 40)) {
      setError(
        'Poți introduce maximum 15 etichete de cel mult 40 de caractere.'
      );

      return;
    }

    setSubmitting(true);

    try {
      await onSubmit(data, imageSelection);  
      } catch (err) {
      setError(
        err.response?.data?.message ||
        'Rețeta nu a putut fi salvată. Încearcă din nou.'
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>

      <fieldset
        disabled={submitting}
        className="min-w-0 space-y-6"
      >

        {/* Informații generale */}
        <section className="content-panel p-6 sm:p-8">

          <div className="mb-6 flex items-center gap-3">
            <div className="grid h-12 w-12 place-items-center
                            rounded-2xl bg-brand-light text-brand">
              <BookOpen size={24} />
            </div>

            <div>
              <h2 className="font-display text-2xl
                             font-semibold text-ink">
                Informații generale
              </h2>
              <p className="text-sm text-muted">
                Detaliile principale ale rețetei.
              </p>
            </div>
          </div>

          <div className="space-y-5">

            <div>
              <label
                htmlFor="title"
                className="mb-2 block text-sm font-semibold text-ink"
              >
                Titlul rețetei *
              </label>

              <input
                id="title"
                name="title"
                value={form.title}
                onChange={handleChange}
                placeholder="Ex: Paste cu roșii și busuioc"
                minLength={2}
                maxLength={120}
                required
                className="form-input w-full"
              />
            </div>

            <div>
              <label
                htmlFor="description"
                className="mb-2 block text-sm font-semibold text-ink"
              >
                Descriere
              </label>

              <textarea
                id="description"
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Povestește-ne puțin despre rețeta ta..."
                rows={4}
                maxLength={2000}
                className="form-input w-full resize-y"
              />
            </div>

            <div className="grid gap-5 sm:grid-cols-2">

              <div>
                <label
                  htmlFor="servings"
                  className="mb-2 block text-sm font-semibold text-ink"
                >
                  Număr de porții *
                </label>

                <input
                  id="servings"
                  name="servings"
                  type="number"
                  min={1}
                  max={100}
                  step={1}
                  value={form.servings}
                  onChange={handleChange}
                  required
                  className="form-input w-full"
                />
              </div>

              <div>
                <label
                  htmlFor="prepTime"
                  className="mb-2 block text-sm font-semibold text-ink"
                >
                  Timp de preparare (minute) *
                </label>

                <input
                  id="prepTime"
                  name="prepTime"
                  type="number"
                  min={1}
                  max={1440}
                  step={1}
                  value={form.prepTime}
                  onChange={handleChange}
                  required
                  className="form-input w-full"
                />
              </div>

            </div>
          </div>
        </section>
          <RecipeImageField
  currentImage={initialRecipe?.imageUrl || ''}
  selection={imageSelection}
  onChange={setImageSelection}
/>
        {/* Ingrediente */}
        <section className="content-panel p-6 sm:p-8">

          <div className="mb-6 flex items-center gap-3">

            <div className="grid h-12 w-12 place-items-center
                            rounded-2xl bg-brand-light text-brand">
              <Carrot size={24} />
            </div>

            <div>
              <h2 className="font-display text-2xl
                             font-semibold text-ink">
                Ingrediente
              </h2>

              <p className="text-sm text-muted">
                Adaugă ingredientele și cantitățile necesare.
              </p>
            </div>

          </div>

          <div className="space-y-4">

            {form.ingredients.map((ingredient, index) => (

              <div
                key={index}
                className="grid grid-cols-2 gap-3 rounded-2xl
                           border border-line bg-cream p-4
                           sm:grid-cols-[minmax(0,2fr)_1fr_1fr_auto]
                           sm:items-end"
              >

                <div className="col-span-2 sm:col-span-1">

                  <label
                    htmlFor={`ingredient-name-${index}`}
                    className="mb-2 block text-xs font-semibold text-muted"
                  >
                    Ingredient {index + 1}
                  </label>

                  <input
                    id={`ingredient-name-${index}`}
                    value={ingredient.name}
                    onChange={(event) =>
                      updateIngredient(
                        index,
                        'name',
                        event.target.value
                      )
                    }
                    placeholder="Ex: Făină"
                    maxLength={100}
                    required
                    className="form-input w-full"
                  />

                </div>

                <div>

                  <label
                    htmlFor={`ingredient-quantity-${index}`}
                    className="mb-2 block text-xs font-semibold text-muted"
                  >
                    Cantitate
                  </label>

                  <input
                    id={`ingredient-quantity-${index}`}
                    type="number"
                    min={0.001}
                    max={1000000}
                    step="any"
                    value={ingredient.quantity}
                    onChange={(event) =>
                      updateIngredient(
                        index,
                        'quantity',
                        event.target.value
                      )
                    }
                    placeholder="200"
                    required
                    className="form-input w-full"
                  />

                </div>

                <div>

                  <label
                    htmlFor={`ingredient-unit-${index}`}
                    className="mb-2 block text-xs font-semibold text-muted"
                  >
                    Unitate
                  </label>

                  <input
                    id={`ingredient-unit-${index}`}
                    value={ingredient.unit}
                    onChange={(event) =>
                      updateIngredient(
                        index,
                        'unit',
                        event.target.value
                      )
                    }
                    placeholder="g, ml, buc"
                    maxLength={30}
                    required
                    className="form-input w-full"
                  />

                </div>

                <button
                  type="button"
                  disabled={form.ingredients.length === 1}
                  onClick={() => removeIngredient(index)}
                  aria-label={`Elimină ingredientul ${index + 1}`}
                  className="col-span-2 flex h-12 items-center
                             justify-center gap-2 rounded-xl
                             border border-red-100 bg-surface
                             text-red-600 transition hover:bg-red-50
                             disabled:cursor-not-allowed
                             disabled:opacity-30 sm:col-span-1
                             sm:w-12"
                >
                  <Trash2 size={18} />
                  <span className="text-sm sm:hidden">
                    Elimină
                  </span>
                </button>

              </div>

            ))}

          </div>

          <button
            type="button"
            onClick={addIngredient}
            disabled={form.ingredients.length >= 100}
            className="mt-5 inline-flex items-center gap-2
                       rounded-xl border border-dashed
                       border-brand px-4 py-3 text-sm
                       font-semibold text-brand
                       hover:bg-brand-light disabled:opacity-40"
          >
            <Plus size={19} />
            Adaugă ingredient
          </button>

        </section>

        {/* Mod de preparare */}
        <section className="content-panel p-6 sm:p-8">

          <div className="mb-6 flex items-center gap-3">

            <div className="grid h-12 w-12 place-items-center
                            rounded-2xl bg-brand-light text-brand">
              <ListOrdered size={24} />
            </div>

            <div>
              <h2 className="font-display text-2xl
                             font-semibold text-ink">
                Mod de preparare
              </h2>

              <p className="text-sm text-muted">
                Descrie prepararea pas cu pas.
              </p>
            </div>

          </div>

          <div className="space-y-4">

            {form.steps.map((step, index) => (

              <div
                key={index}
                className="flex items-start gap-3 sm:gap-4"
              >

                <span className="grid h-10 w-10 shrink-0
                                 place-items-center rounded-xl
                                 bg-brand-light font-bold
                                 text-brand">
                  {index + 1}
                </span>

                <div className="min-w-0 flex-1">

                  <label
                    htmlFor={`step-${index}`}
                    className="sr-only"
                  >
                    Pasul {index + 1}
                  </label>

                  <textarea
                    id={`step-${index}`}
                    value={step}
                    onChange={(event) =>
                      updateStep(index, event.target.value)
                    }
                    placeholder={`Descrie pasul ${index + 1}...`}
                    rows={3}
                    maxLength={2000}
                    required
                    className="form-input w-full resize-y"
                  />

                </div>

                <button
                  type="button"
                  onClick={() => removeStep(index)}
                  disabled={form.steps.length === 1}
                  aria-label={`Elimină pasul ${index + 1}`}
                  className="grid h-10 w-10 shrink-0
                             place-items-center rounded-xl
                             text-red-600 hover:bg-red-50
                             disabled:opacity-30"
                >
                  <Trash2 size={18} />
                </button>

              </div>
            ))}

          </div>

          <button
            type="button"
            onClick={addStep}
            disabled={form.steps.length >= 100}
            className="mt-5 inline-flex items-center gap-2
                       rounded-xl border border-dashed
                       border-brand px-4 py-3 text-sm
                       font-semibold text-brand
                       hover:bg-brand-light disabled:opacity-40"
          >
            <Plus size={19} />
            Adaugă pas
          </button>

        </section>

        {/* Etichete */}
        <section className="content-panel p-6 sm:p-8">

          <div className="mb-6 flex items-center gap-3">

            <div className="grid h-12 w-12 place-items-center
                            rounded-2xl bg-brand-light text-brand">
              <Tags size={24} />
            </div>

            <div>
              <h2 className="font-display text-2xl
                             font-semibold text-ink">
                Etichete
              </h2>

              <p className="text-sm text-muted">
                Ajută utilizatorii să descopere rețeta.
              </p>
            </div>

          </div>

          <label
            htmlFor="tags"
            className="mb-2 block text-sm font-semibold text-ink"
          >
            Etichete separate prin virgulă
          </label>

          <input
            id="tags"
            name="tags"
            value={form.tags}
            onChange={handleChange}
            placeholder="vegetarian, rapid, italian"
            className="form-input w-full"
          />

          <div className="mt-3 flex flex-wrap gap-2">

            {[
              ...new Set(
                form.tags
                  .split(',')
                  .map((tag) => tag.trim().toLowerCase())
                  .filter(Boolean)
              )
            ].map((tag) => (
              <span key={tag} className="recipe-tag">
                {tag}
              </span>
            ))}

          </div>

        </section>

        {/* Erori */}
        {error && (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-xl
                       border border-red-200 bg-red-50
                       p-4 text-sm text-red-700"
          >
            <AlertCircle size={21} className="shrink-0" />
            <p>{error}</p>
          </div>
        )}

        {/* Acțiuni */}
        <div className="flex flex-col-reverse gap-3
                        sm:flex-row sm:justify-end">

          {submitting ? (
            <span className="btn-secondary text-center opacity-50">
              Anulează
            </span>
          ) : (
            <Link
              to="/my-recipes"
              className="btn-secondary text-center"
            >
              Anulează
            </Link>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="btn-primary flex items-center
                       justify-center gap-2 disabled:opacity-60"
          >
            {submitting ? (
              <>
                <LoaderCircle
                  size={20}
                  className="animate-spin"
                />
                Se salvează...
              </>
            ) : (
              <>
                <Save size={20} />
                {submitLabel}
              </>
            )}
          </button>

        </div>

      </fieldset>
    </form>
  );
}

export default RecipeForm;