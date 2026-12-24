"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { DriverName } from "@/components/DriverName";
import { Icon } from "@/components/Icons";
import { LoginRequiredDialog } from "@/components/LoginRequiredDialog";
import { RainIndicator } from "@/components/RainIndicator";
import { adminText } from "@/lib/admin-text";
import { getCircuitAsset, getCircuitFlagAsset } from "@/lib/circuit-assets";
import { formatLapTime } from "@/lib/time";

async function readJsonSafely(response) {
  const contentType = response.headers.get("content-type") || "";
  const raw = await response.text();

  if (!raw || !contentType.includes("application/json")) {
    return null;
  }

  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function RecentLapTimesList({ entries, fastestIds, isAdmin }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");
  const [pendingId, setPendingId] = useState(null);
  const [entryToDelete, setEntryToDelete] = useState(null);
  const [isPending, startTransition] = useTransition();

  async function handleDelete(id) {
    setEntryToDelete(null);
    setError("");
    setFeedback("");
    setPendingId(id);

    const response = await fetch(`/api/lap-times/${id}`, {
      method: "DELETE"
    });

    const payload = await readJsonSafely(response);

    if (!response.ok) {
      setPendingId(null);
      setError(payload?.error || adminText.recentTimesList.deleteError);
      return;
    }

    setFeedback(adminText.recentTimesList.deleteSuccess);
    startTransition(() => {
      router.refresh();
    });
  }

  if (entries.length === 0) {
    return <p className="empty-state">{adminText.recentTimesList.emptyMessage}</p>;
  }

  return (
    <>
      {error ? <p className="form-error">{error}</p> : null}
      {feedback ? <p className="form-success">{feedback}</p> : null}
      <div className="recent-rows">
        {entries.map((entry) => {
          const deletingThisEntry = pendingId === entry.id;
          const isFastest = fastestIds.has(entry.id);
          const circuitSrc = getCircuitAsset(entry.track_name);
          const flagSrc = getCircuitFlagAsset(entry.track_name);

          return (
            <article key={entry.id} className="recent-row">
              {circuitSrc ? <img className="recent-circuit" src={circuitSrc} alt="" aria-hidden="true" /> : <span />}
              <div className="recent-info">
                <DriverName name={entry.driver_name} />
                <span className="recent-meta">
                  {flagSrc ? <img className="recent-flag" src={flagSrc} alt="" aria-hidden="true" /> : null}
                  {entry.track_name}
                </span>
              </div>
              <span className={`recent-time${isFastest ? " is-fastest" : ""}`}>
                {isFastest ? <span className="recent-fastest-label">{adminText.recentTimesList.fastest}</span> : null}
                <RainIndicator isWet={entry.is_wet} />
                {formatLapTime(entry.lap_time_ms)}
              </span>
              <button
                className="recent-delete"
                type="button"
                aria-label={`${adminText.recentTimesList.delete} ${formatLapTime(entry.lap_time_ms)} ${entry.driver_name}`}
                title={adminText.recentTimesList.delete}
                onClick={() => setEntryToDelete(entry)}
                disabled={deletingThisEntry || isPending}
              >
                <Icon name="trash" />
              </button>
            </article>
          );
        })}
      </div>
      {entryToDelete && !isAdmin ? <LoginRequiredDialog onCancel={() => setEntryToDelete(null)} /> : null}
      {entryToDelete && isAdmin ? (
        <ConfirmDialog
          title={adminText.recentTimesList.confirmDelete}
          message={`${formatLapTime(entryToDelete.lap_time_ms)} - ${entryToDelete.driver_name} - ${entryToDelete.track_name}`}
          confirmLabel={adminText.recentTimesList.delete}
          cancelLabel={adminText.recentTimesList.cancel}
          isDanger
          onConfirm={() => handleDelete(entryToDelete.id)}
          onCancel={() => setEntryToDelete(null)}
        />
      ) : null}
    </>
  );
}
