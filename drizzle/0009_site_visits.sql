CREATE TABLE "site_visit_days" (
	"site_id" uuid NOT NULL,
	"day" date NOT NULL,
	"views" integer DEFAULT 0 NOT NULL,
	"visitors" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "site_visit_days_site_id_day_pk" PRIMARY KEY("site_id","day")
);
--> statement-breakpoint
CREATE TABLE "site_visitors_seen" (
	"site_id" uuid NOT NULL,
	"day" date NOT NULL,
	"hash" text NOT NULL,
	"views" integer DEFAULT 1 NOT NULL,
	CONSTRAINT "site_visitors_seen_site_id_day_hash_pk" PRIMARY KEY("site_id","day","hash")
);
--> statement-breakpoint
ALTER TABLE "site_visit_days" ADD CONSTRAINT "site_visit_days_site_id_sites_id_fk" FOREIGN KEY ("site_id") REFERENCES "public"."sites"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "site_visitors_seen" ADD CONSTRAINT "site_visitors_seen_site_id_sites_id_fk" FOREIGN KEY ("site_id") REFERENCES "public"."sites"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "site_visitors_seen_day_idx" ON "site_visitors_seen" USING btree ("day");