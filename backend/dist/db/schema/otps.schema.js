import { pgTable, serial, integer, varchar, timestamp } from 'drizzle-orm/pg-core';
import { users } from './users.schema.js';
export const otps = pgTable('otps', {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
        .references(() => users.id, { onDelete: 'cascade' })
        .notNull(),
    otpHash: varchar('otp_hash', { length: 255 }).notNull(),
    purpose: varchar('purpose', { length: 50 }).notNull(), // 'signup' | 'reset'
    expiresAt: timestamp('expires_at').notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
});
