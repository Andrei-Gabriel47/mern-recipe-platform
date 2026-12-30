import {
  describe,
  it,
  expect
} from 'vitest';

import {
  buildShoppingList
} from '../utils/shoppingList';

function createRecipe(id, ingredients) {
  return {
    _id: id,
    title: `Reteta ${id}`,
    servings: 2,
    ingredients
  };
}

function getItems(recipes) {
  const result = buildShoppingList(recipes);

  return Array.isArray(result)
    ? result
    : result.items;
}

describe('Frontend - Lista de cumparaturi', () => {

  it('combina ingredientele identice din mai multe retete', () => {
    const recipes = [
      createRecipe('1', [
        {
          name: 'Faina',
          quantity: 200,
          unit: 'g'
        }
      ]),

      createRecipe('2', [
        {
          name: 'Faina',
          quantity: 300,
          unit: 'g'
        }
      ])
    ];

    const items = getItems(recipes);

    expect(items).toHaveLength(1);
    expect(Number(items[0].quantity)).toBe(500);
    expect(items[0].unit).toBe('g');
  });

  it('converteste kilogramele in grame si aduna cantitatile', () => {
    const recipes = [
      createRecipe('1', [
        {
          name: 'Faina',
          quantity: 1,
          unit: 'kg'
        }
      ]),

      createRecipe('2', [
        {
          name: 'Faina',
          quantity: 500,
          unit: 'g'
        }
      ])
    ];

    const items = getItems(recipes);

    expect(items).toHaveLength(1);

    // Rezultatul echivalent cu 1500 g.
    const quantityInGrams =
      items[0].unit === 'kg'
        ? Number(items[0].quantity) * 1000
        : Number(items[0].quantity);

    expect(quantityInGrams).toBe(1500);
  });

  it('normalizeaza numele ingredientelor', () => {
    const recipes = [
      createRecipe('1', [
        {
          name: 'Rosii',
          quantity: 100,
          unit: 'g'
        }
      ]),

      createRecipe('2', [
        {
          name: 'ROȘII',
          quantity: 200,
          unit: 'g'
        }
      ])
    ];

    const items = getItems(recipes);

    expect(items).toHaveLength(1);
    expect(Number(items[0].quantity)).toBe(300);
  });

  it('pastreaza separat ingredientele cu unitati incompatibile', () => {
    const recipes = [
      createRecipe('1', [
        {
          name: 'Lapte',
          quantity: 200,
          unit: 'ml'
        }
      ]),

      createRecipe('2', [
        {
          name: 'Lapte',
          quantity: 100,
          unit: 'g'
        }
      ])
    ];

    const items = getItems(recipes);

    expect(items).toHaveLength(2);
  });

  it('returneaza o lista goala cand nu exista retete', () => {
    const items = getItems([]);

    expect(items).toHaveLength(0);
  });

});