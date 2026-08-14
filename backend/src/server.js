const app = require('./app');
const seedDatabase = require('./db/seed');

const PORT = process.env.PORT || 5000;

// Seed initial data if starting server directly
seedDatabase();

app.listen(PORT, () => {
  console.log(`TaskFlow Server running on http://localhost:${PORT}`);
});
