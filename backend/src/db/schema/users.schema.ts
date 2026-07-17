import { pgTable, serial, varchar, boolean, integer, timestamp } from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  email: varchar('email', { length: 255 }).unique().notNull(),
  passwordHash: varchar('password_hash', { length: 255 }).notNull(),
  role: varchar('role', { length: 50 }).default('USER').notNull(), // 'USER' | 'OFFICER' | 'ADMIN'
  department: varchar('department', { length: 100 }), // Only for OFFICER role: 'Cyber Cell' | 'SHO' | etc.
  verified: boolean('verified').default(false).notNull(),
  uploadLimit: integer('upload_limit').default(5).notNull(),
  searchLimit: integer('search_limit').default(10).notNull(),
  uploadsUsed: integer('uploads_used').default(0).notNull(),
  searchesUsed: integer('searches_used').default(0).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});
