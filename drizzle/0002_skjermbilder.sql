CREATE TABLE "project_screenshots" (
	"project_id" uuid PRIMARY KEY NOT NULL,
	"image" "bytea" NOT NULL,
	"content_type" text NOT NULL,
	"taken_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "projects" ALTER COLUMN "ai_tools" SET DEFAULT '';--> statement-breakpoint
ALTER TABLE "projects" ALTER COLUMN "license" SET DEFAULT '';--> statement-breakpoint
ALTER TABLE "projects" ALTER COLUMN "personal_data" SET DEFAULT 'unknown';--> statement-breakpoint
ALTER TABLE "projects" ADD COLUMN "screenshot_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "project_screenshots" ADD CONSTRAINT "project_screenshots_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;