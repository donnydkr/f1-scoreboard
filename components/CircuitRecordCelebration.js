"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { DriverName } from "@/components/DriverName";
import { RainIndicator } from "@/components/RainIndicator";
import { getCircuitAsset, getCircuitFlagAsset } from "@/lib/circuit-assets";
import { publicText } from "@/lib/public-text";
import { formatLapTime } from "@/lib/time";

const VISIBLE_MS = 8000;
const COLORS = ["#a7d414", "#ffffff", "#6cc6f7", "#ff1e00", "#ffd166"];

const confettiPieces = Array.from({ length: 90 }, (_, index) => ({
  id: index,
  left: `${(index * 37) % 100}%`,
  animationDelay: `${((index * 13) % 40) * 0.08}s`,
  animationDuration: `${2.8 + (index % 7) * 0.3}s`,
  backgroundColor: COLORS[index % COLORS.length],
  width: `${8 + (index % 4) * 2}px`,
  height: `${14 + (index % 3) * 4}px`,
  "--piece-rotation": `${(index * 23) % 360}deg`
}));

function getComparison({ driverName, lapTimeMs, previousRecord }) {
  const text = publicText.celebration;

  if (!previousRecord) {
    return text.firstTime;
  }

  const gap = ((previousRecord.lapTimeMs - lapTimeMs) / 1000).toFixed(3);
  const template = previousRecord.driverName === driverName ? text.fasterThanSelf : text.fasterThan;

  return template.replace("{gap}", gap).replace("{name}", previousRecord.driverName);
}

export function CircuitRecordCelebration({ record, onClose }) {
  // Via een ref, zodat een verversing van de pagina de timer niet opnieuw start.
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    if (!record) {
      return undefined;
    }

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        onCloseRef.current();
      }
    }

    const timer = window.setTimeout(() => onCloseRef.current(), VISIBLE_MS);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [record]);

  if (!record) {
    return null;
  }

  const circuitSrc = getCircuitAsset(record.trackName);
  const flagSrc = getCircuitFlagAsset(record.trackName);

  return createPortal(
    <div
      key={`${record.trackName}-${record.lapTimeMs}`}
      className="celebration"
      role="dialog"
      aria-modal="true"
      aria-labelledby="celebration-title"
      onClick={onClose}
    >
      {circuitSrc ? <img className="celebration-circuit" src={circuitSrc} alt="" aria-hidden="true" /> : null}
      <div className="celebration-confetti" aria-hidden="true">
        {confettiPieces.map(({ id, ...style }) => (
          <span key={id} className="celebration-confetti-piece" style={style} />
        ))}
      </div>

      <div className="celebration-content">
        <h2 id="celebration-title" className="celebration-title">
          {publicText.celebration.title}
        </h2>
        <p className="celebration-track">
          {flagSrc ? <img src={flagSrc} alt="" aria-hidden="true" /> : null}
          {record.trackName}
        </p>
        <p className="celebration-time">{formatLapTime(record.lapTimeMs)}</p>
        <p className="celebration-driver">
          <DriverName name={record.driverName} />
          <RainIndicator isWet={Boolean(record.isWet)} size="large" />
        </p>
        <p className="celebration-comparison">{getComparison(record)}</p>
        <button className="ghost-button" type="button" autoFocus onClick={onClose}>
          {publicText.celebration.close}
        </button>
      </div>

      <div className="celebration-progress" style={{ animationDuration: `${VISIBLE_MS}ms` }} aria-hidden="true" />
    </div>,
    document.body
  );
}
