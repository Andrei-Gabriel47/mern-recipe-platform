import {
  describe,
  it,
  expect,
  beforeAll,
  beforeEach,
  afterAll
} from 'vitest';

import request from 'supertest';
import mongoose from 'mongoose';
import dotenv from 'dotenv';

import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';

// Configurarea mediului de testare
dotenv.config({
  path: fileURLToPath(new URL('../.env', import.meta.url))
});

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'recipehub-secret-utilizat-doar-pentru-teste';
process.env.JWT_EXPIRES_IN = '1d';

// Importurile aplicației după configurarea mediului
const { default: app } = await import('../app.js');

const { default: User } = await import('../models/User.js');
const { default: Recipe } = await import('../models/Recipe.js');
const { default: Favorite } = await import('../models/Favorite.js');

// Bază de date temporară, diferită la fiecare execuție
const testDbName =
  `recipehub_test_${randomUUID().replace(/-/g, '').slice(0, 16)}`;

const mongoUri =
  process.env.MONGODB_TEST_URI ||
  process.env.MONGODB_URI;

const password = 'RecipeTest2026!';

let owner;
let otherUser;

let ownerToken;
let otherToken;

let recipeId;
let soupId;
let chickenId;

// Verificare suplimentară înaintea operațiilor de ștergere
function assertTestDatabase() {
  if (
    mongoose.connection.readyState !== 1 ||
    mongoose.connection.name !== testDbName ||
    !testDbName.startsWith('recipehub_test_')
  ) {
    throw new Error(
      'Operație refuzată: conexiunea nu este la baza de test.'
    );
  }
}

// Date utilizate pentru rețetele de test
function createRecipeData(overrides = {}) {
  return {
    title: 'Paste cu rosii',
    description: 'O reteta simpla si gustoasa.',
    servings: 2,
    prepTime: 25,

    ingredients: [
      {
        name: 'Paste',
        quantity: 200,
        unit: 'g'
      },
      {
        name: 'Rosii',
        quantity: 150,
        unit: 'g'
      }
    ],

    steps: [
      'Fierbe pastele.',
      'Pregateste sosul de rosii.',
      'Amesteca ingredientele.'
    ],

    tags: ['vegetarian'],

    ...overrides
  };
}

// Înaintea tuturor testelor
beforeAll(async () => {
  if (!mongoUri) {
    throw new Error(
      'Lipseste MONGODB_URI sau MONGODB_TEST_URI.'
    );
  }

  await mongoose.connect(mongoUri, {
    dbName: testDbName,
    serverSelectionTimeoutMS: 15000
  });

  assertTestDatabase();

  // Așteptăm crearea indexurilor MongoDB.
  await Promise.all([
    User.init(),
    Recipe.init(),
    Favorite.init()
  ]);

  const ownerResponse = await request(app)
    .post('/api/auth/register')
    .send({
      name: 'Autor Test',
      email: 'owner@example.com',
      password
    });

  expect(ownerResponse.status).toBe(201);

  ownerToken = ownerResponse.body.token;

  owner = await User.findOne({
    email: 'owner@example.com'
  });

  const otherResponse = await request(app)
    .post('/api/auth/register')
    .send({
      name: 'Utilizator Test',
      email: 'other@example.com',
      password
    });

  expect(otherResponse.status).toBe(201);

  otherToken = otherResponse.body.token;

  otherUser = await User.findOne({
    email: 'other@example.com'
  });

  expect(owner).toBeTruthy();
  expect(otherUser).toBeTruthy();
  expect(ownerToken).toBeTruthy();
  expect(otherToken).toBeTruthy();
});

// Refacem rețetele înaintea fiecărui test.
beforeEach(async () => {
  assertTestDatabase();

  await Favorite.deleteMany({});
  await Recipe.deleteMany({});

  const recipes = await Recipe.create([
    {
      ...createRecipeData(),
      author: owner._id
    },
    {
      ...createRecipeData({
        title: 'Supa de legume',
        prepTime: 15,
        tags: ['vegan', 'vegetarian'],
        ingredients: [
          {
            name: 'Morcovi',
            quantity: 200,
            unit: 'g'
          }
        ]
      }),
      author: owner._id
    },
    {
      ...createRecipeData({
        title: 'Pui la cuptor',
        prepTime: 60,
        tags: ['carne'],
        ingredients: [
          {
            name: 'Pui',
            quantity: 500,
            unit: 'g'
          }
        ]
      }),
      author: otherUser._id
    }
  ]);

  recipeId = recipes[0]._id.toString();
  soupId = recipes[1]._id.toString();
  chickenId = recipes[2]._id.toString();
});

// Ștergem exclusiv baza temporară creată pentru teste.
afterAll(async () => {
  try {
    if (
      mongoose.connection.readyState === 1 &&
      mongoose.connection.name === testDbName &&
      testDbName.startsWith('recipehub_test_')
    ) {
      if (mongoose.connection.name === testDbName) {
  const collections = Object.values(
    mongoose.connection.collections
  );

  for (const collection of collections) {
    await collection.deleteMany({});
  }
}
    }
  } finally {
    await mongoose.disconnect();
  }
});

// ============================================
// AUTENTIFICARE SI UTILIZATORI
// ============================================

describe('API - Autentificare', () => {

  it('inregistreaza un utilizator nou', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Utilizator Nou',
        email: 'new@example.com',
        password
      });

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.token).toBeTruthy();
    expect(response.body.user.email).toBe('new@example.com');
    expect(response.body.user.passwordHash).toBeUndefined();

    const savedUser = await User.findOne({
      email: 'new@example.com'
    }).select('+passwordHash');

    expect(savedUser.passwordHash).toBeTruthy();
    expect(savedUser.passwordHash).not.toBe(password);
  });

  it('respinge inregistrarea cu un email existent', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Duplicat',
        email: 'owner@example.com',
        password
      });

    expect(response.status).toBe(409);
    expect(response.body.success).toBe(false);
  });

  it('autentifica utilizatorul cu date corecte', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'owner@example.com',
        password
      });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.token).toBeTruthy();
  });

  it('respinge autentificarea cu parola incorecta', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'owner@example.com',
        password: 'ParolaGresita123!'
      });

    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
  });

  it('returneaza profilul utilizatorului autentificat', async () => {
    const response = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${ownerToken}`);

    expect(response.status).toBe(200);
    expect(response.body.user.email).toBe('owner@example.com');
  });

  it('respinge accesul la profil fara token', async () => {
    const response = await request(app)
      .get('/api/auth/me');

    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
  });

});

// ============================================
// CATALOGUL DE RETETE
// ============================================

describe('API - Catalogul de retete', () => {

  it('returneaza lista publica de retete', async () => {
    const response = await request(app)
      .get('/api/recipes');

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.recipes).toHaveLength(3);
  });

  it('permite cautarea retetelor dupa ingrediente', async () => {
    const response = await request(app)
      .get('/api/recipes')
      .query({
        search: 'morcovi'
      });

    expect(response.status).toBe(200);
    expect(response.body.recipes).toHaveLength(1);
    expect(response.body.recipes[0].title)
      .toBe('Supa de legume');
  });

  it('filtreaza retetele dupa preferinte alimentare', async () => {
    const response = await request(app)
      .get('/api/recipes')
      .query({
        diet: 'vegetarian'
      });

    expect(response.status).toBe(200);
    expect(response.body.recipes).toHaveLength(2);

    const ids = response.body.recipes.map(
      (recipe) => recipe._id
    );

    expect(ids).not.toContain(chickenId);
  });

  it('sorteaza retetele dupa timpul de preparare', async () => {
    const response = await request(app)
      .get('/api/recipes')
      .query({
        sort: 'prepTime'
      });

    expect(response.status).toBe(200);
    expect(response.body.recipes[0]._id).toBe(soupId);
  });

  it('returneaza rezultate paginate', async () => {
    const response = await request(app)
      .get('/api/recipes')
      .query({
        page: 1,
        limit: 2
      });

    expect(response.status).toBe(200);
    expect(response.body.recipes).toHaveLength(2);
    expect(response.body.total).toBe(3);
    expect(response.body.pagination.page).toBe(1);
    expect(response.body.pagination.totalPages).toBe(2);
    expect(response.body.pagination.hasNext).toBe(true);
  });

  it('respinge un numar de pagina invalid', async () => {
    const response = await request(app)
      .get('/api/recipes')
      .query({
        page: 0
      });

    expect(response.status).toBe(400);
  });

  it('returneaza detaliile unei retete existente', async () => {
    const response = await request(app)
      .get(`/api/recipes/${recipeId}`);

    expect(response.status).toBe(200);
    expect(response.body.recipe._id).toBe(recipeId);
    expect(response.body.recipe.ingredients).toHaveLength(2);
  });

  it('respinge identificatorii invalizi', async () => {
    const response = await request(app)
      .get('/api/recipes/id-invalid');

    expect(response.status).toBe(400);
  });

  it('returneaza 404 pentru o reteta inexistenta', async () => {
    const missingId = new mongoose.Types.ObjectId().toString();

    const response = await request(app)
      .get(`/api/recipes/${missingId}`);

    expect(response.status).toBe(404);
  });

});

// ============================================
// CREAREA, EDITAREA SI STERGEREA RETETELOR
// ============================================

describe('API - Gestionarea retetelor', () => {

  it('creeaza o reteta pentru un utilizator autentificat', async () => {
    const response = await request(app)
      .post('/api/recipes')
      .set('Authorization', `Bearer ${ownerToken}`)
      .send(createRecipeData({
        title: 'Reteta noua de test'
      }));

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.recipe.title)
      .toBe('Reteta noua de test');
  });

  it('respinge crearea unei retete fara autentificare', async () => {
    const response = await request(app)
      .post('/api/recipes')
      .send(createRecipeData());

    expect(response.status).toBe(401);
  });

  it('respinge reteta fara titlu, ingrediente si pasi', async () => {
    const response = await request(app)
      .post('/api/recipes')
      .set('Authorization', `Bearer ${ownerToken}`)
      .send(createRecipeData({
        title: '',
        ingredients: [],
        steps: []
      }));

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
  });

  it('returneaza numai retetele utilizatorului autentificat', async () => {
    const response = await request(app)
      .get('/api/recipes/mine')
      .set('Authorization', `Bearer ${ownerToken}`);

    expect(response.status).toBe(200);
    expect(response.body.recipes).toHaveLength(2);

    const ids = response.body.recipes.map(
      (recipe) => recipe._id
    );

    expect(ids).not.toContain(chickenId);
  });

  it('permite autorului sa editeze reteta', async () => {
    const response = await request(app)
      .put(`/api/recipes/${recipeId}`)
      .set('Authorization', `Bearer ${ownerToken}`)
      .send(createRecipeData({
        title: 'Paste cu sos de rosii'
      }));

    expect(response.status).toBe(200);
    expect(response.body.recipe.title)
      .toBe('Paste cu sos de rosii');
  });

  it('interzice editarea retetei altui utilizator', async () => {
    const response = await request(app)
      .put(`/api/recipes/${recipeId}`)
      .set('Authorization', `Bearer ${otherToken}`)
      .send(createRecipeData({
        title: 'Modificare nepermisa'
      }));

    expect(response.status).toBe(403);
  });

  it('interzice stergerea retetei altui utilizator', async () => {
    const response = await request(app)
      .delete(`/api/recipes/${recipeId}`)
      .set('Authorization', `Bearer ${otherToken}`);

    expect(response.status).toBe(403);
  });

  it('permite autorului sa stearga reteta', async () => {
    const response = await request(app)
      .delete(`/api/recipes/${recipeId}`)
      .set('Authorization', `Bearer ${ownerToken}`);

    expect(response.status).toBe(200);

    const deletedRecipe = await request(app)
      .get(`/api/recipes/${recipeId}`);

    expect(deletedRecipe.status).toBe(404);
  });

});

// ============================================
// IMAGINI
// ============================================

describe('API - Validarea imaginilor', () => {

  it('respinge imaginile cu un continut invalid', async () => {
    const response = await request(app)
      .post('/api/recipes')
      .set('Authorization', `Bearer ${ownerToken}`)
      .field('recipe', JSON.stringify(createRecipeData()))
      .attach('image', Buffer.from('not-an-image'), {
        filename: 'invalid.jpg',
        contentType: 'image/jpeg'
      });

    expect(response.status).toBe(400);
  });

  it('respinge imaginile mai mari de 2 MB', async () => {
    const largeImage = Buffer.alloc(
      2 * 1024 * 1024 + 1
    );

    const response = await request(app)
      .post('/api/recipes')
      .set('Authorization', `Bearer ${ownerToken}`)
      .field('recipe', JSON.stringify(createRecipeData()))
      .attach('image', largeImage, {
        filename: 'large.jpg',
        contentType: 'image/jpeg'
      });

    expect(response.status).toBe(413);
  });

});

// ============================================
// FAVORITE
// ============================================

describe('API - Favorite', () => {

  it('respinge accesul la favorite fara autentificare', async () => {
    const response = await request(app)
      .get('/api/favorites');

    expect(response.status).toBe(401);
  });

  it('salveaza o reteta in lista de favorite', async () => {
    const response = await request(app)
      .put(`/api/favorites/${recipeId}`)
      .set('Authorization', `Bearer ${otherToken}`);

    expect(response.status).toBe(201);
    expect(response.body.isFavorite).toBe(true);

    const favorites = await request(app)
      .get('/api/favorites')
      .set('Authorization', `Bearer ${otherToken}`);

    expect(favorites.status).toBe(200);
    expect(favorites.body.recipes).toHaveLength(1);
  });

  it('nu permite favorite duplicate', async () => {
    await request(app)
      .put(`/api/favorites/${recipeId}`)
      .set('Authorization', `Bearer ${otherToken}`);

    const response = await request(app)
      .put(`/api/favorites/${recipeId}`)
      .set('Authorization', `Bearer ${otherToken}`);

    expect(response.status).toBe(200);

    const count = await Favorite.countDocuments({
      user: otherUser._id,
      recipe: recipeId
    });

    expect(count).toBe(1);
  });

  it('elimina o reteta din lista de favorite', async () => {
    await request(app)
      .put(`/api/favorites/${recipeId}`)
      .set('Authorization', `Bearer ${otherToken}`);

    const response = await request(app)
      .delete(`/api/favorites/${recipeId}`)
      .set('Authorization', `Bearer ${otherToken}`);

    expect(response.status).toBe(200);

    const favorites = await request(app)
      .get('/api/favorites')
      .set('Authorization', `Bearer ${otherToken}`);

    expect(favorites.body.recipes).toHaveLength(0);
  });

});

// ============================================
// EVALUARI SI RECENZII
// ============================================

describe('API - Evaluari si recenzii', () => {

  it('permite adaugarea unei evaluari', async () => {
    const response = await request(app)
      .put(`/api/recipes/${recipeId}/reviews`)
      .set('Authorization', `Bearer ${otherToken}`)
      .send({
        score: 5,
        comment: 'Foarte gustoasa!'
      });

    expect(response.status).toBe(201);

    const reviews = await request(app)
      .get(`/api/recipes/${recipeId}/reviews`);

    expect(reviews.status).toBe(200);
    expect(reviews.body.ratingsCount).toBe(1);
    expect(reviews.body.averageRating).toBe(5);
  });

  it('actualizeaza evaluarea fara sa creeze duplicate', async () => {
    await request(app)
      .put(`/api/recipes/${recipeId}/reviews`)
      .set('Authorization', `Bearer ${otherToken}`)
      .send({
        score: 5,
        comment: 'Foarte buna!'
      });

    const response = await request(app)
      .put(`/api/recipes/${recipeId}/reviews`)
      .set('Authorization', `Bearer ${otherToken}`)
      .send({
        score: 4,
        comment: 'Am modificat evaluarea.'
      });

    expect(response.status).toBe(200);

    const reviews = await request(app)
      .get(`/api/recipes/${recipeId}/reviews`);

    expect(reviews.body.ratingsCount).toBe(1);
    expect(reviews.body.averageRating).toBe(4);
  });

  it('respinge evaluarile in afara intervalului permis', async () => {
    const response = await request(app)
      .put(`/api/recipes/${recipeId}/reviews`)
      .set('Authorization', `Bearer ${otherToken}`)
      .send({
        score: 6,
        comment: 'Evaluare invalida'
      });

    expect(response.status).toBe(400);
  });

  it('respinge evaluarile fara autentificare', async () => {
    const response = await request(app)
      .put(`/api/recipes/${recipeId}/reviews`)
      .send({
        score: 5,
        comment: 'Evaluare fara autentificare'
      });

    expect(response.status).toBe(401);
  });

});