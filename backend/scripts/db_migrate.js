const { pool } = require('../config/db');

const run = async () => {
  try {
    console.log('Running migrations...');
    // Add address to users if not exists
    await pool.query("ALTER TABLE users ADD COLUMN IF NOT EXISTS address VARCHAR(400);");
    // Add owner_id to stores if not exists
    await pool.query("ALTER TABLE stores ADD COLUMN IF NOT EXISTS owner_id INTEGER;");
    // Add foreign key in a safe way (attempt and ignore failure if exists)
    try {
      await pool.query("ALTER TABLE stores ADD CONSTRAINT stores_owner_fk FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE SET NULL;");
    } catch (e) {
      // constraint may already exist
    }
    // Ensure unique constraint exists on ratings by creating a unique index if not exists
    await pool.query("CREATE UNIQUE INDEX IF NOT EXISTS unique_user_store_rating_idx ON ratings (user_id, store_id);");
    console.log('Migrations complete');
    process.exit(0);
  } catch (err) {
    console.error('Migration failed', err);
    process.exit(1);
  }
};

run();
