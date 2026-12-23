import { CopyForm, ListsForm } from "@/components/studio/settings";
import { requireAdminPage } from "@/lib/auth";
import { adminView } from "@/lib/content";
export default async function TextPage() {
  await requireAdminPage();
  const { copy, lists } = await adminView();
  return <><h1 className="t-title">Text and lists</h1><p className="mt-2 mb-10 max-w-[60ch] text-slate">Headlines and sentences used across the platform. Clear a field to return to its original wording.</p><CopyForm copy={copy} /><h2 className="mt-16 mb-6 text-3xl">Lists</h2><p className="mb-5 text-slate">One option per line. Existing items keep their value if you remove an option.</p><ListsForm lists={lists} /></>;
}
