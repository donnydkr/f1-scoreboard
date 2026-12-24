"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CircuitRecordCelebration } from "@/components/CircuitRecordCelebration";
import { ConditionSlider } from "@/components/ConditionSlider";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { Icon } from "@/components/Icons";
import { LoginRequiredDialog } from "@/components/LoginRequiredDialog";
import { SetupIndicator } from "@/components/SetupIndicator";
import { ToggleSlider } from "@/components/ToggleSlider";
import { circuitNames, getCircuitFlagAsset } from "@/lib/circuit-assets";
import { adminText } from "@/lib/admin-text";
import { parseLapTimeToMs, isLapTimeInAllowedRange } from "@/lib/time";

const initialState = {
  driverName: "",
  trackName: "",
  lapTime: "",
  isWet: false,
  setup: "Balanced",
  seat: "Stoel 1"
};

const setupOptions = [
  "Custom",
  "Maximum Downforce",
  "Increased Downforce",
  "Balanced",
  "Increased Top Speed",
  "Maximum Top Speed"
];

const seatOptions = [
  { value: "Stoel 1", label: "Stoel 1" },
  { value: "Stoel 2", label: "Stoel 2" }
];

function formatLapTimeInput(rawValue) {
  const digits = String(rawValue || "").replace(/\D/g, "").slice(0, 8);

  if (!digits) {
    return "";
  }

  if (digits.length <= 3) {
    return digits;
  }

  if (digits.length <= 5) {
    return `${digits.slice(0, -3)}.${digits.slice(-3)}`;
  }

  const milliseconds = digits.slice(-3);
  const rawSeconds = Number(digits.slice(-5, -3));
  const rawMinutes = Number(digits.slice(0, -5));
  const normalizedMinutes = rawMinutes + Math.floor(rawSeconds / 60);
  const normalizedSeconds = rawSeconds % 60;

  return `${normalizedMinutes}:${String(normalizedSeconds).padStart(2, "0")}.${milliseconds}`;
}

function sortDrivers(drivers) {
  return [...drivers].sort((left, right) => left.name.localeCompare(right.name, "nl-NL"));
}

export function LapTimeForm({ initialDrivers = [], isAdmin = false }) {
  const router = useRouter();
  const [values, setValues] = useState(initialState);
  const [drivers, setDrivers] = useState(() => sortDrivers(initialDrivers));
  const [isDriverMenuOpen, setIsDriverMenuOpen] = useState(false);
  const [driverSearch, setDriverSearch] = useState("");
  const [isCircuitMenuOpen, setIsCircuitMenuOpen] = useState(false);
  const [circuitSearch, setCircuitSearch] = useState("");
  const [isSetupMenuOpen, setIsSetupMenuOpen] = useState(false);
  const [renamingDriverId, setRenamingDriverId] = useState(null);
  const [driverToRename, setDriverToRename] = useState(null);
  const [renameValue, setRenameValue] = useState("");
  const [driverToDelete, setDriverToDelete] = useState(null);
  const [isLoginRequired, setIsLoginRequired] = useState(false);
  const [isCreatingDriver, setIsCreatingDriver] = useState(false);
  const [newDriverName, setNewDriverName] = useState("");
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");
  const [celebrationRecord, setCelebrationRecord] = useState(null);
  const driverMenuRef = useRef(null);
  const driverSearchRef = useRef(null);
  const circuitMenuRef = useRef(null);
  const circuitSearchRef = useRef(null);
  const setupMenuRef = useRef(null);
  const [isPending, startTransition] = useTransition();
  const parsedLapTimeMs = parseLapTimeToMs(values.lapTime);
  const lapTimeRangeError =
    values.lapTime && parsedLapTimeMs && !isLapTimeInAllowedRange(parsedLapTimeMs)
      ? adminText.api.lapTimeRangeError
      : "";

  useEffect(() => {
    function handlePointerDown(event) {
      if (driverMenuRef.current && !driverMenuRef.current.contains(event.target)) {
        setIsDriverMenuOpen(false);
      }

      if (circuitMenuRef.current && !circuitMenuRef.current.contains(event.target)) {
        setIsCircuitMenuOpen(false);
      }

      if (setupMenuRef.current && !setupMenuRef.current.contains(event.target)) {
        setIsSetupMenuOpen(false);
      }
    }

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setIsDriverMenuOpen(false);
        setIsCircuitMenuOpen(false);
        setIsSetupMenuOpen(false);
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  useEffect(() => {
    if (isDriverMenuOpen) {
      window.requestAnimationFrame(() => {
        driverSearchRef.current?.focus();
      });
      return;
    }

    setDriverSearch("");
  }, [isDriverMenuOpen]);

  useEffect(() => {
    setCircuitSearch("");
  }, [isCircuitMenuOpen]);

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

  const filteredDrivers = drivers.filter((driver) =>
    driver.name.toLowerCase().includes(driverSearch.trim().toLowerCase())
  );
  const filteredCircuits = circuitNames.filter((track) =>
    track.toLowerCase().includes(circuitSearch.trim().toLowerCase())
  );

  function updateLapTime(event) {
    const lapTime = formatLapTimeInput(event.target.value);
    setValues((current) => ({
      ...current,
      lapTime
    }));
  }

  function selectDriver(driverName) {
    setValues((current) => ({
      ...current,
      driverName
    }));
    setIsDriverMenuOpen(false);
    setDriverSearch("");
    setFeedback("");
    setError("");
  }

  function selectCircuit(trackName) {
    setValues((current) => ({
      ...current,
      trackName
    }));
    setIsCircuitMenuOpen(false);
    setCircuitSearch("");
    setFeedback("");
    setError("");
  }

  function selectSetup(setup) {
    setValues((current) => ({
      ...current,
      setup
    }));
    setIsSetupMenuOpen(false);
    setFeedback("");
    setError("");
  }

  function selectOption(name, value) {
    setValues((current) => ({
      ...current,
      [name]: value
    }));
    setFeedback("");
    setError("");
  }

  async function handleCreateDriver() {
    const trimmedName = newDriverName.trim();
    if (!trimmedName) {
      setError(adminText.lapForm.addDriverEmptyError);
      return;
    }

    setError("");
    setFeedback("");

    const response = await fetch("/api/drivers", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ name: trimmedName })
    });

    const payload = await readJsonSafely(response);

    if (!response.ok) {
      setError(payload?.error || adminText.lapForm.addDriverError);
      return;
    }

    const createdDriver = payload?.data;
    if (!createdDriver?.name) {
      setError(adminText.lapForm.addDriverError);
      return;
    }

    setDrivers((current) => {
      const nextDrivers = current.some((driver) => driver.name === createdDriver.name)
        ? current
        : [...current, createdDriver];

      return sortDrivers(nextDrivers);
    });
    setValues((current) => ({
      ...current,
      driverName: createdDriver.name
    }));
    setNewDriverName("");
    setIsCreatingDriver(false);
    setFeedback(adminText.lapForm.addDriverSuccess.replace("{name}", createdDriver.name));
  }

  async function handleRenameDriver(driver) {
    if (!driver?.id) {
      return;
    }

    const nextName = renameValue.trim();

    if (!nextName) {
      return;
    }

    setDriverToRename(null);

    if (nextName === driver.name) {
      setFeedback(adminText.api.driverRenameNoChange);
      return;
    }

    setError("");
    setFeedback("");
    setRenamingDriverId(String(driver.id));

    const response = await fetch("/api/drivers", {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        currentName: driver.name,
        newName: nextName
      })
    });

    const payload = await readJsonSafely(response);

    if (!response.ok) {
      setRenamingDriverId(null);
      setError(payload?.error || adminText.lapForm.renameDriverError);
      return;
    }

    const renamedDriver = payload?.data || { ...driver, name: nextName };
    setDrivers((current) =>
      sortDrivers(
        current.map((currentDriver) =>
          String(currentDriver.id) === String(driver.id)
            ? { ...currentDriver, ...renamedDriver, name: renamedDriver.name || nextName }
            : currentDriver
        )
      )
    );
    setValues((current) => ({
      ...current,
      driverName: current.driverName === driver.name ? nextName : current.driverName
    }));
    setRenamingDriverId(null);
    setIsDriverMenuOpen(false);
    setFeedback(adminText.lapForm.renameDriverSuccess.replace("{name}", nextName));

    startTransition(() => {
      router.refresh();
    });
  }

  async function handleDeleteDriver(driver) {
    setDriverToDelete(null);
    setError("");
    setFeedback("");

    const response = await fetch("/api/drivers", {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ name: driver.name })
    });

    const payload = await readJsonSafely(response);

    if (!response.ok) {
      setError(payload?.error || adminText.lapForm.deleteDriverError);
      return;
    }

    setDrivers((current) => current.filter((currentDriver) => currentDriver.name !== driver.name));
    setValues((current) => ({
      ...current,
      driverName: current.driverName === driver.name ? "" : current.driverName
    }));
    setFeedback(
      adminText.lapForm.deleteDriverSuccess
        .replace("{name}", driver.name)
        .replace("{count}", String(payload?.deletedLapTimeCount ?? 0))
    );

    startTransition(() => {
      router.refresh();
    });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFeedback("");
    setError("");

    if (isCreatingDriver) {
      setError(adminText.lapForm.finishDriverFirst);
      return;
    }

    if (!values.driverName) {
      setError(adminText.api.driverRequired);
      return;
    }

    if (!values.trackName) {
      setError(adminText.api.lapTimeMissingFields);
      return;
    }

    if (lapTimeRangeError) {
      setError(lapTimeRangeError);
      return;
    }

    const response = await fetch("/api/lap-times", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(values)
    });

    const payload = await readJsonSafely(response);

    if (!response.ok) {
      setError(payload?.error || adminText.lapForm.saveError);
      return;
    }

    if (payload?.action === "skipped") {
      setFeedback(payload.message || adminText.lapForm.saveSkipped);
      return;
    }

    // Het circuit blijft staan: vaak volgen er meer rondes op hetzelfde circuit.
    setValues((current) => ({ ...initialState, trackName: current.trackName }));
    if (payload?.isCircuitRecord && payload?.data) {
      setCelebrationRecord({
        trackName: payload.data.track_name,
        driverName: payload.data.driver_name,
        lapTimeMs: payload.data.lap_time_ms,
        isWet: payload.data.is_wet,
        previousRecord: payload.previousRecord
      });
    }

    setFeedback(
      payload?.message ||
        (payload?.isCircuitRecord ? adminText.lapForm.recordSuccess : adminText.lapForm.saveSuccess)
    );

    startTransition(() => {
      router.refresh();
    });
  }

  return (
    <form className="admin-form" onSubmit={handleSubmit}>
      <div className="form-grid">
        <div className="field driver-select-field">
          <div className="field-heading">
            <span id="driver-select-label">{adminText.lapForm.driverLabel}</span>
            <button
              className="field-link"
              type="button"
              onClick={() => {
                setIsCreatingDriver((current) => !current);
                setNewDriverName("");
                setFeedback("");
                setError("");
              }}
            >
              {isCreatingDriver ? adminText.lapForm.cancelDriver : adminText.lapForm.createDriver}
            </button>
          </div>
          {isCreatingDriver ? (
            <div className="new-driver-row">
              <input
                value={newDriverName}
                onChange={(event) => setNewDriverName(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    handleCreateDriver();
                  }
                }}
                aria-label={adminText.lapForm.newDriverPlaceholder}
                placeholder={adminText.lapForm.newDriverPlaceholder}
                autoComplete="off"
                autoFocus
              />
              <button className="ghost-button" type="button" onClick={handleCreateDriver}>
                {adminText.lapForm.saveDriver}
              </button>
            </div>
          ) : (
            <div className={`driver-select${isDriverMenuOpen ? " is-open" : ""}`} ref={driverMenuRef}>
              <button
                className="driver-select-trigger"
                type="button"
                aria-haspopup="menu"
                aria-expanded={isDriverMenuOpen}
                aria-labelledby="driver-select-label"
                onClick={() => setIsDriverMenuOpen((current) => !current)}
              >
                <span className={values.driverName ? "driver-select-value" : "driver-select-placeholder"}>
                  {values.driverName || adminText.lapForm.driverPlaceholder}
                </span>
                <span className="driver-select-chevron" aria-hidden="true" />
              </button>

              {isDriverMenuOpen ? (
                <div className="driver-select-menu" role="menu" aria-labelledby="driver-select-label">
                  {drivers.length === 0 ? (
                    <div className="driver-select-empty">{adminText.lapForm.emptyDrivers}</div>
                  ) : (
                    <>
                      <label className="driver-select-search">
                        <span className="sr-only">{adminText.lapForm.driverSearchLabel}</span>
                        <input
                          ref={driverSearchRef}
                          className="driver-select-search-input"
                          type="search"
                          value={driverSearch}
                          onChange={(event) => setDriverSearch(event.target.value)}
                          placeholder={adminText.lapForm.driverSearchPlaceholder}
                          autoComplete="off"
                        />
                      </label>

                      <div className="driver-select-results" role="group" aria-label={adminText.lapForm.driverLabel}>
                        {filteredDrivers.length === 0 ? (
                          <div className="driver-select-empty">{adminText.lapForm.driverSearchEmpty}</div>
                        ) : (
                          filteredDrivers.map((driver) => {
                            const driverId = String(driver.id || driver.name);
                            const isSelected = driver.name === values.driverName;
                            const renamingThisDriver = renamingDriverId === String(driver.id);

                            return (
                              <div
                                key={driverId}
                                className={`driver-option-row${isSelected ? " is-selected" : ""}`}
                                role="none"
                              >
                                <button
                                  className="driver-option-button"
                                  type="button"
                                  role="menuitemradio"
                                  aria-checked={isSelected}
                                  disabled={Boolean(renamingDriverId)}
                                  onClick={() => selectDriver(driver.name)}
                                >
                                  <span className="driver-option-name">{driver.name}</span>
                                </button>
                                <button
                                  className="driver-option-delete"
                                  type="button"
                                  aria-label={adminText.lapForm.renameDriverAria.replace("{name}", driver.name)}
                                  title={adminText.lapForm.renameDriver}
                                  disabled={!driver.id || Boolean(renamingDriverId)}
                                  onClick={(event) => {
                                    event.stopPropagation();
                                    setIsDriverMenuOpen(false);

                                    if (!isAdmin) {
                                      setIsLoginRequired(true);
                                      return;
                                    }

                                    setRenameValue(driver.name);
                                    setDriverToRename(driver);
                                  }}
                                >
                                  {renamingThisDriver ? <span className="driver-option-spinner" /> : <Icon name="pencil" />}
                                </button>
                                <button
                                  className="driver-option-delete is-danger"
                                  type="button"
                                  aria-label={adminText.lapForm.deleteDriverAria.replace("{name}", driver.name)}
                                  title={adminText.lapForm.deleteDriver}
                                  disabled={!driver.id || Boolean(renamingDriverId)}
                                  onClick={(event) => {
                                    event.stopPropagation();
                                    setIsDriverMenuOpen(false);

                                    if (!isAdmin) {
                                      setIsLoginRequired(true);
                                      return;
                                    }

                                    setDriverToDelete(driver);
                                  }}
                                >
                                  <Icon name="trash" />
                                </button>
                              </div>
                            );
                          })
                        )}
                      </div>
                    </>
                  )}
                </div>
              ) : null}
            </div>
          )}
        </div>

        <div className="field circuit-select-field">
          <div className="field-heading">
            <span id="circuit-select-label">{adminText.lapForm.circuitLabel}</span>
          </div>
          <div
            className={`circuit-select${isCircuitMenuOpen ? " is-open" : ""}`}
            ref={circuitMenuRef}
          >
            <button
              className="circuit-select-trigger"
              type="button"
              aria-haspopup="menu"
              aria-expanded={isCircuitMenuOpen}
              aria-labelledby="circuit-select-label"
              onClick={() => setIsCircuitMenuOpen((current) => !current)}
            >
              <span className={values.trackName ? "circuit-select-value" : "circuit-select-placeholder"}>
                {values.trackName || adminText.lapForm.circuitPlaceholder}
              </span>
              <span className="circuit-select-chevron" aria-hidden="true" />
            </button>

            {isCircuitMenuOpen ? (
              <div className="circuit-select-menu" role="menu" aria-labelledby="circuit-select-label">
                <label className="circuit-select-search">
                  <span className="sr-only">{adminText.lapForm.circuitSearchLabel}</span>
                  <input
                    ref={circuitSearchRef}
                    className="circuit-select-search-input"
                    type="search"
                    value={circuitSearch}
                    onChange={(event) => setCircuitSearch(event.target.value)}
                    placeholder={adminText.lapForm.circuitSearchPlaceholder}
                    autoComplete="off"
                  />
                </label>

                <div className="circuit-select-results" role="group" aria-label={adminText.lapForm.circuitLabel}>
                  {filteredCircuits.length === 0 ? (
                    <div className="circuit-select-empty">{adminText.lapForm.circuitSearchEmpty}</div>
                  ) : (
                    filteredCircuits.map((track) => {
                      const flagSrc = getCircuitFlagAsset(track);
                      const isSelected = track === values.trackName;

                      return (
                        <button
                          key={track}
                          className={`circuit-option-button${isSelected ? " is-selected" : ""}`}
                          type="button"
                          role="menuitemradio"
                          aria-checked={isSelected}
                          onClick={() => selectCircuit(track)}
                        >
                          {flagSrc ? (
                            <img
                              className="circuit-option-flag"
                              src={flagSrc}
                              alt=""
                              aria-hidden="true"
                            />
                          ) : null}
                          <span className="circuit-option-name">{track}</span>
                        </button>
                      );
                    })
                  )}
                </div>
              </div>
            ) : null}
          </div>
        </div>

        <label className="field lap-form-wide">
          <span>{adminText.lapForm.lapTimeLabel}</span>
          <input
            className="lap-time-input"
            name="lapTime"
            value={values.lapTime}
            onChange={updateLapTime}
            inputMode="numeric"
            autoComplete="off"
            placeholder={adminText.lapForm.lapTimePlaceholder}
            required
          />
          {lapTimeRangeError ? <span className="field-error">{lapTimeRangeError}</span> : null}
        </label>

        <div className="lap-form-options lap-form-wide">
          <div className="field">
            <span id="track-condition-label">{adminText.lapForm.conditionLabel}</span>
            <ConditionSlider
              labelledBy="track-condition-label"
              isWet={values.isWet}
              onChange={(isWet) => selectOption("isWet", isWet)}
            />
          </div>

          <div className="field">
            <span id="seat-select-label">{adminText.lapForm.seatLabel}</span>
            <ToggleSlider
              labelledBy="seat-select-label"
              options={seatOptions}
              value={values.seat}
              onChange={(seat) => selectOption("seat", seat)}
            />
          </div>

          <div className="field lap-form-setup">
            <span id="setup-select-label">{adminText.lapForm.setupLabel}</span>
              <div className={`setup-select${isSetupMenuOpen ? " is-open" : ""}`} ref={setupMenuRef}>
                <button
                  className="setup-select-trigger"
                  type="button"
                  aria-haspopup="menu"
                  aria-expanded={isSetupMenuOpen}
                  aria-labelledby="setup-select-label"
                  onClick={() => setIsSetupMenuOpen((current) => !current)}
                >
                  <SetupIndicator setup={values.setup} />
                  <span className={values.setup ? "setup-select-value" : "setup-select-placeholder"}>
                    {values.setup || adminText.lapForm.setupPlaceholder}
                  </span>
                  <span className="setup-select-chevron" aria-hidden="true" />
                </button>

                {isSetupMenuOpen ? (
                  <div className="setup-select-menu" role="menu" aria-labelledby="setup-select-label">
                    {setupOptions.map((opt) => {
                      const isSelected = opt === values.setup;

                      return (
                        <button
                          key={opt}
                          className={`setup-option-button${isSelected ? " is-selected" : ""}`}
                          type="button"
                          role="menuitemradio"
                          aria-checked={isSelected}
                          onClick={() => selectSetup(opt)}
                        >
                          <SetupIndicator setup={opt} size="large" />
                          <span className="setup-option-name">{opt}</span>
                        </button>
                      );
                    })}
                  </div>
                ) : null}
              </div>
          </div>
        </div>
      </div>

      {error ? <p className="form-error">{error}</p> : null}
      {feedback ? <p className="form-success">{feedback}</p> : null}

      <button className="primary-button lap-form-submit" type="submit" disabled={isPending}>
        {isPending ? adminText.lapForm.submitting : adminText.lapForm.submit}
      </button>

      {driverToRename ? (
        <ConfirmDialog
          title={adminText.lapForm.renameDriver}
          inputLabel={adminText.lapForm.renameDriverPrompt}
          inputValue={renameValue}
          onInputChange={setRenameValue}
          confirmLabel={adminText.lapForm.saveDriver}
          cancelLabel={adminText.lapForm.cancelDriver}
          onConfirm={() => handleRenameDriver(driverToRename)}
          onCancel={() => setDriverToRename(null)}
        />
      ) : null}

      {driverToDelete ? (
        <ConfirmDialog
          title={adminText.lapForm.deleteDriverConfirm.replace("{name}", driverToDelete.name)}
          message={adminText.lapForm.deleteDriverMessage}
          confirmLabel={adminText.lapForm.deleteDriver}
          cancelLabel={adminText.lapForm.cancelDriver}
          isDanger
          onConfirm={() => handleDeleteDriver(driverToDelete)}
          onCancel={() => setDriverToDelete(null)}
        />
      ) : null}

      {isLoginRequired ? <LoginRequiredDialog onCancel={() => setIsLoginRequired(false)} /> : null}

      <CircuitRecordCelebration record={celebrationRecord} onClose={() => setCelebrationRecord(null)} />
    </form>
  );
}
