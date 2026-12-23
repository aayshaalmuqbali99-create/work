"use client";
import { useActionState } from "react";
import type { Result } from "@/app/actions";

export function Message({ r }: { r: Result }) {
  return <div aria-live="polite">{r.error && <p className="border-l-4 border-bad bg-bad/5 px-4 py-3 font-medium text-bad">{r.error}</p>}{r.ok && <p className="border-l-4 border-good bg-good/5 px-4 py-3 font-medium break-words text-good select-text">{r.ok}</p>}</div>;
}
export function ActionForm({ action, submit, children, className = "space-y-5" }: { action: (s: Result, f: FormData) => Promise<Result>; submit: string; children: React.ReactNode; className?: string }) {
  const [state, run, busy] = useActionState(action, {});
  return <form action={run} className={className}>{children}<Message r={state} /><button className="btn-main" disabled={busy}>{busy ? "Please wait…" : submit}</button></form>;
}
export const Input = ({ label, hint, ...p }: { label: string; hint?: string } & React.InputHTMLAttributes<HTMLInputElement>) => <label className="block"><span className="label">{label}</span><input className="input" {...p} />{hint && <span className="mt-1 block text-sm text-slate">{hint}</span>}</label>;
