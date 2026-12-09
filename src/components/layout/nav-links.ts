/**
 * Primary navigation (icons are attached in site-header.tsx).
 * Only routes/anchors that exist are listed here.
 * Header order: Omantel logo, platform name (links home), About, Assets, ... (home is footer-only).
 */
export const primaryNav = [
  { key: "home", href: "/" },
  { key: "about", href: "/about" },
  { key: "equipment", href: "/equipment" },
  { key: "new", href: "/equipment/new" },
  { key: "museum", href: "/museum" },
  { key: "categories", href: "/#categories" },
  { key: "request", href: "/request" },
  // Opens the control panel; signed-out visitors are sent to the password-protected login page.
  { key: "admin", href: "/admin" },
] as const;
