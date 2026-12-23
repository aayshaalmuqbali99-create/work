"use client";
export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return <div className="wrap grid min-h-[70vh] content-center gap-6"><h1 className="t-chapter">Something went wrong</h1><p className="t-lead max-w-[46ch]">The page could not load. Your saved content is not affected.</p><div><button onClick={reset} className="btn-main">Try again</button></div></div>;
}
