CREATE TABLE "complaints" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" integer,
	"title" varchar(12) NOT NULL,
	"complainant_name" varchar(255) NOT NULL,
	"complainant_mobile" varchar(20) NOT NULL,
	"complainant_address" text NOT NULL,
	"incident_date" date NOT NULL,
	"incident_time" varchar(50) NOT NULL,
	"district" varchar(100) NOT NULL,
	"police_station" varchar(100) NOT NULL,
	"location" varchar(255) NOT NULL,
	"accused_name" varchar(255) NOT NULL,
	"accused_description" text NOT NULL,
	"accused_contact" varchar(100),
	"description" text NOT NULL,
	"evidence_urls" text[] DEFAULT '{}' NOT NULL,
	"ipc_sections" text[] DEFAULT '{}' NOT NULL,
	"status" varchar(50) DEFAULT 'Draft' NOT NULL,
	"assigned_to" varchar(100),
	"category" varchar(100) NOT NULL,
	"category_confidence" real NOT NULL,
	"priority" varchar(50) DEFAULT 'Medium' NOT NULL,
	"sentiment_score" real NOT NULL,
	"duplicate_cluster_id" integer,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "complaint_embeddings" (
	"id" serial PRIMARY KEY NOT NULL,
	"complaint_id" integer NOT NULL,
	"embedding" vector(1536) NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "otps" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" integer NOT NULL,
	"otp_hash" varchar(255) NOT NULL,
	"purpose" varchar(50) NOT NULL,
	"expires_at" timestamp NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" varchar(255) NOT NULL,
	"email" varchar(255) NOT NULL,
	"password_hash" varchar(255) NOT NULL,
	"role" varchar(50) DEFAULT 'USER' NOT NULL,
	"verified" boolean DEFAULT false NOT NULL,
	"upload_limit" integer DEFAULT 5 NOT NULL,
	"search_limit" integer DEFAULT 10 NOT NULL,
	"uploads_used" integer DEFAULT 0 NOT NULL,
	"searches_used" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
ALTER TABLE "complaints" ADD CONSTRAINT "complaints_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "complaint_embeddings" ADD CONSTRAINT "complaint_embeddings_complaint_id_complaints_id_fk" FOREIGN KEY ("complaint_id") REFERENCES "public"."complaints"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "otps" ADD CONSTRAINT "otps_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;