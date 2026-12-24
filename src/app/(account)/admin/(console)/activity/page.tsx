import type { Metadata } from "next";
import {
  ExportLink,
  Feed,
  Filters,
  PageHead,
  Pager,
  adminStyles as styles,
  num,
  pageNo,
  pick,
  str,
  type RawParams,
} from "@/features/admin";
import { listEventsPage, type EventFilter } from "@/features/admin/queries";
import { AUDIT_GROUPS } from "@/lib/audit";
import { requireAdmin } from "@/lib/auth/dal";

export const metadata: Metadata = { title: "Admin · Activity log" };

const GROUPS = ["", ...Object.keys(AUDIT_GROUPS)] as const;
const WHO = ["", "admin", "customer", "system"] as const;
const RANGES = ["", "1", "7", "30"] as const;

/** The audit trail: every admin action and the key things customers do. */
export default async function ActivityPage({ searchParams }: { searchParams: Promise<RawParams> }) {
  await requireAdmin();
  const sp = await searchParams;
  const f: EventFilter = { q: str(sp, "q"), group: pick(sp, "group", GROUPS, ""), who: pick(sp, "who", WHO, ""), range: pick(sp, "range", RANGES, ""), page: pageNo(sp) };
  const data = await listEventsPage(f);
  const params = { q: f.q, group: f.group, who: f.who, range: f.range };
  const filtered = f.q || f.group || f.who || f.range;

  return (
    <>
      <PageHead title="Activity log" sub="Who did what, and when: sign-ins, sign-ups, pages, payments and every admin change.">
        <ExportLink kind="activity" />
      </PageHead>

      <Filters
        action="/admin/activity"
        q={f.q}
        placeholder="Search text, User ID or IP address"
        selects={[
          { name: "group", label: "Kind", value: f.group, options: [{ value: "", label: "Everything" }, ...Object.entries(AUDIT_GROUPS).map(([value, g]) => ({ value, label: g.label }))] },
          { name: "who", label: "By", value: f.who, options: [{ value: "", label: "Anyone" }, { value: "admin", label: "Admins" }, { value: "customer", label: "Customers" }, { value: "system", label: "System" }] },
          { name: "range", label: "When", value: f.range, options: [{ value: "", label: "All time" }, { value: "1", label: "Last 24 hours" }, { value: "7", label: "Last 7 days" }, { value: "30", label: "Last 30 days" }] },
        ]}
      />
      <div className={styles.resultLine}><span>{num(data.total)} {data.total === 1 ? "event" : "events"}{filtered ? " match" : ""}</span></div>

      <section className={styles.panel} aria-label="Events">
        <Feed events={data.rows} />
      </section>
      <Pager path="/admin/activity" params={params} page={data.page} pages={data.pages} total={data.total} noun={["event", "events"]} />
      <p className={styles.note}>The log started when this console was added; earlier actions aren&apos;t in it. It never stores passwords or page content.</p>
    </>
  );
}
