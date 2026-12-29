const express = require('express');
const { rateLimit } = require('express-rate-limit');

const {
  registerUser,
  loginUser,
  publicUser
} = require('../services/authService');

const requireAuth = require('../middleware/authMiddleware');

const router = express.Router();

// Limitează încercările repetate de autentificare.
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Prea multe încercări. Încearcă din nou mai târziu.'
  }
});

// POST /api/auth/register
router.post('/register', authLimiter, async (req, res, next) => {
  try {
    const result = await registerUser(req.body);

    res.status(201).json({
      success: true,
      message: 'Contul a fost creat cu succes.',
      user: result.user,
      token: result.token
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/auth/login
router.post('/login', authLimiter, async (req, res, next) => {
  try {
    const result = await loginUser(req.body);

    res.status(200).json({
      success: true,
      message: 'Autentificare realizată cu succes.',
      user: result.user,
      token: result.token
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/auth/me
router.get('/me', requireAuth, (req, res) => {
  res.status(200).json({
    success: true,
    user: publicUser(req.user)
  });
});

module.exports = router;