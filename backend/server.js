require('dotenv').config();

const app = require('./app');

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log('RecipeHub API v1');
  console.log(`Serverul ruleaza pe http://localhost:${PORT}`);
});