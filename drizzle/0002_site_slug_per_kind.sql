ALTER TABLE "sites" DROP CONSTRAINT "sites_slug_unique";--> statement-breakpoint
CREATE UNIQUE INDEX "sites_kind_slug_unique" ON "sites" USING btree ("kind","slug");