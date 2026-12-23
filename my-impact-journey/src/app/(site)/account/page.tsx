import { passwordAction } from "@/app/actions";
import { ActionForm, Input } from "@/components/ui/form";
import { requireUser } from "@/lib/auth";
export const metadata = { title: "Account" };
export default async function Account() {
  const u = await requireUser();
  return <div className="wrap max-w-2xl py-16"><h1 className="t-title">Change password</h1><p className="mt-3 mb-10 text-slate">Signed in as {u.name} ({u.email})</p><ActionForm action={passwordAction} submit="Change password"><Input label="Current password" name="current" type="password" autoComplete="current-password" required /><Input label="New password" name="next" type="password" autoComplete="new-password" minLength={12} hint="At least 12 characters" required /></ActionForm></div>;
}
