import Link from "next/link";
import { AdminLogoutButton } from "@/components/AdminLogoutButton";
import { Icon } from "@/components/Icons";
import { adminText } from "@/lib/admin-text";

const LINKS = [
  { key: "public", href: "/public", label: adminText.nav.scoreboard },
  { key: "input", href: "/invoerscherm", label: adminText.nav.input },
  { key: "admin", href: "/admin", label: adminText.nav.admin, icon: "gear" }
];

export function AppHeader({ title, active, showLogout = false }) {
  return (
    <header className="app-header">
      <img className="app-header-logo" src="/F1_logo.png" alt="F1" />
      <h1>{title}</h1>
      <nav className="app-nav" aria-label={adminText.nav.label}>
        {LINKS.map((link) => (
          <Link
            key={link.key}
            href={link.href}
            className={`app-nav-link${link.icon ? " app-nav-icon" : ""}${link.key === active ? " is-active" : ""}`}
            aria-label={link.icon ? link.label : undefined}
            title={link.icon ? link.label : undefined}
            aria-current={link.key === active ? "true" : undefined}
          >
            {link.icon ? <Icon name={link.icon} /> : link.label}
          </Link>
        ))}
        {showLogout ? <AdminLogoutButton /> : null}
      </nav>
    </header>
  );
}
