// Geeft de id's van de snelste tijd per circuit. Bij gelijke tijden telt de oudste.
export function getFastestIds(entries) {
  const fastestByTrack = new Map();

  for (const entry of entries) {
    const fastest = fastestByTrack.get(entry.track_name);
    const isFaster =
      !fastest ||
      entry.lap_time_ms < fastest.lap_time_ms ||
      (entry.lap_time_ms === fastest.lap_time_ms && new Date(entry.created_at) < new Date(fastest.created_at));

    if (isFaster) {
      fastestByTrack.set(entry.track_name, entry);
    }
  }

  return new Set([...fastestByTrack.values()].map((entry) => entry.id));
}
