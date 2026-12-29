const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const validator = require('validator');
const User = require('../models/User');

// Creează o eroare cu un cod HTTP asociat.
function createError(message, statusCode) {
  const error = new Error(message);

  error.statusCode = statusCode;
  error.status = statusCode;

  return error;
}

// Returnează doar informațiile publice ale utilizatorului.
function publicUser(user) {
  return {
    _id: user._id,
    name: user.name,
    email: user.email,
    createdAt: user.createdAt
  };
}

// Generează tokenul JWT.
function generateToken(userId) {
  const secret = process.env.JWT_SECRET;

  if (!secret || secret.length < 32) {
    throw new Error('JWT_SECRET nu este configurat corect.');
  }

  return jwt.sign(
    {},
    secret,
    {
      subject: String(userId),
      algorithm: 'HS256',
      expiresIn: process.env.JWT_EXPIRES_IN || '7d'
    }
  );
}

// Înregistrează un utilizator nou.
async function registerUser(data) {
  const { name, email, password } = data || {};

  if (
    typeof name !== 'string' ||
    typeof email !== 'string' ||
    typeof password !== 'string'
  ) {
    throw createError(
      'Numele, emailul și parola sunt obligatorii.',
      400
    );
  }

  const cleanName = name.trim();
  const cleanEmail = email.trim().toLowerCase();

  if (cleanName.length < 2 || cleanName.length > 80) {
    throw createError(
      'Numele trebuie să conțină între 2 și 80 de caractere.',
      400
    );
  }

  if (!validator.isEmail(cleanEmail)) {
    throw createError('Adresa de email nu este validă.', 400);
  }

  if (
    password.length < 8 ||
    Buffer.byteLength(password, 'utf8') > 72
  ) {
    throw createError(
      'Parola trebuie să aibă minimum 8 caractere și maximum 72 de octeți.',
      400
    );
  }

  const existingUser = await User.findOne({
    email: cleanEmail
  });

  if (existingUser) {
    throw createError(
      'Există deja un cont cu această adresă de email.',
      409
    );
  }

  const passwordHash = await bcrypt.hash(password, 12);

  let user;

  try {
    user = await User.create({
      name: cleanName,
      email: cleanEmail,
      passwordHash
    });
  } catch (error) {
    if (error.code === 11000) {
      throw createError(
        'Există deja un cont cu această adresă de email.',
        409
      );
    }

    throw error;
  }

  return {
    user: publicUser(user),
    token: generateToken(user._id)
  };
}

// Autentifică un utilizator existent.
async function loginUser(data) {
  const { email, password } = data || {};

  if (
    typeof email !== 'string' ||
    typeof password !== 'string' ||
    !email.trim() ||
    !password ||
    Buffer.byteLength(password, 'utf8') > 72
  ) {
    throw createError(
      'Emailul și parola trebuie să fie valide.',
      400
    );
  }

  const cleanEmail = email.trim().toLowerCase();

  if (!validator.isEmail(cleanEmail)) {
    throw createError('Adresa de email nu este validă.', 400);
  }

  const user = await User.findOne({
    email: cleanEmail
  }).select('+passwordHash');

  if (!user) {
    throw createError('Email sau parolă incorectă.', 401);
  }

  const passwordMatches = await bcrypt.compare(
    password,
    user.passwordHash
  );

  if (!passwordMatches) {
    throw createError('Email sau parolă incorectă.', 401);
  }

  return {
    user: publicUser(user),
    token: generateToken(user._id)
  };
}

module.exports = {
  registerUser,
  loginUser,
  publicUser
};