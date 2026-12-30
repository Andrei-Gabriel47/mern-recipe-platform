const multer = require('multer');

const MAX_FILE_SIZE = 2 * 1024 * 1024;

const allowedTypes = [
  'image/jpeg',
  'image/png',
  'image/webp'
];

function createError(message, statusCode) {
  const error = new Error(message);

  error.statusCode = statusCode;
  error.status = statusCode;

  return error;
}

const upload = multer({

  storage: multer.memoryStorage(),

  limits: {
    fileSize: MAX_FILE_SIZE,
    files: 1,
    fields: 1,
    fieldSize: 1024 * 1024,
    parts: 3
  },

  fileFilter: (req, file, callback) => {
    if (!allowedTypes.includes(file.mimetype)) {
      return callback(
        createError(
          'Sunt acceptate doar imaginile JPEG, PNG și WebP.',
          400
        )
      );
    }

    callback(null, true);
  }

}).single('image');

function uploadRecipeImage(req, res, next) {

  // Cererile JSON existente continuă să funcționeze.
  if (!req.is('multipart/form-data')) {
    return next();
  }

  upload(req, res, (error) => {

    if (!error) {
      return next();
    }

    if (error instanceof multer.MulterError) {

      if (error.code === 'LIMIT_FILE_SIZE') {
        return next(
          createError(
            'Imaginea nu poate depăși 2 MB.',
            413
          )
        );
      }

      return next(
        createError(
          'Cererea de încărcare a imaginii este invalidă.',
          400
        )
      );
    }

    if (error.statusCode) {
      return next(error);
    }

    return next(
      createError(
        'Datele multipart sunt invalide.',
        400
      )
    );
  });
}

module.exports = uploadRecipeImage;