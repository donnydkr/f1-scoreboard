"use client";

import { useMemo, useState } from "react";
import { RecentLapTimesList } from "@/components/RecentLapTimesList";
import { adminText } from "@/lib/admin-text";
import { getFastestIds } from "@/lib/fastest";

const VISIBLE_ENTRIES = 8;

// Verwacht de tijden met de nieuwste eerst, zoals getAllLapTimes ze geeft.
export function AdminTrackRecentList({ entries, isAdmin }) {
  const [selectedTrack, setSelectedTrack] = useState("");

  const tracks = useMemo(
    () =>
      [...new Set(entries.map((entry) => entry.track_name).filter(Boolean))].sort((left, right) =>
        left.localeCompare(right, "nl-NL")
      ),
    [entries]
  );
  const fastestIds = useMemo(() => getFastestIds(entries), [entries]);

  // Een circuit zonder tijden (bijv. na verwijderen) valt terug op alle circuits.
  const activeTrack = tracks.includes(selectedTrack) ? selectedTrack : "";
  const visibleEntries = entries
    .filter((entry) => !activeTrack || entry.track_name === activeTrack)
    .slice(0, VISIBLE_ENTRIES);

  return (
    <section className="panel recent-panel">
      <div className="panel-header recent-header">
        <h2>{adminText.page.recentTimesTitle}</h2>
        <div className="field">
          <select
            aria-label={adminText.trackList.filterLabel}
            value={activeTrack}
            onChange={(event) => setSelectedTrack(event.target.value)}
          >
            <option value="">{adminText.trackList.allTracks}</option>
            {tracks.map((track) => (
              <option key={track} value={track}>
                {track}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="panel-body recent-list">
        <RecentLapTimesList entries={visibleEntries} fastestIds={fastestIds} isAdmin={isAdmin} />
      </div>
    </section>
  );
}
