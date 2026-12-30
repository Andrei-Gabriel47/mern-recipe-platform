import {
  describe,
  it,
  expect
} from 'vitest';

import {
  render,
  screen
} from '@testing-library/react';

import userEvent from '@testing-library/user-event';

import RecipeIngredients
  from '../components/RecipeIngredients';

import ThemeToggle
  from '../components/ThemeToggle';

const recipe = {
  _id: 'recipe-test',

  title: 'Reteta de test',

  servings: 2,

  ingredients: [
    {
      name: 'Faina',
      quantity: 200,
      unit: 'g'
    }
  ]
};

// ============================================
// SCALAREA INGREDIENTELOR
// ============================================

describe('Frontend - Scalarea ingredientelor', () => {

  it('afiseaza cantitatea initiala a ingredientului', () => {
    const { container } = render(
      <RecipeIngredients recipe={recipe} />
    );

    expect(
      screen.getByText('Faina')
    ).toBeInTheDocument();

    expect(container.textContent)
      .toMatch(/200\s*g/);
  });

  it('mareste cantitatea cand creste numarul de portii', async () => {
    const user = userEvent.setup();

    const { container } = render(
      <RecipeIngredients recipe={recipe} />
    );

    const increaseButton = screen.getByRole(
      'button',
      {
        name: /crește numărul de porții/i
      }
    );

    await user.click(increaseButton);

    // 200 g / 2 portii * 3 portii = 300 g
    expect(container.textContent)
      .toMatch(/300\s*g/);
  });

  it('reduce cantitatea cand scade numarul de portii', async () => {
    const user = userEvent.setup();

    const { container } = render(
      <RecipeIngredients recipe={recipe} />
    );

    const decreaseButton = screen.getByRole(
      'button',
      {
        name: /scade numărul de porții/i
      }
    );

    await user.click(decreaseButton);

    // 200 g / 2 portii * 1 portie = 100 g
    expect(container.textContent)
      .toMatch(/100\s*g/);
  });

  it('permite bifarea unui ingredient pregatit', async () => {
    const user = userEvent.setup();

    render(
      <RecipeIngredients recipe={recipe} />
    );

    const checkbox = screen.getByRole('checkbox');

    expect(checkbox).not.toBeChecked();

    await user.click(checkbox);

    expect(checkbox).toBeChecked();
  });

});

// ============================================
// TEMA LUMINOASA SI INTUNECATA
// ============================================

describe('Frontend - Tema aplicatiei', () => {

  it('activeaza tema intunecata', async () => {
    const user = userEvent.setup();

    localStorage.setItem(
      'recipehub_theme',
      'light'
    );

    render(<ThemeToggle />);

    const button = screen.getByRole('button', {
      name: /activează tema întunecată/i
    });

    await user.click(button);

    expect(
      localStorage.getItem('recipehub_theme')
    ).toBe('dark');

    expect(
      document.documentElement.dataset.theme
    ).toBe('dark');
  });

  it('permite revenirea la tema luminoasa', async () => {
    const user = userEvent.setup();

    localStorage.setItem(
      'recipehub_theme',
      'dark'
    );

    render(<ThemeToggle />);

    const button = screen.getByRole('button', {
      name: /activează tema luminoasă/i
    });

    await user.click(button);

    expect(
      localStorage.getItem('recipehub_theme')
    ).toBe('light');

    expect(
      document.documentElement.dataset.theme
    ).toBe('light');
  });

});