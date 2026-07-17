import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import { config } from '../config/env.js';

async function forceUpdate() {
  console.log('🚀 Running raw SQL ALTER TABLE commands...');
  const sql = postgres(config.DATABASE_URL, { max: 1 });
  const db = drizzle(sql);

  try {
    console.log('Creating "departments" table...');
    await sql`
      CREATE TABLE IF NOT EXISTS "departments" (
        "id" serial PRIMARY KEY NOT NULL,
        "name" varchar(100) NOT NULL UNIQUE,
        "email" varchar(255) NOT NULL UNIQUE,
        "password_hash" varchar(255) NOT NULL,
        "created_at" timestamp DEFAULT now() NOT NULL
      );
    `;

    console.log('Adding "department" to users (for legacy/citizen fallback)...');
    await sql`ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "department" varchar(100);`;

    console.log('Adding report fields to complaints...');
    await sql`ALTER TABLE "complaints" ADD COLUMN IF NOT EXISTS "department_report" text;`;
    await sql`ALTER TABLE "complaints" ADD COLUMN IF NOT EXISTS "department_file_urls" text[] DEFAULT '{}' NOT NULL;`;
    await sql`ALTER TABLE "complaints" ADD COLUMN IF NOT EXISTS "resolved_at" timestamp;`;
    await sql`ALTER TABLE "complaints" ADD COLUMN IF NOT EXISTS "reopened_at" timestamp;`;
    await sql`ALTER TABLE "complaints" ADD COLUMN IF NOT EXISTS "closed_at" timestamp;`;

    console.log('✅ Database updated successfully!');
  } catch (error) {
    console.error('⚠️ Failed to run raw SQL:', error);
  } finally {
    await sql.end();
  }
}

forceUpdate().catch(console.error);
