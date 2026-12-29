const notFound = (req, res) => {
  res.status(404).json({
    success: false,
    message: `Ruta ${req.method} ${req.originalUrl} nu exista.`
  });
};

module.exports = notFound;