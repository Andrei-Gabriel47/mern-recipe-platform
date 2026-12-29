const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const User = require('../models/User');

async function requireAuth(req, res, next) {
  const authorization = req.headers.authorization;

  if (!authorization) {
    return res.status(401).json({
      success: false,
      message: 'Trebuie să fii autentificat.'
    });
  }

  const match = authorization.match(/^Bearer\s+(\S+)$/i);

  if (!match) {
    return res.status(401).json({
      success: false,
      message: 'Formatul tokenului este invalid.'
    });
  }

  const token = match[1];
  const secret = process.env.JWT_SECRET;

  if (!secret || secret.length < 32) {
    return next(
      new Error('JWT_SECRET nu este configurat corect.')
    );
  }

  let decoded;

  try {
    decoded = jwt.verify(token, secret, {
      algorithms: ['HS256']
    });
  } catch {
    return res.status(401).json({
      success: false,
      message: 'Token invalid sau expirat.'
    });
  }

  if (
    !decoded.sub ||
    !mongoose.isObjectIdOrHexString(decoded.sub)
  ) {
    return res.status(401).json({
      success: false,
      message: 'Token invalid.'
    });
  }

  try {
    const user = await User.findById(decoded.sub)
      .select('name email createdAt');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Utilizatorul nu mai există.'
      });
    }

    req.user = user;

    next();
  } catch (error) {
    next(error);
  }
}

module.exports = requireAuth;