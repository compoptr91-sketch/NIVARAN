ALTER TABLE "complaints" ADD COLUMN "department_report" text;--> statement-breakpoint
ALTER TABLE "complaints" ADD COLUMN "department_file_urls" text[] DEFAULT '{}' NOT NULL;--> statement-breakpoint
ALTER TABLE "complaints" ADD COLUMN "resolved_at" timestamp;--> statement-breakpoint
ALTER TABLE "complaints" ADD COLUMN "reopened_at" timestamp;--> statement-breakpoint
ALTER TABLE "complaints" ADD COLUMN "closed_at" timestamp;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "department" varchar(100);