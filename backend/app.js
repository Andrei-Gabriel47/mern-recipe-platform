const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const morgan = require('morgan');
const mongoose = require('mongoose');

// Rutele aplicatiei
const recipeRoutes = require('./routes/recipes');
const authRoutes = require('./routes/auth');
const favoriteRoutes = require('./routes/favorites');

// Middleware pentru erori
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');

const app = express();

// Configurare CORS
const allowedOrigins = (
  process.env.CORS_ORIGIN || 'http://localhost:5173'
)
  .split(',')
  .map(origin => origin.trim());

// Middleware
app.use(helmet());

app.use(cors({
  origin: allowedOrigins
}));

app.use(compression());

app.use(express.json({
  limit: '1mb'
}));

if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// Informatii despre API
app.get('/api', (req, res) => {

  res.json({
    success: true,
    message: 'RecipeHub API',
    version: '1.0.0',
    endpoints: {
      recipes: '/api/recipes',
      recipeDetails: '/api/recipes/:id',
      tags: '/api/recipes/tags',
      health: '/api/health'
    }
  });
});

// Verificarea starii serverului si a bazei de date
app.get('/api/health', (req, res) => {

  const isConnected = mongoose.connection.readyState === 1;

  res.status(isConnected ? 200 : 503).json({
    success: isConnected,
    message: isConnected
      ? 'Serverul functioneaza corect.'
      : 'Baza de date nu este disponibila.',
    database: isConnected
      ? 'connected'
      : 'disconnected',
    timestamp: new Date().toISOString()
  });
});

// Rutele
app.use('/api/recipes', recipeRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/favorites', favoriteRoutes);

// Tratarea rutelor inexistente
app.use(notFound);

// Middleware centralizat pentru erori
app.use(errorHandler);

module.exports = app;