import { pgTable, serial, integer, timestamp, customType } from 'drizzle-orm/pg-core';
import { complaints } from './complaints.schema.js';
// Custom pgvector type for Drizzle
const pgVector = customType({
    dataType() {
        return 'vector(1536)';
    },
    toDriver(value) {
        return `[${value.join(',')}]`;
    },
    fromDriver(value) {
        if (typeof value === 'string') {
            // Postgres returns vectors as '[0.1,0.2,...]'
            return value.replace(/[\[\]]/g, '').split(',').map(Number);
        }
        return value;
    }
});
export const complaintEmbeddings = pgTable('complaint_embeddings', {
    id: serial('id').primaryKey(),
    complaintId: integer('complaint_id')
        .references(() => complaints.id, { onDelete: 'cascade' })
        .notNull(),
    embedding: pgVector('embedding').notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
});
