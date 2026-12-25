CREATE TABLE "exams" (
	"id" serial PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"title" text NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"semester" smallint,
	"chapter_slugs" jsonb NOT NULL,
	"mc_count" smallint NOT NULL,
	"tf_count" smallint NOT NULL,
	"sa_count" smallint NOT NULL,
	"duration_min" smallint NOT NULL,
	"order_index" smallint NOT NULL,
	CONSTRAINT "exams_slug_unique" UNIQUE("slug"),
	CONSTRAINT "exams_counts_ck" CHECK ("exams"."mc_count" >= 0 and "exams"."tf_count" >= 0 and "exams"."sa_count" >= 0)
);
--> statement-breakpoint
ALTER TABLE "attempts" ADD COLUMN "exam_id" integer;--> statement-breakpoint
ALTER TABLE "attempts" ADD CONSTRAINT "attempts_exam_id_exams_id_fk" FOREIGN KEY ("exam_id") REFERENCES "public"."exams"("id") ON DELETE set null ON UPDATE no action;