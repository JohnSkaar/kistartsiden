CREATE TABLE "messages" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"sender_id" uuid NOT NULL,
	"recipient_id" uuid NOT NULL,
	"project_id" uuid,
	"body" text NOT NULL,
	"read_at" timestamp with time zone,
	"reported_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "username" text;--> statement-breakpoint
ALTER TABLE "messages" ADD CONSTRAINT "messages_sender_id_users_id_fk" FOREIGN KEY ("sender_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "messages" ADD CONSTRAINT "messages_recipient_id_users_id_fk" FOREIGN KEY ("recipient_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "messages" ADD CONSTRAINT "messages_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "messages_recipient_idx" ON "messages" USING btree ("recipient_id","created_at");--> statement-breakpoint
CREATE INDEX "messages_sender_idx" ON "messages" USING btree ("sender_id","created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "users_username_idx" ON "users" USING btree ("username");--> statement-breakpoint
-- Gi eksisterende brukere et anonymt brukernavn: initialer + løpenummer per initialpar.
WITH base AS (
	SELECT id, created_at,
		upper(translate(
			left(split_part(trim(name), ' ', 1), 1) || left(regexp_replace(trim(name), '^.*\s', ''), 1),
			'æøåÆØÅéèêëäöüáà', 'aoaAOAeeeeaouaa')) AS p
	FROM users WHERE username IS NULL
), norm AS (
	SELECT id, created_at, CASE WHEN p ~ '^[A-Z]{2}$' THEN p ELSE 'KI' END AS p FROM base
), num AS (
	SELECT id, p, row_number() OVER (PARTITION BY p ORDER BY created_at) AS n FROM norm
)
UPDATE users u SET username = num.p || '-' || lpad(num.n::text, 3, '0') FROM num WHERE u.id = num.id;
