import { redirect } from "next/navigation";
import { setupAction } from "@/app/actions";
import { ActionForm, Input } from "@/components/ui/form";
import { needsSetup, setupCodeOk } from "@/lib/auth";
export const metadata = { title: "Set up" };
export default async function Setup() {
  if (!(await needsSetup())) redirect("/login");
  return <><h1 className="t-title mb-2">Create your administrator account</h1><p className="mb-8 text-slate">You will use this to manage everything. It is created once.</p><ActionForm action={setupAction} submit="Create account">{!setupCodeOk("") && <Input label="Setup code" name="code" type="password" hint="The SETUP_CODE value from the platform's hosting settings" required />}<Input label="Your name" name="name" autoComplete="name" required /><Input label="Email" name="email" type="email" autoComplete="username" required /><Input label="Password" name="password" type="password" autoComplete="new-password" minLength={12} hint="At least 12 characters" required /></ActionForm></>;
}
