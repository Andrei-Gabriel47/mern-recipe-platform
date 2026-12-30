require('dotenv').config({
  path: require('path').join(__dirname, '../.env')
});

const fs = require('fs/promises');
const path = require('path');
const sharp = require('sharp');
const mongoose = require('mongoose');

const Recipe = require('../models/Recipe');
const User = require('../models/User');

const {
  uploadImage,
  deleteImageSafely
} = require('../services/imageService');

const publicDir = path.resolve(
  __dirname,
  '../../frontend/public'
);

const imageDir = path.join(publicDir, 'images');

const recipeImageDir = path.join(
  imageDir,
  'recipes'
);

const manualDir = path.join(
  __dirname,
  'demo-images'
);

const photos = [
  {
    title: 'Clatite pufoase',
    name: 'clatite',
    source: 'Pancake_stack.jpg',
    author: 'Shisma',
    license: 'CC BY 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/4.0/'
  },
  {
    title: 'Paste cu sos de rosii',
    name: 'paste',
    source: 'Spaghettata.JPG',
    author: 'Dr.Conati / Roberto De Martino',
    license: 'Domeniu public',
    licenseUrl: 'https://commons.wikimedia.org/wiki/File:Spaghettata.JPG'
  },
  {
    title: 'Salata greceasca',
    name: 'salata',
    source: 'Greek_salad_(5178297958).jpg',
    author: 'Geoff Peters',
    license: 'CC BY 2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/'
  },
  {
    title: 'Pui la cuptor cu cartofi',
    name: 'pui',
    source: 'Roasted_chicken_and_potatoes.JPG',
    author: 'Biso',
    license: 'CC BY 3.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/3.0/'
  },
  {
    title: 'Supa crema de legume',
    name: 'supa',
    source: 'Green_vegetable_soup.jpg',
    author: 'Tiia Monto',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/'
  },
  {
    title: 'Briose cu ciocolata',
    name: 'briose',
    source: 'Chocolate_muffins.jpg',
    author: 'Tamoghna chakraborty',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/'
  }
];

function normalizeText(text) {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

async function fileExists(filePath) {
  try {
    await fs.access(filePath);

    return true;
  } catch {
    return false;
  }
}

// Descarcă imaginea sau utilizează copia locală.
async function getPhoto(photo) {

  const manualPath = path.join(
    manualDir,
    `${photo.name}.jpg`
  );

  if (await fileExists(manualPath)) {
    return fs.readFile(manualPath);
  }

  const url =
    'https://commons.wikimedia.org/wiki/Special:FilePath/' +
    encodeURIComponent(photo.source) +
    '?width=1280';

  const response = await fetch(url, {
    headers: {
      'User-Agent':
        'RecipeHubStudentProject/1.0 (https://github.com/Andrei-Gabriel47/mern-recipe-platform)'
    },

    signal: AbortSignal.timeout(45000)
  });

  if (!response.ok) {
    throw new Error(`Descarcare esuata: HTTP ${response.status}`);
  }

  return Buffer.from(await response.arrayBuffer());
}

// Optimizează imaginile demonstrative și le salvează local.
async function preparePhotos() {

  await fs.mkdir(recipeImageDir, {
    recursive: true
  });

  await fs.mkdir(manualDir, {
    recursive: true
  });

  const prepared = [];

  for (const photo of photos) {

    const output = path.join(
      recipeImageDir,
      `${photo.name}.webp`
    );

    try {

      if (!(await fileExists(output))) {

        const rawImage = await getPhoto(photo);

        await sharp(rawImage, {
          limitInputPixels: 24000000
        })
          .rotate()
          .resize({
            width: 1280,
            height: 1280,
            fit: 'inside',
            withoutEnlargement: true
          })
          .webp({
            quality: 82
          })
          .toFile(output);

        console.log(`Imagine pregatita: ${photo.name}`);

      } else {
        console.log(`Imagine deja existenta: ${photo.name}`);
      }

      prepared.push(photo);

      // Evită efectuarea solicitărilor externe în rafală.
      await new Promise((resolve) =>
        setTimeout(resolve, 1200)
      );

    } catch (error) {

      console.error(
        `Eroare pentru ${photo.name}: ${error.message}`
      );

      console.log(
        `Descarca fotografia manual si salveaz-o ca:` +
        ` ${path.join(manualDir, `${photo.name}.jpg`)}`
      );

    }
  }

  // Folosim imaginea cu paste și pentru bannerul principal.
  const heroPath = path.join(imageDir, 'hero.webp');
  const pastaPath = path.join(recipeImageDir, 'paste.webp');

  if (
    !(await fileExists(heroPath)) &&
    await fileExists(pastaPath)
  ) {

    await fs.copyFile(pastaPath, heroPath);

    console.log('Imaginea hero a fost pregatita.');
  }

  return prepared;
}

// Încarcă imaginile în Cloudinary pentru rețetele demo.
async function attachCloudImages(prepared) {

  await mongoose.connect(process.env.MONGODB_URI);

  try {

    const demoUser = await User.findOne({
      email: 'demo@recipehub.example'
    });

    if (!demoUser) {
      console.log('Contul demonstrativ nu a fost gasit.');

      return;
    }

    const recipes = await Recipe.find({
      author: demoUser._id
    });

    for (const photo of prepared) {

      const recipe = recipes.find(
        (item) =>
          normalizeText(item.title) ===
          normalizeText(photo.title)
      );

      if (!recipe) {
        console.log(`Reteta demo lipseste: ${photo.title}`);

        continue;
      }

      if (recipe.imageUrl) {
        console.log(`Reteta are deja imagine: ${photo.title}`);

        continue;
      }

      const buffer = await fs.readFile(
        path.join(recipeImageDir, `${photo.name}.webp`)
      );

      const imageData = await uploadImage({
        buffer,
        mimetype: 'image/webp'
      });

      try {

        recipe.imageUrl = imageData.imageUrl;
        recipe.imagePublicId = imageData.imagePublicId;

        await recipe.save();

        console.log(`Imagine salvata in MongoDB: ${photo.title}`);

      } catch (error) {

        await deleteImageSafely(imageData.imagePublicId);

        throw error;
      }
    }

  } finally {
    await mongoose.disconnect();
  }
}

// Creează pagina publică de atribuire a fotografiilor.
async function writeCredits() {

  const items = photos.map((photo) => `

    <li>
      <strong>${photo.title}</strong><br>
      Autor: ${photo.author}<br>
      <a href="https://commons.wikimedia.org/wiki/File:${encodeURIComponent(photo.source)}">
        Fotografia originala
      </a>
      -
      <a href="${photo.licenseUrl}">
        ${photo.license}
      </a>
    </li>

  `).join('');

  const html = `<!DOCTYPE html>
<html lang="ro">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Credite imagini - RecipeHub</title>
  <style>
    body {
      max-width: 760px;
      margin: 40px auto;
      padding: 20px;
      background: #fcf9f5;
      color: #292421;
      font-family: system-ui, sans-serif;
      line-height: 1.7;
    }
    h1 { font-family: Georgia, serif; }
    a { color: #c65332; }
    li { margin-bottom: 20px; }
  </style>
</head>
<body>
  <a href="/">Inapoi la RecipeHub</a>
  <h1>Credite imagini</h1>
  <p>
    Fotografiile demonstrative provin din Wikimedia Commons.
    Imaginile au fost redimensionate si convertite in WebP.
    Variantele adaptate pastreaza licentele originale aplicabile.
  </p>

  <ul>${items}</ul>

  <p>
    Imaginea cu paste este utilizata si pentru bannerul principal.
  </p>
</body>
</html>`;

  await fs.writeFile(
    path.join(publicDir, 'image-credits.html'),
    html,
    'utf8'
  );
}

async function main() {

  const prepared = await preparePhotos();

  await writeCredits();

  if (process.argv.includes('--cloud')) {
    await attachCloudImages(prepared);
  }

  console.log(
    `Finalizat: ${prepared.length}/${photos.length} imagini pregatite.`
  );

  if (prepared.length !== photos.length) {
    process.exitCode = 1;
  }
}

main().catch((error) => {

  console.error(error.message);

  process.exitCode = 1;
});