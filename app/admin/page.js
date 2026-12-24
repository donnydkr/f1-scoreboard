import { redirect } from "next/navigation";
import Link from "next/link";
import { AdminClearDatabaseForm } from "@/components/AdminClearDatabaseForm";
import { AdminCsvImportForm } from "@/components/AdminCsvImportForm";
import { AdminShell } from "@/components/AdminShell";
import { getDeploymentStatus } from "@/lib/deployment-status";
import { getAllLapTimes } from "@/db/queries/lap-times";
import { adminText } from "@/lib/admin-text";
import { canUseProtectedAdminArea } from "@/lib/auth";
import { formatDate, formatDateTime } from "@/lib/time";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

function buildAdminStats(entries) {
  const drivers = new Set(entries.map((entry) => entry.driver_name).filter(Boolean));
  const tracks = new Set(entries.map((entry) => entry.track_name).filter(Boolean));
  const latestEntry = entries[0] || null;

  return {
    totalRecords: entries.length,
    totalDrivers: drivers.size,
    totalTracks: tracks.size,
    latestEntry
  };
}

export default async function AdminPage() {
  const authState = await canUseProtectedAdminArea();

  if (!authState.isLoggedIn) {
    redirect("/admin/login");
  }

  if (authState.mustChangePassword) {
    redirect("/admin/password");
  }

  let lapTimes = [];
  let deploymentStatus = {
    state: "unavailable",
    branch: null,
    repo: null,
    currentCommit: null,
    latestCommit: null,
    latestMessage: null,
    builtAt: null
  };

  try {
    lapTimes = await getAllLapTimes();
  } catch {
    lapTimes = [];
  }

  deploymentStatus = await getDeploymentStatus();

  const stats = buildAdminStats(lapTimes);
  const summary = [
    [adminText.adminPage.totalRecordsLabel, stats.totalRecords],
    [adminText.adminPage.totalDriversLabel, stats.totalDrivers],
    [adminText.adminPage.totalTracksLabel, stats.totalTracks],
    [adminText.adminPage.lastUpdateLabel, stats.latestEntry ? formatDate(stats.latestEntry.created_at) : "-"]
  ];
  const versionRows = [
    [adminText.adminPage.updateBranchLabel, deploymentStatus.branch],
    [adminText.adminPage.updateCurrentCommitLabel, deploymentStatus.currentCommit],
    [adminText.adminPage.updateLatestCommitLabel, deploymentStatus.latestCommit],
    [adminText.adminPage.updateLatestMessageLabel, deploymentStatus.latestMessage],
    [adminText.adminPage.updateBuiltAtLabel, deploymentStatus.builtAt && formatDateTime(deploymentStatus.builtAt)]
  ].filter(([, value]) => value);

  return (
    <AdminShell title={adminText.shell.title}>
      <div className="admin-page-stack">
        <section className="stats-grid">
          {summary.map(([label, value]) => (
            <article key={label} className="stat-card">
              <p className="stat-label">{label}</p>
              <p className="stat-value">{value}</p>
            </article>
          ))}
        </section>

        <div className="admin-tools">
          <section className="panel">
            <div className="panel-header">
              <h2>{adminText.records.title}</h2>
            </div>
            <div className="panel-body admin-tool-body">
              <p className="subtle">{adminText.records.intro}</p>
              <div className="admin-tool-buttons">
                <Link href="/admin/records" className="primary-button">
                  {adminText.adminPage.recordsOpenButton}
                </Link>
                <a href="/api/admin/export" className="ghost-button" download>
                  {adminText.database.exportNow}
                </a>
              </div>
              <p className="subtle">{adminText.database.exportHint}</p>
            </div>
          </section>

          <section className="panel">
            <div className="panel-header">
              <h2>{adminText.import.title}</h2>
            </div>
            <div className="panel-body admin-tool-body">
              <p className="subtle">{adminText.import.intro}</p>
              <AdminCsvImportForm />
            </div>
          </section>

          <section className="panel">
            <div className="panel-header">
              <h2>{adminText.adminPage.updateTitle}</h2>
            </div>
            <div className="panel-body admin-tool-body">
              <p className={`version-state version-state-${deploymentStatus.state}`}>
                {adminText.adminPage[`updateState_${deploymentStatus.state}`] || adminText.adminPage.updateState_unavailable}
              </p>
              <p className="subtle">
                {adminText.adminPage[`updateHint_${deploymentStatus.state}`] || adminText.adminPage.updateHint_unavailable}
              </p>
              {versionRows.length > 0 ? (
                <dl className="version-list">
                  {versionRows.map(([label, value]) => (
                    <div key={label}>
                      <dt>{label}</dt>
                      <dd>{value}</dd>
                    </div>
                  ))}
                </dl>
              ) : null}
              <p className="subtle">
                {adminText.notes.title} {adminText.notes.body}
              </p>
            </div>
          </section>

          <section className="panel danger-panel">
            <div className="panel-header">
              <h2>{adminText.clearDatabase.title}</h2>
            </div>
            <div className="panel-body admin-tool-body">
              <p className="subtle">{adminText.clearDatabase.intro}</p>
              <AdminClearDatabaseForm />
            </div>
          </section>
        </div>
      </div>
    </AdminShell>
  );
}
