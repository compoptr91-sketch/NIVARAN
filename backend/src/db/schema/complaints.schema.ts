import { pgTable, serial, integer, varchar, text, date, time, real, timestamp } from 'drizzle-orm/pg-core';
import { users } from './users.schema.js';

export const complaints = pgTable('complaints', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').references(() => users.id, { onDelete: 'set null' }),
  title: varchar('title', { length: 12 }).notNull(),
  complainantName: varchar('complainant_name', { length: 255 }).notNull(),
  complainantMobile: varchar('complainant_mobile', { length: 20 }).notNull(),
  complainantAddress: text('complainant_address').notNull(),
  incidentDate: date('incident_date', { mode: 'string' }).notNull(),
  incidentTime: varchar('incident_time', { length: 50 }).notNull(), // using varchar to avoid strict time parsing issues
  district: varchar('district', { length: 100 }).notNull(),
  policeStation: varchar('police_station', { length: 100 }).notNull(),
  location: varchar('location', { length: 255 }).notNull(),
  accusedName: varchar('accused_name', { length: 255 }).notNull(),
  accusedDescription: text('accused_description').notNull(),
  accusedContact: varchar('accused_contact', { length: 100 }),
  description: text('description').notNull(),
  evidenceUrls: text('evidence_urls').array().notNull().default([]),
  ipcSections: text('ipc_sections').array().notNull().default([]),
  status: varchar('status', { length: 50 }).default('Draft').notNull(),
  assignedTo: varchar('assigned_to', { length: 100 }),
  category: varchar('category', { length: 100 }).notNull(),
  categoryConfidence: real('category_confidence').notNull(),
  priority: varchar('priority', { length: 50 }).default('Medium').notNull(),
  sentimentScore: real('sentiment_score').notNull(),
  duplicateClusterId: integer('duplicate_cluster_id'),
  // Department Enquiry Report fields
  departmentReport: text('department_report'),           // Written report text by the officer
  departmentFileUrls: text('department_file_urls').array().notNull().default([]), // Files uploaded by officer
  resolvedAt: timestamp('resolved_at'),                  // When the complaint was marked resolved
  reopenedAt: timestamp('reopened_at'),                  // When admin last reopened
  closedAt: timestamp('closed_at'),                      // When admin closed the complaint
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

