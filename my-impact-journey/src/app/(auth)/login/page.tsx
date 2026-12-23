import { redirect } from "next/navigation";
import { loginAction } from "@/app/actions";
import { ActionForm, Input } from "@/components/ui/form";
import { currentUser, needsSetup } from "@/lib/auth";
export const metadata = { title: "Sign in" };
export default async function Login({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  if (await needsSetup()) redirect("/setup");
  if (await currentUser()) redirect("/");
  return <><h1 className="t-title mb-2">Sign in</h1><p className="mb-8 text-slate">This portfolio is private.</p><ActionForm action={loginAction} submit="Sign in"><input type="hidden" name="next" value={(await searchParams).next ?? ""} /><Input label="Email" name="email" type="email" autoComplete="username" required /><Input label="Password" name="password" type="password" autoComplete="current-password" required /></ActionForm></>;
}
