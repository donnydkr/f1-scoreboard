"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { adminText } from "@/lib/admin-text";
import { CLEAR_DATABASE_CONFIRMATION } from "@/lib/constants";

export function AdminClearDatabaseForm() {
  const router = useRouter();
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");
  const [isClearing, setIsClearing] = useState(false);
  const [isPending, startTransition] = useTransition();
  const isBusy = isClearing || isPending;
  const isConfirmed = confirmation.trim().toUpperCase() === CLEAR_DATABASE_CONFIRMATION;

  async function handleSubmit(event) {
    event.preventDefault();

    if (!isConfirmed || isBusy) {
      return;
    }

    setError("");
    setFeedback("");
    setIsClearing(true);

    try {
      const response = await fetch("/api/admin/database", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ confirmation: CLEAR_DATABASE_CONFIRMATION })
      });
      const payload = await response.json().catch(() => null);

      if (!response.ok) {
        setError(payload?.error || adminText.clearDatabase.serverError);
        return;
      }

      setConfirmation("");
      setFeedback(payload?.message || adminText.clearDatabase.successFallback);
      startTransition(() => {
        router.refresh();
      });
    } catch {
      setError(adminText.clearDatabase.serverError);
    } finally {
      setIsClearing(false);
    }
  }

  return (
    <form className="admin-import-form" onSubmit={handleSubmit}>
      <label className="field">
        <span>{adminText.clearDatabase.confirmationLabel.replace("{word}", CLEAR_DATABASE_CONFIRMATION)}</span>
        <input
          value={confirmation}
          onChange={(event) => setConfirmation(event.target.value)}
          autoComplete="off"
          disabled={isBusy}
        />
      </label>

      {error ? <p className="form-error">{error}</p> : null}
      {feedback ? <p className="form-success">{feedback}</p> : null}

      <button className="danger-button admin-import-submit" type="submit" disabled={!isConfirmed || isBusy}>
        {isBusy ? adminText.clearDatabase.clearing : adminText.clearDatabase.submit}
      </button>
    </form>
  );
}
