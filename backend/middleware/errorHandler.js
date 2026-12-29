const errorHandler = (err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  // JSON invalid
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({
      success: false,
      message: 'Corpul cererii contine JSON invalid.'
    });
  }

  // Cerere prea mare
  if (err.type === 'entity.too.large') {
    return res.status(413).json({
      success: false,
      message: 'Corpul cererii este prea mare.'
    });
  }

  // Erori de validare Mongoose
  if (err.name === 'ValidationError') {
    return res.status(400).json({
      success: false,
      message: err.message
    });
  }

  // Identificator MongoDB invalid
  if (err.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: 'Identificator invalid.'
    });
  }

  // Document duplicat
  if (err.code === 11000) {
    return res.status(409).json({
      success: false,
      message: 'Inregistrarea exista deja.'
    });
  }

  const status = err.status || err.statusCode || 500;

  console.error(err.name, err.message);

  res.status(status).json({
    success: false,
    message: status >= 500
      ? 'Eroare interna a serverului.'
      : err.message
  });
};

module.exports = errorHandler;