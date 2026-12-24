function splitDriverName(name) {
  const parts = String(name || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (parts.length <= 1) {
    return {
      firstNames: "",
      surname: parts[0] || ""
    };
  }

  return {
    firstNames: parts.slice(0, -1).join(" "),
    surname: parts.at(-1)
  };
}

export function DriverName({ name }) {
  const { firstNames, surname } = splitDriverName(name);

  return (
    <span className="driver-name">
      <span className="driver-name-text">
        {firstNames ? `${firstNames} ` : null}
        <strong>{surname}</strong>
      </span>
    </span>
  );
}
