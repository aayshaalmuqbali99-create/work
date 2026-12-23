import Link from "next/link";
export default function NotFound() {
  return <div className="wrap grid min-h-[70vh] content-center gap-6"><h1 className="t-chapter">This page isn&apos;t available</h1><p className="t-lead max-w-[46ch]">It may have been moved, or it hasn&apos;t been shared with you yet.</p><div><Link href="/" className="btn-main">Go to the homepage</Link></div></div>;
}
