/**
 * Primary navigation (icons are attached in site-header.tsx).
 * Only routes/anchors that exist are listed here.
 * Header order: the platform's four doors (Omantel Lab, the museum, employee contributions,
 * the retail-outlet proposal), then About and the control panel (home is footer-only).
 * New devices and purchase requests live in the control panel; the request form is reached from Omantel Lab.
 */
export const primaryNav = [
  { key: "home", href: "/" },
  { key: "equipment", href: "/equipment" },
  { key: "museum", href: "/museum" },
  { key: "contribute", href: "/contribute" },
  { key: "outlets", href: "/outlets" },
  { key: "about", href: "/about" },
  // Opens the control panel; signed-out visitors are sent to the password-protected login page.
  { key: "admin", href: "/admin" },
] as const;
