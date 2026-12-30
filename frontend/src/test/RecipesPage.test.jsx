import {
  describe,
  it,
  expect,
  beforeEach,
  vi
} from 'vitest';

import {
  render,
  screen,
  waitFor
} from '@testing-library/react';

import userEvent from '@testing-library/user-event';

import { MemoryRouter } from 'react-router-dom';

import RecipesPage from '../pages/RecipesPage';

// Simularea metodelor Axios
const axiosMock = vi.hoisted(() => ({
  get: vi.fn(),
  post: vi.fn(),
  put: vi.fn(),
  delete: vi.fn()
}));

vi.mock('axios', () => ({
  default: {
    create: vi.fn(() => ({
      get: axiosMock.get,
      post: axiosMock.post,
      put: axiosMock.put,
      delete: axiosMock.delete,

      interceptors: {
        request: {
          use: vi.fn(),
          eject: vi.fn()
        },
        response: {
          use: vi.fn(),
          eject: vi.fn()
        }
      }
    }))
  }
}));

// Simplificăm cardul pentru a testa separat catalogul,
// fără dependențe de autentificare și favorite.
vi.mock('../components/RecipeCard', () => ({
  default: ({ recipe }) => (
    <article>
      <h3>{recipe.title}</h3>
    </article>
  )
}));

const firstRecipe = {
  _id: 'recipe-1',
  title: 'Paste cu rosii',
  description: 'O reteta italiana.',
  servings: 2,
  prepTime: 25,
  tags: ['vegetarian'],
  imageUrl: '',
  averageRating: 4,
  ratingsCount: 2,
  favoritesCount: 3
};

const secondRecipe = {
  ...firstRecipe,
  _id: 'recipe-2',
  title: 'Supa de legume',
  prepTime: 15,
  tags: ['vegan']
};

function createCatalogResponse(page = 1) {
  return {
    data: {
      success: true,

      recipes: page === 1
        ? [firstRecipe]
        : [secondRecipe],

      total: 7,

      pagination: {
        page,
        limit: 6,
        totalPages: 2,
        hasPrevious: page > 1,
        hasNext: page < 2
      }
    }
  };
}

function renderPage() {
  return render(
    <MemoryRouter initialEntries={['/recipes']}>
      <RecipesPage />
    </MemoryRouter>
  );
}

function receivedRecipeRequest(expectedFilters) {
  return axiosMock.get.mock.calls.some(
    ([url, config]) => {
      if (url !== '/recipes') {
        return false;
      }

      const params = config?.params || {};

      return Object.entries(expectedFilters).every(
        ([key, value]) => (
          String(params[key]) === String(value)
        )
      );
    }
  );
}

beforeEach(() => {
  axiosMock.get.mockReset();

  axiosMock.get.mockImplementation(
    async (url, config = {}) => {

      if (url === '/recipes/tags') {
        return {
          data: {
            success: true,
            tags: ['vegetarian', 'vegan'],
            total: 2
          }
        };
      }

      if (url === '/recipes') {
        const page = Number(
          config.params?.page || 1
        );

        return createCatalogResponse(page);
      }

      throw new Error(
        `Endpoint neasteptat: ${url}`
      );
    }
  );
});

describe('Frontend - Catalogul de retete', () => {

  it('afiseaza retetele primite de la API', async () => {
    renderPage();

    expect(
      await screen.findByText('Paste cu rosii')
    ).toBeInTheDocument();

    expect(
      receivedRecipeRequest({
        page: 1
      })
    ).toBe(true);
  });

  it('trimite termenul de cautare catre API', async () => {
    const user = userEvent.setup();

    renderPage();

    await screen.findByText('Paste cu rosii');

    const input = screen.getByLabelText(
      /caută o rețetă/i
    );

    await user.clear(input);
    await user.type(input, 'paste');

    await user.click(
      screen.getByRole('button', {
        name: /aplică filtrele/i
      })
    );

    await waitFor(() => {
      expect(
        receivedRecipeRequest({
          search: 'paste',
          page: 1
        })
      ).toBe(true);
    });
  });

  it('trimite preferinta alimentara catre API', async () => {
    const user = userEvent.setup();

    renderPage();

    await screen.findByText('Paste cu rosii');

    await user.selectOptions(
      screen.getByLabelText(
        /preferințe alimentare/i
      ),
      'vegetarian'
    );

    await user.click(
      screen.getByRole('button', {
        name: /aplică filtrele/i
      })
    );

    await waitFor(() => {
      expect(
        receivedRecipeRequest({
          diet: 'vegetarian'
        })
      ).toBe(true);
    });
  });

  it('permite navigarea la urmatoarea pagina', async () => {
    const user = userEvent.setup();

    renderPage();

    await screen.findByText('Paste cu rosii');

    const nextButton = await screen.findByRole(
      'button',
      {
        name: /următor/i
      }
    );

    await user.click(nextButton);

    expect(
      await screen.findByText('Supa de legume')
    ).toBeInTheDocument();

    expect(
      receivedRecipeRequest({
        page: 2
      })
    ).toBe(true);
  });

  it('afiseaza corect o lista fara retete', async () => {
    axiosMock.get.mockImplementation(
      async (url) => {

        if (url === '/recipes/tags') {
          return {
            data: {
              success: true,
              tags: [],
              total: 0
            }
          };
        }

        return {
          data: {
            success: true,
            recipes: [],
            total: 0,

            pagination: {
              page: 1,
              limit: 6,
              totalPages: 1,
              hasPrevious: false,
              hasNext: false
            }
          }
        };
      }
    );

    renderPage();

    expect(
      await screen.findByText(
        /nu am găsit|nicio rețetă|nu există rețete/i
      )
    ).toBeInTheDocument();

    expect(
      screen.queryByText('Paste cu rosii')
    ).not.toBeInTheDocument();
  });

});