"use client";

import { useEffect, useId, useRef } from "react";

// Bevestigingsvenster in de pagina zelf, in plaats van een pop-up van de browser.
// Geef inputLabel en onInputChange mee om ook een tekstveld te tonen.
export function ConfirmDialog({
  title,
  message = "",
  confirmLabel,
  cancelLabel,
  isDanger = false,
  inputLabel = "",
  inputValue = "",
  onInputChange,
  onConfirm,
  onCancel
}) {
  const dialogRef = useRef(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog.showModal();

    return () => dialog.close();
  }, []);

  function handleInputKeyDown(event) {
    if (event.key === "Enter") {
      event.preventDefault();
      onConfirm();
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className="confirm-dialog"
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onCancel();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onCancel();
        }
      }}
    >
      <div className="confirm-dialog-body">
        <h3 id={titleId}>{title}</h3>
        {message ? <p className="subtle">{message}</p> : null}
        {onInputChange ? (
          <label className="field">
            <span>{inputLabel}</span>
            <input
              value={inputValue}
              onChange={(event) => onInputChange(event.target.value)}
              onKeyDown={handleInputKeyDown}
              autoComplete="off"
            />
          </label>
        ) : null}
        <div className="confirm-dialog-actions">
          <button className="ghost-button compact-button" type="button" onClick={onCancel}>
            {cancelLabel}
          </button>
          <button
            className={isDanger ? "danger-button" : "primary-button compact-button"}
            type="button"
            onClick={onConfirm}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </dialog>
  );
}
