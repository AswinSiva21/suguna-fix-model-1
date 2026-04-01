const db = require('./database');
const fs = require('fs');
const path = require('path');

const initializeDatabase = async () => {
  try {
    const schema = fs.readFileSync(
      path.join(__dirname, 'database-schema.sql'),
      'utf8'
    );

    const statements = schema
      .split(';')
      .filter(stmt => stmt.trim().length > 0);

    for (const statement of statements) {
      if (statement.trim()) {
        await db.query(statement);
      }
    }

    console.log('✅ Database schema initialized successfully');
  } catch (error) {
    console.error('❌ Database initialization error:', error.message);
    throw error;
  }
};

if (require.main === module) {
  initializeDatabase()
    .then(() => {
      console.log('Database setup complete');
      process.exit(0);
    })
    .catch(err => {
      console.error('Setup failed:', err);
      process.exit(1);
    });
}

module.exports = initializeDatabase;
