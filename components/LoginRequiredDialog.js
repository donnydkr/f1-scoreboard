"use client";

import { useRouter } from "next/navigation";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { adminText } from "@/lib/admin-text";

export function LoginRequiredDialog({ onCancel }) {
  const router = useRouter();

  return (
    <ConfirmDialog
      title={adminText.auth.loginRequiredTitle}
      message={adminText.auth.loginRequiredMessage}
      confirmLabel={adminText.auth.loginButton}
      cancelLabel={adminText.auth.loginCancel}
      onConfirm={() => router.push("/admin/login?from=invoerscherm")}
      onCancel={onCancel}
    />
  );
}
