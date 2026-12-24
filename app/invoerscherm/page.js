import { AdminShell } from "@/components/AdminShell";
import { AdminUpcomingRaceCard } from "@/components/AdminUpcomingRaceCard";
import { AdminTrackRecentList } from "@/components/AdminTrackRecentList";
import { LapTimeForm } from "@/components/LapTimeForm";
import { adminText } from "@/lib/admin-text";
import { canUseProtectedAdminArea } from "@/lib/auth";
import { getDrivers } from "@/db/queries/drivers";
import { getAllLapTimes } from "@/db/queries/lap-times";

export const dynamic = "force-dynamic";

export default async function InvoerschermPage() {
  let drivers = [];
  let recentLapTimes = [];
  let isAdmin = false;

  try {
    [drivers, recentLapTimes, { isReady: isAdmin }] = await Promise.all([
      getDrivers(),
      getAllLapTimes(),
      canUseProtectedAdminArea()
    ]);
  } catch {
    drivers = [];
    recentLapTimes = [];
    isAdmin = false;
  }

  return (
    <AdminShell
      title={adminText.inputShell.title}
      active="input"
      showLogout={false}
    >
      <div className="admin-grid">
        <div className="admin-page-stack">
          <section className="panel admin-input-panel">
            <div className="panel-header">
              <h2>{adminText.page.newLapTitle}</h2>
              {adminText.page.newLapIntro ? (
                <p className="subtle">{adminText.page.newLapIntro}</p>
              ) : null}
            </div>
            <div className="panel-body">
              <LapTimeForm initialDrivers={drivers} isAdmin={isAdmin} />
            </div>
          </section>

          <AdminUpcomingRaceCard />
        </div>

        <AdminTrackRecentList entries={recentLapTimes} isAdmin={isAdmin} />
      </div>
    </AdminShell>
  );
}
