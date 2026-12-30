const sharp = require('sharp');
const { randomUUID } = require('crypto');

const getCloudinary = require('../config/cloudinary');

function createError(message, statusCode) {
  const error = new Error(message);

  error.status = statusCode;
  error.statusCode = statusCode;

  return error;
}

// Verifică semnătura reală a fișierului.
function detectImageFormat(buffer) {

  if (
    buffer.length >= 3 &&
    buffer[0] === 0xff &&
    buffer[1] === 0xd8 &&
    buffer[2] === 0xff
  ) {
    return 'jpeg';
  }

  const pngSignature = Buffer.from([
    0x89, 0x50, 0x4e, 0x47,
    0x0d, 0x0a, 0x1a, 0x0a
  ]);

  if (
    buffer.length >= 8 &&
    buffer.subarray(0, 8).equals(pngSignature)
  ) {
    return 'png';
  }

  if (
    buffer.length >= 12 &&
    buffer.toString('ascii', 0, 4) === 'RIFF' &&
    buffer.toString('ascii', 8, 12) === 'WEBP'
  ) {
    return 'webp';
  }

  return null;
}

// Optimizează imaginea înainte de încărcare.
async function optimizeImage(file) {

  if (!file || !Buffer.isBuffer(file.buffer)) {
    throw createError('Imaginea este invalidă.', 400);
  }

  if (file.buffer.length > 2 * 1024 * 1024) {
    throw createError(
      'Imaginea nu poate depăși 2 MB.',
      413
    );
  }

  const format = detectImageFormat(file.buffer);

  if (!format || file.mimetype !== `image/${format}`) {
    throw createError(
      'Conținutul imaginii nu corespunde unui format acceptat.',
      400
    );
  }

  try {

    const image = sharp(file.buffer, {
      limitInputPixels: 24000000,
      failOn: 'warning'
    });

    const metadata = await image.metadata();

    if (
      metadata.format !== format ||
      (metadata.pages || 1) > 1
    ) {
      throw new Error('Invalid image format');
    }

    return await image
      .rotate()
      .resize({
        width: 1600,
        height: 1600,
        fit: 'inside',
        withoutEnlargement: true
      })
      .webp({
        quality: 82
      })
      .toBuffer();

  } catch {
    throw createError(
      'Imaginea este coruptă, animată sau are dimensiuni prea mari.',
      400
    );
  }
}

// Încarcă imaginea optimizată în Cloudinary.
async function uploadImage(file) {

  const optimizedBuffer = await optimizeImage(file);

  const cloudinary = getCloudinary();

  const publicId = `recipehub/recipes/${randomUUID()}`;

  try {

    const result = await new Promise((resolve, reject) => {

      const stream = cloudinary.uploader.upload_stream(
        {
          resource_type: 'image',
          public_id: publicId,
          overwrite: false,
          timeout: 60000
        },
        (error, result) => {

          if (error) {
            return reject(error);
          }

          resolve(result);
        }
      );

      stream.on('error', reject);

      stream.end(optimizedBuffer);

    });

    return {
      imageUrl: result.secure_url,
      imagePublicId: result.public_id
    };

  } catch {
    throw createError(
      'Imaginea nu a putut fi încărcată în Cloudinary.',
      502
    );
  }
}

// Șterge o imagine din Cloudinary.
async function deleteImage(publicId) {

  if (!publicId) {
    return;
  }

  const cloudinary = getCloudinary();

  await cloudinary.uploader.destroy(publicId, {
    resource_type: 'image',
    invalidate: true
  });
}

// Încearcă ștergerea fără a compromite operația MongoDB.
async function deleteImageSafely(publicId) {

  if (!publicId) {
    return;
  }

  try {
    await deleteImage(publicId);

  } catch {
    console.warn(
      `Nu s-a putut elimina imaginea Cloudinary: ${publicId}`
    );
  }
}

module.exports = {
  optimizeImage,
  uploadImage,
  deleteImage,
  deleteImageSafely
};