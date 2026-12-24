"use client";

// Schuif met twee standen. De onzichtbare range-input regelt klikken, slepen en de pijltjestoetsen.
export function ToggleSlider({ labelledBy, options, value, onChange }) {
  const index = options.findIndex((option) => option.value === value);

  return (
    <div className={`toggle-slider${index === 1 ? " is-second" : ""}`}>
      <span className="toggle-slider-thumb" aria-hidden="true" />
      {options.map((option, optionIndex) => (
        <span
          key={option.label}
          className={`toggle-slider-option${optionIndex === index ? " is-active" : ""}`}
          aria-hidden="true"
        >
          {option.icon || option.label}
        </span>
      ))}
      <input
        className="toggle-slider-input"
        type="range"
        min="0"
        max="1"
        step="1"
        value={index}
        aria-labelledby={labelledBy}
        aria-valuetext={options[index].label}
        title={options.map((option) => option.label).join(" / ")}
        onChange={(event) => onChange(options[Number(event.target.value)].value)}
      />
    </div>
  );
}
