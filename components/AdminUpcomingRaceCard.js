import { adminText } from "@/lib/admin-text";
import { getCircuitAsset, getCircuitFlagAsset } from "@/lib/circuit-assets";
import { getFeaturedRace } from "@/lib/f1-calendar";

export function AdminUpcomingRaceCard() {
  const race = getFeaturedRace();

  if (!race) {
    return null;
  }

  const circuitImage = getCircuitAsset(race.trackName);
  const circuitFlag = getCircuitFlagAsset(race.trackName);

  return (
    <section className="panel admin-race-panel">
      <div className="panel-header admin-panel-header">
        <h2>{adminText.page.upcomingRaceTitle}</h2>
      </div>

      <div className="panel-body admin-race-body">
        <div className="admin-race-hero">
          <div className="admin-race-visual" aria-hidden="true">
            {circuitImage ? (
              <img className="admin-race-track" src={circuitImage} alt="" aria-hidden="true" />
            ) : circuitFlag ? (
              <img className="admin-race-flag" src={circuitFlag} alt="" aria-hidden="true" />
            ) : (
              <span className="admin-race-visual-fallback">{race.round}</span>
            )}
          </div>

          <div className="admin-race-copy">
            <p className="admin-race-label">
              {race.isThisWeek
                ? adminText.page.upcomingRaceThisWeekLabel
                : adminText.page.upcomingRaceNextLabel}
            </p>
            <h3 className="admin-race-title">
              {circuitFlag ? <img className="race-title-flag" src={circuitFlag} alt="" aria-hidden="true" /> : null}
              {race.circuitName}
            </h3>
            <p className="admin-race-subtitle">
              {adminText.page.upcomingRaceRoundLabel.replace("{round}", String(race.round))}
              {" · "}
              {race.dateLabel}
            </p>
          </div>
        </div>

        <ol className="race-sessions">
          {race.sessions.map((session) => (
            <li key={session.type} className={`race-session${session.type === "race" ? " is-race" : ""}`}>
              <span className="race-session-name">{adminText.raceSessions[session.type]}</span>
              <time className="race-session-time" dateTime={session.startsAt}>
                {session.time}
              </time>
              <span className="race-session-day">{session.day}</span>
            </li>
          ))}
        </ol>
        <p className="race-sessions-note">{adminText.page.upcomingRaceTimeNote}</p>
      </div>
    </section>
  );
}
