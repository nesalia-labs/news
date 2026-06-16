CREATE TYPE "public"."idea_status" AS ENUM('draft', 'approved', 'published', 'discarded');--> statement-breakpoint
CREATE TABLE "ideas" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "ideas_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"title" varchar(256) NOT NULL,
	"source_url" text NOT NULL,
	"source_name" text NOT NULL,
	"summary" text NOT NULL,
	"hooks" text[] DEFAULT '{}' NOT NULL,
	"tags" text[] DEFAULT '{}' NOT NULL,
	"x_post" text NOT NULL,
	"linkedin_post" text NOT NULL,
	"image_brief" text NOT NULL,
	"image_url" text,
	"status" "idea_status" DEFAULT 'draft' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp,
	"deleted_at" timestamp,
	"published_at" timestamp
);
--> statement-breakpoint
CREATE INDEX "ideas_deleted_at_idx" ON "ideas" USING btree ("deleted_at");--> statement-breakpoint
CREATE INDEX "ideas_status_idx" ON "ideas" USING btree ("status");--> statement-breakpoint
CREATE INDEX "ideas_created_at_idx" ON "ideas" USING btree ("created_at");