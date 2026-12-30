export function normalizeText(value) {

  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/\s+/g, ' ');
}

const unitConversions = {

  g: { unit: 'g', factor: 1 },
  gram: { unit: 'g', factor: 1 },
  grame: { unit: 'g', factor: 1 },

  kg: { unit: 'g', factor: 1000 },
  kilogram: { unit: 'g', factor: 1000 },
  kilograme: { unit: 'g', factor: 1000 },

  ml: { unit: 'ml', factor: 1 },
  mililitru: { unit: 'ml', factor: 1 },
  mililitri: { unit: 'ml', factor: 1 },

  l: { unit: 'ml', factor: 1000 },
  litru: { unit: 'ml', factor: 1000 },
  litri: { unit: 'ml', factor: 1000 },

  buc: { unit: 'buc', factor: 1 },
  bucata: { unit: 'buc', factor: 1 },
  bucati: { unit: 'buc', factor: 1 },

  lingura: { unit: 'linguri', factor: 1 },
  linguri: { unit: 'linguri', factor: 1 },

  lingurita: { unit: 'lingurițe', factor: 1 },
  lingurite: { unit: 'lingurițe', factor: 1 },

  felie: { unit: 'felii', factor: 1 },
  felii: { unit: 'felii', factor: 1 }

};

function normalizeUnit(unit) {

  const normalized = normalizeText(unit)
    .replace(/\.$/, '');

  if (Object.hasOwn(unitConversions, normalized)) {
    return unitConversions[normalized];
  }

  return {
    unit: normalized,
    factor: 1
  };
}

// Construiește lista de cumpărături.
export function buildShoppingList(recipes) {

  const grouped = new Map();

  for (const recipe of recipes) {

    for (const ingredient of recipe.ingredients || []) {

      const name = normalizeText(ingredient.name);

      const quantity = Number(ingredient.quantity);

      if (
        !name ||
        !Number.isFinite(quantity) ||
        quantity <= 0
      ) {
        continue;
      }

      const { unit, factor } = normalizeUnit(
        ingredient.unit
      );

      const key = `${name}|${unit}`;

      const convertedQuantity = quantity * factor;

      if (grouped.has(key)) {

        const existing = grouped.get(key);

        existing.quantity += convertedQuantity;

      } else {

        grouped.set(key, {
          id: key,
          name: ingredient.name.trim(),
          quantity: convertedQuantity,
          unit
        });

      }
    }
  }

  return [...grouped.values()].sort(
    (a, b) => a.name.localeCompare(b.name, 'ro')
  );
}