"use client";

import { useId, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { adminText } from "@/lib/admin-text";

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

export function AdminCsvImportForm() {
  const router = useRouter();
  const checkboxId = useId();
  const [file, setFile] = useState(null);
  const [replaceExisting, setReplaceExisting] = useState(false);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");
  const [isPending, startTransition] = useTransition();

  async function handleSubmit(event) {
    event.preventDefault();
    // React maakt event.currentTarget leeg zodra de functie op de server wacht.
    const form = event.currentTarget;
    setError("");
    setFeedback("");

    if (!file) {
      setError(adminText.import.fileRequired);
      return;
    }

    const formData = new FormData();
    formData.set("file", file);
    formData.set("replaceExisting", replaceExisting ? "true" : "false");

    const response = await fetch("/api/admin/import", {
      method: "POST",
      body: formData
    });

    const payload = await readJsonSafely(response);

    if (!response.ok) {
      setError(payload?.error || adminText.import.serverError);
      return;
    }

    setFeedback(payload?.message || adminText.import.successFallback);
    setFile(null);
    form.reset();

    startTransition(() => {
      router.refresh();
    });
  }

  return (
    <form className="admin-form" onSubmit={handleSubmit}>
      <label className="file-picker">
        <input
          className="sr-only"
          type="file"
          accept=".csv,text/csv"
          onChange={(event) => setFile(event.target.files?.[0] || null)}
          disabled={isPending}
        />
        <span className="file-picker-button">{adminText.import.chooseFile}</span>
        <span className="file-picker-name">{file ? file.name : adminText.import.noFile}</span>
      </label>

      <label className="check-row" htmlFor={checkboxId}>
        <input
          id={checkboxId}
          type="checkbox"
          checked={replaceExisting}
          onChange={(event) => setReplaceExisting(event.target.checked)}
          disabled={isPending}
        />
        <span>{adminText.import.replaceExisting}</span>
      </label>

      <p className="subtle">{adminText.import.hint}</p>

      {error ? <p className="form-error">{error}</p> : null}
      {feedback ? <p className="form-success">{feedback}</p> : null}

      <button className="ghost-button" type="submit" disabled={isPending}>
        {isPending ? adminText.import.importing : adminText.import.submit}
      </button>
    </form>
  );
}
