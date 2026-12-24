import { AdminShell } from "@/features/admin";
import { navCounts } from "@/features/admin/queries";
import { requireAdmin } from "@/lib/auth/dal";

/** Every admin page except sign-in: the console frame. Each page still checks the admin role itself. */
export default async function ConsoleLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  const counts = await navCounts();
  return <AdminShell user={admin} counts={counts}>{children}</AdminShell>;
}
