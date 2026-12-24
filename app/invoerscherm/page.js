import { AdminShell } from "@/components/AdminShell";
import { AdminUpcomingRaceCard } from "@/components/AdminUpcomingRaceCard";
import { AdminTrackRecentList } from "@/components/AdminTrackRecentList";
import { LapTimeForm } from "@/components/LapTimeForm";
import { adminText } from "@/lib/admin-text";
import { getDrivers } from "@/db/queries/drivers";
import { getAllLapTimes } from "@/db/queries/lap-times";

export const dynamic = "force-dynamic";

export default async function InvoerschermPage() {
  let drivers = [];
  let recentLapTimes = [];

  try {
    [drivers, recentLapTimes] = await Promise.all([
      getDrivers(),
      getAllLapTimes()
    ]);
  } catch {
    drivers = [];
    recentLapTimes = [];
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
              <LapTimeForm initialDrivers={drivers} />
            </div>
          </section>

          <AdminUpcomingRaceCard />
        </div>

        <AdminTrackRecentList entries={recentLapTimes} />
      </div>
    </AdminShell>
  );
}
