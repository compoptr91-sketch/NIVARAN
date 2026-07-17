import { drizzle } from 'drizzle-orm/postgres-js';
import { migrate } from 'drizzle-orm/postgres-js/migrator';
import postgres from 'postgres';
import { config } from '../config/env.js';

export async function runMigrations() {
  console.log('⏳ Running database migrations...');
  const sql = postgres(config.DATABASE_URL, { max: 1 });
  const db = drizzle(sql);

  try {
    await migrate(db, {
      migrationsFolder: './src/db/migrations',
    });
    console.log('✅ Migrations completed successfully!');
  } catch (error) {
    console.error('⚠️ Database migration skipped or failed (DB connection issue):', error);
  } finally {
    await sql.end();
  }
}

// Execute if run directly
runMigrations().catch((err) => {
  console.error(err);
  process.exit(1);
});
