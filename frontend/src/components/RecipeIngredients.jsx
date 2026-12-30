import { useState } from 'react';

import {
  Carrot,
  Minus,
  Plus,
  RotateCcw,
  Users
} from 'lucide-react';

const quantityFormatter = new Intl.NumberFormat('ro-RO', {
  maximumFractionDigits: 3
});

function RecipeIngredients({ recipe }) {

  const originalServings = Math.max(
    1,
    Number(recipe.servings) || 1
  );

  const ingredients = recipe.ingredients || [];

  const [servings, setServings] = useState(
    originalServings
  );

  const [checked, setChecked] = useState(
    () => new Set()
  );

  const progress = ingredients.length
    ? checked.size / ingredients.length * 100
    : 0;

  function toggleIngredient(index) {

    setChecked((previous) => {

      const next = new Set(previous);

      if (next.has(index)) {
        next.delete(index);
      } else {
        next.add(index);
      }

      return next;
    });
  }

  function scaledQuantity(quantity) {

    const numericQuantity = Number(quantity);

    if (!Number.isFinite(numericQuantity)) {
      return quantity;
    }

    return quantityFormatter.format(
      numericQuantity * servings / originalServings
    );
  }

  return (
    <section className="content-panel p-6 sm:p-8">

      {/* Antet */}
      <div className="flex flex-wrap items-center
                      justify-between gap-4">

        <div className="flex items-center gap-3">

          <div className="grid h-12 w-12 place-items-center
                          rounded-2xl bg-brand-light text-brand">

            <Carrot size={25} />

          </div>

          <h2 className="font-display text-2xl
                         font-semibold text-ink">
            Ingrediente
          </h2>

        </div>

        <div className="flex items-center gap-2">

          <button
            type="button"
            disabled={servings <= 1}
            onClick={() =>
              setServings((previous) => previous - 1)
            }
            aria-label="Scade numărul de porții"
            className="grid h-10 w-10 place-items-center
                       rounded-xl border border-line text-brand
                       hover:bg-brand-light disabled:opacity-30"
          >
            <Minus size={19} />
          </button>

          <div
            aria-live="polite"
            className="flex items-center gap-2
                       px-2 text-sm font-semibold text-ink"
          >

            <Users size={17} className="text-brand" />

            {servings} {servings === 1 ? 'porție' : 'porții'}

          </div>

          <button
            type="button"
            disabled={servings >= 100}
            onClick={() =>
              setServings((previous) => previous + 1)
            }
            aria-label="Crește numărul de porții"
            className="grid h-10 w-10 place-items-center
                       rounded-xl border border-line text-brand
                       hover:bg-brand-light disabled:opacity-30"
          >
            <Plus size={19} />
          </button>

        </div>

      </div>

      {servings !== originalServings && (

        <div className="mt-5 flex flex-wrap
                        items-center justify-between gap-3
                        rounded-xl bg-brand-light p-3">

          <span className="text-sm text-ink">
            Cantități recalculate pentru {servings} porții.
          </span>

          <button
            type="button"
            onClick={() => setServings(originalServings)}
            className="inline-flex items-center gap-2
                       text-sm font-semibold text-brand"
          >
            <RotateCcw size={15} />
            Revino la original
          </button>

        </div>

      )}

      {/* Lista de ingrediente */}
      <div className="mt-6 space-y-2">

        {ingredients.map((ingredient, index) => (

          <label
            key={index}
            className={`flex cursor-pointer items-center
                        gap-3 rounded-xl p-3 transition ${
                          checked.has(index)
                            ? 'bg-brand-light/60 opacity-60'
                            : 'bg-cream hover:bg-brand-light/40'
                        }`}
          >

            <input
              type="checkbox"
              checked={checked.has(index)}
              onChange={() => toggleIngredient(index)}
              className="h-5 w-5 shrink-0 accent-brand"
            />

            <span className={`min-w-0 flex-1 text-sm
                              font-medium text-ink ${
                                checked.has(index)
                                  ? 'line-through'
                                  : ''
                              }`}>
              {ingredient.name}
            </span>

            <span className="text-right text-sm
                             font-semibold text-brand">

              {scaledQuantity(ingredient.quantity)}
              {' '}
              {ingredient.unit}

            </span>

          </label>

        ))}

      </div>

      {/* Progresul pentru ingrediente */}
      <div className="mt-6">

        <div className="mb-2 flex items-center
                        justify-between gap-2">

          <span className="text-xs text-muted">
            {checked.size}/{ingredients.length} ingrediente pregătite
          </span>

          <button
            type="button"
            onClick={() => setChecked(new Set())}
            className="text-xs font-semibold text-brand"
          >
            Resetează
          </button>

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
    </section>
  );
}

export default RecipeIngredients;