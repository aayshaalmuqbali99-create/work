/**
 * Primary navigation (icons are attached in site-header.tsx).
 * Only routes/anchors that exist are listed here.
 */
export const primaryNav = [
  { key: "home", href: "/" },
  { key: "equipment", href: "/equipment" },
  { key: "new", href: "/equipment/new" },
  { key: "categories", href: "/#categories" },
  { key: "request", href: "/request" },
  { key: "about", href: "/about" },
  // Opens the control panel; signed-out visitors are sent to the password-protected login page.
  { key: "admin", href: "/admin" },
] as const;
