"use client";

import { Fragment, useDeferredValue, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ConditionSlider } from "@/components/ConditionSlider";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { DriverName } from "@/components/DriverName";
import { Icon } from "@/components/Icons";
import { RainIndicator } from "@/components/RainIndicator";
import { SetupIndicator } from "@/components/SetupIndicator";
import { adminText } from "@/lib/admin-text";
import { circuitNames, getCircuitAsset, getCircuitFlagAsset } from "@/lib/circuit-assets";
import { getFastestIds } from "@/lib/fastest";
import { formatDate, formatLapTime } from "@/lib/time";

const setupOptions = [
  "Custom",
  "Maximum Downforce",
  "Increased Downforce",
  "Balanced",
  "Increased Top Speed",
  "Maximum Top Speed"
];

const seatOptions = ["Stoel 1", "Stoel 2"];

const PAGE_SIZE = 25;

// Houdt een oude waarde kiesbaar die niet meer in de vaste lijst staat.
function withCurrentValue(options, value) {
  return !value || options.includes(value) ? options : [value, ...options];
}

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

function toDateInputValue(value) {
  if (!value) {
    return "";
  }

  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}/.test(value)) {
    return value.slice(0, 10);
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return date.toISOString().slice(0, 10);
}

function createEditValues(entry) {
  return {
    driverName: entry.driver_name || "",
    trackName: entry.track_name || "",
    lapTime: formatLapTime(entry.lap_time_ms),
    setup: entry.setup || "Balanced",
    seat: entry.seat || "Stoel 1",
    isWet: Boolean(entry.is_wet),
    sessionDate: toDateInputValue(entry.session_date)
  };
}

export function AdminDatabaseManager({ entries }) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [trackFilter, setTrackFilter] = useState("all");
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");
  const [pendingId, setPendingId] = useState(null);
  const [entryToDelete, setEntryToDelete] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [editValues, setEditValues] = useState(null);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [isPending, startTransition] = useTransition();
  const deferredSearch = useDeferredValue(search);

  const tracks = useMemo(() => {
    return [...new Set(entries.map((entry) => entry.track_name).filter(Boolean))]
      .sort((left, right) => left.localeCompare(right, "nl-NL"));
  }, [entries]);

  const fastestIds = useMemo(() => getFastestIds(entries), [entries]);

  const filteredEntries = useMemo(() => {
    const query = deferredSearch.trim().toLowerCase();

    return entries.filter((entry) => {
      const matchesTrack = trackFilter === "all" || entry.track_name === trackFilter;
      const matchesQuery =
        !query ||
        entry.driver_name?.toLowerCase().includes(query) ||
        entry.track_name?.toLowerCase().includes(query) ||
        entry.seat?.toLowerCase().includes(query) ||
        entry.setup?.toLowerCase().includes(query);

      return matchesTrack && matchesQuery;
    });
  }, [deferredSearch, entries, trackFilter]);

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
      setError(payload?.error || adminText.database.deleteError);
      return;
    }

    setPendingId(null);
    setFeedback(adminText.database.deleteSuccess);
    startTransition(() => {
      router.refresh();
    });
  }

  function openEdit(entry) {
    setEditingId(entry.id);
    setEditValues(createEditValues(entry));
    setError("");
    setFeedback("");
  }

  function cancelEdit() {
    setEditingId(null);
    setEditValues(null);
    setError("");
  }

  function updateEditValue(event) {
    const { name, value } = event.target;
    setEditValues((current) => ({
      ...current,
      [name]: value
    }));
  }

  async function handleUpdateRecord(entry) {
    if (!editValues) {
      return;
    }

    setError("");
    setFeedback("");
    setPendingId(entry.id);

    const response = await fetch(`/api/lap-times/${entry.id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(editValues)
    });

    const payload = await readJsonSafely(response);

    if (!response.ok) {
      setPendingId(null);
      setError(payload?.error || adminText.api.lapTimeUpdateServerError);
      return;
    }

    setPendingId(null);
    setEditingId(null);
    setEditValues(null);
    setFeedback(adminText.database.updateSuccess);

    startTransition(() => {
      router.refresh();
    });
  }

  return (
    <div className="admin-database-panel">
      <div className="admin-database-toolbar">
        <label className="field">
          <span>{adminText.database.searchLabel}</span>
          <input
            type="search"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setVisibleCount(PAGE_SIZE);
            }}
            placeholder={adminText.database.searchPlaceholder}
          />
        </label>

        <label className="field">
          <span>{adminText.database.trackFilterLabel}</span>
          <select
            value={trackFilter}
            onChange={(event) => {
              setTrackFilter(event.target.value);
              setVisibleCount(PAGE_SIZE);
            }}
          >
            <option value="all">{adminText.database.allTracks}</option>
            {tracks.map((track) => (
              <option key={track} value={track}>
                {track}
              </option>
            ))}
          </select>
        </label>
      </div>

      {error ? <p className="form-error">{error}</p> : null}
      {feedback ? <p className="form-success">{feedback}</p> : null}

      <p className="subtle record-count">
        {adminText.database.resultsLabel.replace("{count}", String(filteredEntries.length))}
      </p>

      {filteredEntries.length === 0 ? (
        <p className="empty-state">{adminText.database.emptyMessage}</p>
      ) : (
        <div className="record-list">
          {filteredEntries.slice(0, visibleCount).map((entry) => {
            const isEditing = editingId === entry.id;
            const isBusy = pendingId === entry.id || isPending;
            const isFastest = fastestIds.has(entry.id);
            const circuitSrc = getCircuitAsset(entry.track_name);
            const flagSrc = getCircuitFlagAsset(entry.track_name);
            const recordName = `${formatLapTime(entry.lap_time_ms)} ${entry.driver_name}`;

            return (
              <Fragment key={entry.id}>
                <article className={`recent-row record-row${isEditing ? " is-editing" : ""}`}>
                  {circuitSrc ? <img className="recent-circuit" src={circuitSrc} alt="" aria-hidden="true" /> : <span />}
                  <div className="recent-info">
                    <DriverName name={entry.driver_name} />
                    <span className="recent-meta">
                      {flagSrc ? <img className="recent-flag" src={flagSrc} alt="" aria-hidden="true" /> : null}
                      {entry.track_name} · <span className="recent-date">{formatDate(entry.session_date)}</span>
                    </span>
                  </div>
                  <span className="record-detail">
                    <SetupIndicator setup={entry.setup} />
                    {entry.setup || "-"}
                  </span>
                  <span className="record-detail">{entry.seat || "-"}</span>
                  <span className={`recent-time${isFastest ? " is-fastest" : ""}`}>
                    {isFastest ? (
                      <span className="recent-fastest-label">{adminText.recentTimesList.fastest}</span>
                    ) : null}
                    <RainIndicator isWet={entry.is_wet} />
                    {formatLapTime(entry.lap_time_ms)}
                  </span>
                  <span className="record-actions">
                    <button
                      className="recent-delete record-edit"
                      type="button"
                      aria-label={`${adminText.database.edit} ${recordName}`}
                      aria-expanded={isEditing}
                      title={adminText.database.edit}
                      onClick={() => (isEditing ? cancelEdit() : openEdit(entry))}
                      disabled={isBusy}
                    >
                      <Icon name="pencil" />
                    </button>
                    <button
                      className="recent-delete"
                      type="button"
                      aria-label={`${adminText.database.delete} ${recordName}`}
                      title={adminText.database.delete}
                      onClick={() => setEntryToDelete(entry)}
                      disabled={isBusy}
                    >
                      <Icon name="trash" />
                    </button>
                  </span>
                </article>

                {isEditing ? (
                  <form
                    className="record-edit-form"
                    onSubmit={(event) => {
                      event.preventDefault();
                      handleUpdateRecord(entry);
                    }}
                  >
                    <label className="field">
                      <span>{adminText.database.driverLabel}</span>
                      <input name="driverName" value={editValues.driverName} onChange={updateEditValue} />
                    </label>
                    <label className="field">
                      <span>{adminText.database.trackLabel}</span>
                      <select name="trackName" value={editValues.trackName} onChange={updateEditValue}>
                        {withCurrentValue(circuitNames, entry.track_name).map((track) => (
                          <option key={track} value={track}>
                            {track}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="field">
                      <span>{adminText.database.lapTimeLabel}</span>
                      <input
                        name="lapTime"
                        value={editValues.lapTime}
                        onChange={updateEditValue}
                        placeholder={adminText.lapForm.lapTimePlaceholder}
                      />
                    </label>
                    <label className="field">
                      <span>{adminText.database.sessionDateLabel}</span>
                      <input type="date" name="sessionDate" value={editValues.sessionDate} onChange={updateEditValue} />
                    </label>
                    <div className="field">
                      <span id="edit-condition-label">{adminText.lapForm.conditionLabel}</span>
                      <ConditionSlider
                        labelledBy="edit-condition-label"
                        isWet={editValues.isWet}
                        onChange={(isWet) => setEditValues((current) => ({ ...current, isWet }))}
                      />
                    </div>
                    <label className="field">
                      <span>{adminText.database.seatLabel}</span>
                      <select name="seat" value={editValues.seat} onChange={updateEditValue}>
                        {withCurrentValue(seatOptions, entry.seat).map((seat) => (
                          <option key={seat} value={seat}>
                            {seat}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="field">
                      <span>{adminText.database.setupLabel}</span>
                      <select name="setup" value={editValues.setup} onChange={updateEditValue}>
                        {withCurrentValue(setupOptions, entry.setup).map((setup) => (
                          <option key={setup} value={setup}>
                            {setup}
                          </option>
                        ))}
                      </select>
                    </label>
                    <div className="record-edit-actions">
                      <button className="primary-button" type="submit" disabled={isBusy}>
                        {isBusy ? adminText.database.saving : adminText.database.save}
                      </button>
                      <button className="ghost-button" type="button" onClick={cancelEdit} disabled={isBusy}>
                        {adminText.database.cancelEdit}
                      </button>
                    </div>
                  </form>
                ) : null}
              </Fragment>
            );
          })}
        </div>
      )}

      {filteredEntries.length > visibleCount ? (
        <button
          className="ghost-button record-more"
          type="button"
          onClick={() => setVisibleCount((current) => current + PAGE_SIZE)}
        >
          {adminText.database.showMore.replace("{count}", String(filteredEntries.length - visibleCount))}
        </button>
      ) : null}

      {entryToDelete ? (
        <ConfirmDialog
          title={adminText.database.confirmDelete}
          message={`${formatLapTime(entryToDelete.lap_time_ms)} - ${entryToDelete.driver_name} - ${entryToDelete.track_name}`}
          confirmLabel={adminText.database.delete}
          cancelLabel={adminText.database.cancelEdit}
          isDanger
          onConfirm={() => handleDelete(entryToDelete.id)}
          onCancel={() => setEntryToDelete(null)}
        />
      ) : null}
    </div>
  );
}
