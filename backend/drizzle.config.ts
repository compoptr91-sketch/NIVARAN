import 'dotenv/config';
import { defineConfig } from 'drizzle-kit';
import { config } from './src/config/env.js';

console.log("DATABASE_URL =", config.DATABASE_URL);

export default defineConfig({
  schema: './src/db/schema/*',
  out: './src/db/migrations',
  dialect: 'postgresql',
  dbCredentials: {
    url: config.DATABASE_URL,
  },
});
