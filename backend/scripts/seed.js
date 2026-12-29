require('dotenv').config();

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');

const connectDB = require('../config/db');
const User = require('../models/User');
const Recipe = require('../models/Recipe');
const Favorite = require('../models/Favorite');

// Retete demonstrative
const recipes = [

  {
    title: 'Clatite pufoase',
    description: 'Clatite simple, potrivite pentru micul dejun sau desert.',
    servings: 4,
    prepTime: 25,

    ingredients: [
      { name: 'Faina', quantity: 250, unit: 'g' },
      { name: 'Lapte', quantity: 500, unit: 'ml' },
      { name: 'Oua', quantity: 2, unit: 'buc' },
      { name: 'Zahar', quantity: 30, unit: 'g' }
    ],

    steps: [
      'Amestecati ouale cu zaharul.',
      'Adaugati laptele si faina treptat.',
      'Coaceti clatitele intr-o tigaie incinsa.',
      'Serviti cu dulceata sau fructe.'
    ],

    tags: ['desert', 'mic dejun', 'vegetarian']
  },

  {
    title: 'Paste cu sos de rosii',
    description: 'Paste cu sos de rosii, usturoi si busuioc.',
    servings: 2,
    prepTime: 30,

    ingredients: [
      { name: 'Paste', quantity: 250, unit: 'g' },
      { name: 'Rosii pasate', quantity: 300, unit: 'g' },
      { name: 'Usturoi', quantity: 2, unit: 'catei' },
      { name: 'Ulei de masline', quantity: 2, unit: 'linguri' }
    ],

    steps: [
      'Fierbeti pastele conform instructiunilor.',
      'Caliti usturoiul in ulei de masline.',
      'Adaugati rosiile si lasati sosul sa fiarba.',
      'Amestecati pastele cu sosul.'
    ],

    tags: ['pranz', 'cina', 'vegetarian']
  },

  {
    title: 'Salata greceasca',
    description: 'Salata proaspata cu legume, masline si branza feta.',
    servings: 2,
    prepTime: 15,

    ingredients: [
      { name: 'Rosii', quantity: 3, unit: 'buc' },
      { name: 'Castraveti', quantity: 2, unit: 'buc' },
      { name: 'Branza feta', quantity: 150, unit: 'g' },
      { name: 'Masline', quantity: 80, unit: 'g' }
    ],

    steps: [
      'Spalati si taiati legumele.',
      'Adaugati maslinele si branza feta.',
      'Amestecati ingredientele si serviti.'
    ],

    tags: ['salata', 'pranz', 'vegetarian', 'fara gluten']
  },

  {
    title: 'Pui la cuptor cu cartofi',
    description: 'O reteta clasica pentru masa de pranz.',
    servings: 4,
    prepTime: 60,

    ingredients: [
      { name: 'Pulpe de pui', quantity: 4, unit: 'buc' },
      { name: 'Cartofi', quantity: 800, unit: 'g' },
      { name: 'Ulei', quantity: 2, unit: 'linguri' },
      { name: 'Sare', quantity: 1, unit: 'lingurita' }
    ],

    steps: [
      'Curatati si taiati cartofii.',
      'Condimentati carnea si cartofii.',
      'Asezati ingredientele intr-o tava.',
      'Coaceti pana cand puiul este gatit complet.'
    ],

    tags: ['pranz', 'cina', 'carne', 'fara gluten']
  },

  {
    title: 'Supa crema de legume',
    description: 'Supa crema de legume, usor de preparat.',
    servings: 4,
    prepTime: 40,

    ingredients: [
      { name: 'Morcovi', quantity: 300, unit: 'g' },
      { name: 'Cartofi', quantity: 300, unit: 'g' },
      { name: 'Ceapa', quantity: 1, unit: 'buc' },
      { name: 'Apa', quantity: 1, unit: 'l' }
    ],

    steps: [
      'Curatati si taiati legumele.',
      'Fierbeti legumele pana se inmoaie.',
      'Pasati amestecul cu un blender.',
      'Condimentati dupa gust.'
    ],

    tags: ['supa', 'pranz', 'vegan', 'vegetarian', 'fara gluten']
  },

  {
    title: 'Briose cu ciocolata',
    description: 'Briose moi cu bucati de ciocolata.',
    servings: 8,
    prepTime: 35,

    ingredients: [
      { name: 'Faina', quantity: 200, unit: 'g' },
      { name: 'Zahar', quantity: 100, unit: 'g' },
      { name: 'Oua', quantity: 2, unit: 'buc' },
      { name: 'Lapte', quantity: 150, unit: 'ml' },
      { name: 'Ciocolata', quantity: 100, unit: 'g' }
    ],

    steps: [
      'Amestecati ingredientele uscate.',
      'Adaugati ouale si laptele.',
      'Incorporati ciocolata.',
      'Turnati compozitia in forme si coaceti.'
    ],

    tags: ['desert', 'vegetarian', 'ciocolata']
  }

];

const seedDatabase = async () => {
  try {
    await connectDB();

    // Initializarea colectiilor si a indexurilor
    await Promise.all([
      User.init(),
      Recipe.init(),
      Favorite.init()
    ]);

    // Cautarea utilizatorului demonstrativ
    let user = await User.findOne({
      email: 'demo@recipehub.example'
    });

    // Crearea utilizatorului daca nu exista
    if (!user) {
      const randomPassword = crypto.randomBytes(32).toString('hex');
      const passwordHash = await bcrypt.hash(randomPassword, 12);

      user = await User.create({
        name: 'RecipeHub Demo',
        email: 'demo@recipehub.example',
        passwordHash
      });

      console.log('Utilizator demonstrativ creat.');
    }

    let inserted = 0;
    let skipped = 0;

    // Adaugarea retetelor care nu exista deja
    for (const recipe of recipes) {

      const existing = await Recipe.findOne({
        title: recipe.title,
        author: user._id
      });

      if (existing) {
        skipped++;
        continue;
      }

      await Recipe.create({
        ...recipe,
        author: user._id,
        imageUrl: '',
        ratings: []
      });

      inserted++;
    }

    const usersCount = await User.countDocuments();
    const recipesCount = await Recipe.countDocuments();
    const favoritesCount = await Favorite.countDocuments();

    console.log('\nDate demonstrative introduse cu succes.');
    console.log(`Retete adaugate: ${inserted}`);
    console.log(`Retete deja existente: ${skipped}`);
    console.log(`Total utilizatori: ${usersCount}`);
    console.log(`Total retete: ${recipesCount}`);
    console.log(`Total favorite: ${favoritesCount}`);

  } catch (error) {
    console.error('Eroare la introducerea datelor:', error.message);
    process.exitCode = 1;

  } finally {
    await mongoose.disconnect();
  }
};

seedDatabase();