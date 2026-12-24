"use client";

import { RainIndicator } from "@/components/RainIndicator";
import { ToggleSlider } from "@/components/ToggleSlider";
import { adminText } from "@/lib/admin-text";

const options = [
  { value: false, label: adminText.lapForm.dry, icon: <SunIcon /> },
  { value: true, label: adminText.lapForm.wet, icon: <RainIndicator isWet size="large" /> }
];

function SunIcon() {
  return (
    <svg className="sun-icon" aria-hidden="true" focusable="false" viewBox="0 0 24 24">
      <circle cx="12" cy="12" r="4.5" />
      <path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8" />
    </svg>
  );
}

export function ConditionSlider({ labelledBy, isWet, onChange }) {
  return <ToggleSlider labelledBy={labelledBy} options={options} value={isWet} onChange={onChange} />;
}
