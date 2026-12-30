const mongoose = require('mongoose');

// Schema unui ingredient
const ingredientSchema = new mongoose.Schema({

  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },

  quantity: {
    type: Number,
    required: true,
    validate: {
      validator: value => value > 0,
      message: 'Cantitatea trebuie sa fie pozitiva.'
    }
  },

  unit: {
    type: String,
    required: true,
    trim: true,
    maxlength: 30
  }

}, {
  _id: false
});

// Schema unei evaluari
const ratingSchema = new mongoose.Schema({

  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },

  score: {
    type: Number,
    required: true,
    min: 1,
    max: 5,
    validate: Number.isInteger
  },

  comment: {
    type: String,
    trim: true,
    maxlength: 1000,
    default: ''
  }

}, {
  timestamps: true
});

// Schema principala a retetei
const recipeSchema = new mongoose.Schema({

  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 150
  },

  description: {
    type: String,
    trim: true,
    maxlength: 2000,
    default: ''
  },

  servings: {
    type: Number,
    required: true,
    min: 1,
    max: 100,
    validate: Number.isInteger
  },

  prepTime: {
    type: Number,
    required: true,
    min: 1,
    max: 1440,
    validate: Number.isInteger
  },

  ingredients: {
    type: [ingredientSchema],
    required: true,
    validate: {
      validator: items => Array.isArray(items) && items.length > 0,
      message: 'Reteta trebuie sa contina cel putin un ingredient.'
    }
  },

  steps: {
    type: [{
      type: String,
      required: true,
      trim: true,
      maxlength: 2000
    }],
    required: true,
    validate: {
      validator: items => Array.isArray(items) && items.length > 0,
      message: 'Reteta trebuie sa contina cel putin un pas.'
    }
  },

  tags: {
    type: [{
      type: String,
      trim: true,
      lowercase: true,
      maxlength: 50
    }],
    default: []
  },

  imageUrl: {
    type: String,
    default: ''
  },

  imagePublicId: {
    type: String,
    default: ''
  },

  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },

  ratings: {
    type: [ratingSchema],
    default: []
  }

}, {
  timestamps: true
});

// Indexuri pentru interogarile frecvente
recipeSchema.index({ createdAt: -1 });
recipeSchema.index({ author: 1 });

module.exports = mongoose.models.Recipe || mongoose.model('Recipe', recipeSchema);