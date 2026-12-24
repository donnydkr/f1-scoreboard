import { redirect } from "next/navigation";
import Link from "next/link";
import { AdminDatabaseManager } from "@/components/AdminDatabaseManager";
import { AdminShell } from "@/components/AdminShell";
import { getAllLapTimes } from "@/db/queries/lap-times";
import { adminText } from "@/lib/admin-text";
import { canUseProtectedAdminArea } from "@/lib/auth";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export default async function AdminRecordsPage() {
  const authState = await canUseProtectedAdminArea();

  if (!authState.isLoggedIn) {
    redirect("/admin/login");
  }

  if (authState.mustChangePassword) {
    redirect("/admin/password");
  }

  let lapTimes = [];

  try {
    lapTimes = await getAllLapTimes();
  } catch {
    lapTimes = [];
  }

  return (
    <AdminShell
      title={adminText.records.title}
    >
      <div className="admin-page-stack">
        <section className="panel">
          <div className="panel-header recent-header">
            <h2>{adminText.records.panelTitle}</h2>
            <Link href="/admin" className="ghost-button">
              {adminText.records.backToAdmin}
            </Link>
          </div>
          <div className="panel-body">
            <AdminDatabaseManager entries={lapTimes} />
          </div>
        </section>
      </div>
    </AdminShell>
  );
}
