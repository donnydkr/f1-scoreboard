"use client";

import { useEffect, useRef } from "react";
import { getCircuitAsset, getCircuitFlagAsset } from "@/lib/circuit-assets";
import { publicText } from "@/lib/public-text";

export function CircuitStrip({ tracks, selectedTrack, onSelect }) {
  const listRef = useRef(null);

  useEffect(() => {
    const list = listRef.current;
    const activeItem = list?.querySelector(".is-active");

    if (activeItem) {
      list.scrollTo({
        left: activeItem.offsetLeft - (list.clientWidth - activeItem.offsetWidth) / 2,
        behavior: "smooth"
      });
    }
  }, [selectedTrack]);

  function scrollBy(direction) {
    const list = listRef.current;
    list?.scrollBy({ left: direction * list.clientWidth * 0.8, behavior: "smooth" });
  }

  return (
    <nav className="circuit-strip" aria-label={publicText.scoreboard.circuitMenuTitle}>
      <button
        className="circuit-strip-arrow"
        type="button"
        aria-label={publicText.scoreboard.previousCircuits}
        onClick={() => scrollBy(-1)}
      >
        ‹
      </button>
      <div className="circuit-strip-list" ref={listRef}>
        {tracks.map((track) => {
          const imageSrc = getCircuitAsset(track);
          const flagSrc = getCircuitFlagAsset(track);
          const isActive = track === selectedTrack;

          return (
            <button
              key={track}
              className={`circuit-strip-item${isActive ? " is-active" : ""}`}
              type="button"
              aria-pressed={isActive}
              onClick={() => onSelect(track)}
            >
              {imageSrc ? <img className="circuit-strip-image" src={imageSrc} alt="" aria-hidden="true" /> : null}
              <span className="circuit-strip-label">
                {flagSrc ? <img className="circuit-strip-flag" src={flagSrc} alt="" aria-hidden="true" /> : null}
                <span>{track}</span>
              </span>
            </button>
          );
        })}
      </div>
      <button
        className="circuit-strip-arrow"
        type="button"
        aria-label={publicText.scoreboard.nextCircuits}
        onClick={() => scrollBy(1)}
      >
        ›
      </button>
    </nav>
  );
}
