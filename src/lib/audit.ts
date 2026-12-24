// Activity log: one row per thing worth tracking. Server only.
import "server-only";
import { db, schema } from "@/db";
import { clientIp } from "@/lib/auth/client-ip";

export type Actor = { id: string; username: string; role: "admin" | "customer" } | "system";

export type AuditInput = {
  actor: Actor;
  action: string;
  summary: string;
  target?: { type: "user" | "site" | "order" | "settings" | "session"; id: string };
  meta?: Record<string, unknown>;
};

/**
 * Write one activity-log row. It never throws: if the log can't be written, the action
 * itself has already happened and must not fail because of it.
 */
export async function logEvent({ actor, action, summary, target, meta }: AuditInput): Promise<void> {
  try {
    const who = actor === "system" ? null : actor;
    const ip = actor === "system" ? null : await clientIp().catch(() => null);
    await db.insert(schema.auditEvents).values({
      actorId: who?.id ?? null,
      actorLabel: who?.username ?? "system",
      actorRole: who?.role ?? "system",
      action,
      summary: summary.slice(0, 300),
      targetType: target?.type ?? null,
      targetId: target?.id ?? null,
      meta: meta ?? null,
      ip,
    });
  } catch (e) {
    console.error("[audit] could not write event", action, e);
  }
}

/** Every action the log knows, grouped for the activity filter. */
export const AUDIT_GROUPS: Record<string, { label: string; prefix: string }> = {
  customer: { label: "Customers", prefix: "customer." },
  site: { label: "Websites & invitations", prefix: "site." },
  order: { label: "Payments", prefix: "order." },
  auth: { label: "Sign-ins", prefix: "auth." },
  settings: { label: "Settings", prefix: "settings." },
  session: { label: "Security", prefix: "session." },
};
