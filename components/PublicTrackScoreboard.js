"use client";

import { useEffect, useMemo, useState, useRef } from "react";
import { AppHeader } from "@/components/AppHeader";
import { CircuitRecordCelebration } from "@/components/CircuitRecordCelebration";
import { CircuitStrip } from "@/components/CircuitStrip";
import { DriverName } from "@/components/DriverName";
import { RainIndicator } from "@/components/RainIndicator";
import { SetupIndicator } from "@/components/SetupIndicator";
import { getCircuitAsset, getCircuitFlagAsset } from "@/lib/circuit-assets";
import { getCircuitFacts } from "@/lib/circuit-facts";
import { publicText } from "@/lib/public-text";
import { formatDate, formatLapTime } from "@/lib/time";

const ALL_TRACKS = publicText.scoreboard.allCircuits;

function sortByBestLap(entries) {
  return [...entries].sort((left, right) => {
    if (left.lap_time_ms !== right.lap_time_ms) {
      return left.lap_time_ms - right.lap_time_ms;
    }

    return new Date(left.created_at).getTime() - new Date(right.created_at).getTime();
  });
}

function getBestLapByTrack(entries) {
  const bestByTrack = new Map();

  for (const entry of entries) {
    if (!entry.track_name) {
      continue;
    }

    const currentBest = bestByTrack.get(entry.track_name);
    const entryCreatedAt = new Date(entry.created_at).getTime();
    const currentCreatedAt = currentBest ? new Date(currentBest.created_at).getTime() : null;

    if (
      !currentBest ||
      entry.lap_time_ms < currentBest.lap_time_ms ||
      (entry.lap_time_ms === currentBest.lap_time_ms && entryCreatedAt < currentCreatedAt)
    ) {
      bestByTrack.set(entry.track_name, entry);
    }
  }

  return bestByTrack;
}

function formatGap(ms) {
  return `+${(ms / 1000).toFixed(3)}`;
}

function getTopEntries(entries, trackName, limit) {
  return sortByBestLap(entries.filter((entry) => entry.track_name === trackName)).slice(0, limit);
}

function TrackRanking({ trackName, entries }) {
  const topEntries = getTopEntries(entries, trackName, 10);
  const bestLapTimeMs = topEntries[0]?.lap_time_ms;
  const circuitImage = getCircuitAsset(trackName);
  const circuitFlag = getCircuitFlagAsset(trackName);
  const facts = getCircuitFacts(trackName);

  return (
    <section className="ranking">
      <div className="ranking-circuit">
        <div className="ranking-circuit-name">
          <h2>{trackName}</h2>
          {facts ? (
            <p>
              {circuitFlag ? <img src={circuitFlag} alt="" aria-hidden="true" /> : null}
              {facts.country}
            </p>
          ) : null}
        </div>
        {circuitImage ? <img className="ranking-circuit-image" src={circuitImage} alt="" aria-hidden="true" /> : null}
        {facts ? (
          <dl className="circuit-facts">
            <div>
              <dt>{publicText.circuitFacts.firstGrandPrix}</dt>
              <dd>{facts.firstGrandPrix}</dd>
            </div>
            <div>
              <dt>{publicText.circuitFacts.length}</dt>
              <dd>{facts.lengthKm.toLocaleString("nl-NL", { minimumFractionDigits: 3 })} km</dd>
            </div>
            <div className="circuit-facts-record">
              <dt>{publicText.circuitFacts.lapRecord}</dt>
              <dd>{facts.lapRecord}</dd>
              <dd className="circuit-facts-driver">
                {facts.lapRecordDriver} ({facts.lapRecordYear})
              </dd>
            </div>
          </dl>
        ) : null}
      </div>

      {topEntries.length === 0 ? (
        <p className="empty-state">{publicText.scoreboard.emptyTopLaps}</p>
      ) : (
        <ol className="ranking-list">
          {topEntries.map((entry, index) => (
            <li key={entry.id} className={`ranking-row${index === 0 ? " ranking-row-best" : ""}`}>
              <span className="ranking-position">{index + 1}</span>
              <span className="ranking-driver">
                <DriverName name={entry.driver_name} />
              </span>
              <span className="ranking-details">
                <span className="ranking-setup">
                  {entry.setup ? (
                    <>
                      <SetupIndicator setup={entry.setup} />
                      <span className="ranking-setup-label">{entry.setup}</span>
                    </>
                  ) : null}
                </span>
                <span>{entry.seat}</span>
                <span>{formatDate(entry.session_date)}</span>
              </span>
              <span className="ranking-gap" style={{ animationDelay: `${index * 0.12}s` }}>
                {index > 0 ? formatGap(entry.lap_time_ms - bestLapTimeMs) : ""}
              </span>
              <span className="ranking-time">
                <RainIndicator isWet={entry.is_wet} size="large" />
                {formatLapTime(entry.lap_time_ms)}
              </span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

function CircuitOverview({ tracks, entries, onSelect }) {
  if (tracks.length === 0) {
    return <p className="empty-state">{publicText.scoreboard.emptyOverview}</p>;
  }

  return (
    <section className="circuit-overview">
      {tracks.map((track) => {
        const [best, ...others] = getTopEntries(entries, track, 3);
        const circuitImage = getCircuitAsset(track);
        const circuitFlag = getCircuitFlagAsset(track);

        return (
          <button key={track} className="circuit-card" type="button" onClick={() => onSelect(track)}>
            <span className="circuit-card-header">
              {circuitFlag ? <img className="circuit-strip-flag" src={circuitFlag} alt="" aria-hidden="true" /> : null}
              <span>{track}</span>
              {circuitImage ? <img className="circuit-strip-image" src={circuitImage} alt="" aria-hidden="true" /> : null}
            </span>
            <span className="circuit-card-best">
              {formatLapTime(best.lap_time_ms)}
              <RainIndicator isWet={best.is_wet} size="large" />
            </span>
            <span className="circuit-card-driver">
              <DriverName name={best.driver_name} />
            </span>
            {others.map((entry, index) => (
              <span key={entry.id} className="circuit-card-row">
                <span>{index + 2}</span>
                <span className="circuit-card-row-name">{entry.driver_name}</span>
                <span className="circuit-card-gap">{formatGap(entry.lap_time_ms - best.lap_time_ms)}</span>
              </span>
            ))}
          </button>
        );
      })}
    </section>
  );
}

export function PublicTrackScoreboard({ entries, initialSelectedTrack = null }) {
  const tracks = useMemo(() => {
    const uniqueTracks = [...new Set(entries.map((entry) => entry.track_name).filter(Boolean))];
    return [ALL_TRACKS, ...uniqueTracks.sort((left, right) => left.localeCompare(right, "nl-NL"))];
  }, [entries]);

  const [selectedTrack, setSelectedTrack] = useState(() => {
    if (initialSelectedTrack && initialSelectedTrack !== ALL_TRACKS) {
      return initialSelectedTrack;
    }

    return ALL_TRACKS;
  });

  const lastHandledTrackRef = useRef(initialSelectedTrack);
  const seenBestByTrackRef = useRef(new Map());
  const hasInitializedBestRef = useRef(false);
  const [celebrationRecord, setCelebrationRecord] = useState(null);

  useEffect(() => {
    // Schakel alleen automatisch als het actieve circuit op de server echt is veranderd
    // ten opzichte van de vorige keer dat we dit verwerkt hebben (bijv. door een nieuwe save).
    if (initialSelectedTrack !== lastHandledTrackRef.current) {
      if (initialSelectedTrack && tracks.includes(initialSelectedTrack)) {
        setSelectedTrack(initialSelectedTrack);
      }
      lastHandledTrackRef.current = initialSelectedTrack;
    }
  }, [initialSelectedTrack, tracks]);

  useEffect(() => {
    const currentBestByTrack = getBestLapByTrack(entries);
    const seenBestByTrack = seenBestByTrackRef.current;

    if (!hasInitializedBestRef.current) {
      currentBestByTrack.forEach((entry, trackName) => {
        seenBestByTrack.set(trackName, {
          id: entry.id,
          lapTimeMs: entry.lap_time_ms,
          driverName: entry.driver_name
        });
      });
      hasInitializedBestRef.current = true;
      return;
    }

    let newestRecord = null;

    currentBestByTrack.forEach((entry, trackName) => {
      const previousBest = seenBestByTrack.get(trackName);

      if (!previousBest || entry.lap_time_ms < previousBest.lapTimeMs) {
        newestRecord = {
          trackName: entry.track_name,
          driverName: entry.driver_name,
          lapTimeMs: entry.lap_time_ms,
          isWet: entry.is_wet,
          previousRecord: previousBest || null
        };
      }

      seenBestByTrack.set(trackName, {
        id: entry.id,
        lapTimeMs: entry.lap_time_ms,
        driverName: entry.driver_name
      });
    });

    if (newestRecord) {
      setCelebrationRecord(newestRecord);
    }
  }, [entries]);

  useEffect(() => {
    if (selectedTrack !== ALL_TRACKS && !tracks.includes(selectedTrack)) {
      setSelectedTrack(ALL_TRACKS);
    }
  }, [selectedTrack, tracks]);

  const visibleTracks = useMemo(
    () => tracks.filter((track) => track !== ALL_TRACKS),
    [tracks]
  );

  return (
    <>
      <AppHeader title={publicText.page.title} active="public" />

      <CircuitStrip tracks={tracks} selectedTrack={selectedTrack} onSelect={setSelectedTrack} />

      {selectedTrack === ALL_TRACKS ? (
        <CircuitOverview tracks={visibleTracks} entries={entries} onSelect={setSelectedTrack} />
      ) : (
        <TrackRanking trackName={selectedTrack} entries={entries} />
      )}

      <CircuitRecordCelebration record={celebrationRecord} onClose={() => setCelebrationRecord(null)} />
    </>
  );
}
