import { addManager, deleteUser, resetPassword, setUserActive } from "@/app/actions";
import { ActionButton } from "@/components/studio/bits";
import { ActionForm, Input } from "@/components/ui/form";
import { requireAdminPage } from "@/lib/auth";
import { q } from "@/lib/db";
export default async function People() {
  const me = await requireAdminPage();
  const users = await q<{ id: string; name: string; email: string; role: string; active: boolean; last_login: Date | null }>("SELECT id, name, email, role, active, last_login FROM users ORDER BY role, name");
  return (
    <>
      <h1 className="t-title">People</h1><p className="mt-2 max-w-[60ch] text-slate">Managers can read what you have made visible and nothing else. They can&apos;t change anything.</p>
      <ul className="mt-8">{users.map((u) => <li key={u.id} className="flex flex-wrap items-start gap-x-6 gap-y-3 border-t border-line py-4 last:border-b"><div className="min-w-56 flex-1"><b dir="auto">{u.name}</b>{!u.active && <span className="ml-2 text-bad">Blocked</span>}<span className="block text-[0.95rem] text-slate">{u.email}</span><span className="block text-[0.95rem] text-slate">{u.role === "admin" ? "Administrator" : "Manager, read only"}. {u.last_login ? `Last signed in ${new Date(u.last_login).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}` : "Has not signed in yet"}</span></div>{u.id !== me.id && <div className="flex flex-wrap gap-2"><ActionButton run={resetPassword.bind(null, u.id)} confirm={`Create a new password for ${u.name}? The current one stops working.`}>New password</ActionButton><ActionButton run={setUserActive.bind(null, u.id, !u.active)}>{u.active ? "Block" : "Unblock"}</ActionButton><ActionButton run={deleteUser.bind(null, u.id)} confirm={`Remove access for ${u.name}?`} className="btn-sm cursor-pointer font-semibold text-bad hover:underline">Remove</ActionButton></div>}</li>)}</ul>
      <h2 className="mt-14 mb-5 text-2xl">Give someone access</h2><div className="max-w-xl"><ActionForm action={addManager} submit="Create access"><Input label="Name" name="name" required /><Input label="Email" name="email" type="email" required /><label className="block"><span className="label">Role</span><select name="role" className="input"><option value="manager">Manager, read only</option><option value="admin">Administrator, full editing</option></select></label></ActionForm></div>
    </>
  );
}
