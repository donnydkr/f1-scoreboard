import { AppHeader } from "@/components/AppHeader";

export function AdminShell({ children, title, active = "admin", showLogout = true }) {
  return (
    <main className="admin-shell">
      <AppHeader title={title} active={active} showLogout={showLogout} />
      {children}
    </main>
  );
}
