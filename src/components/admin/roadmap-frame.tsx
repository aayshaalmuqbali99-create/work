"use client";

import { useEffect, useRef, useState } from "react";
import { Download, Printer } from "lucide-react";
import { btnSecondary } from "@/components/admin/ui";

/** Shows the roadmap page in the control panel, sized to its content, with download and print. */
export function RoadmapFrame({ html, title, download, print }: { html: string; title: string; download: string; print: string }) {
  const ref = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState(1600);
  const fit = () => {
    const doc = ref.current?.contentDocument;
    if (doc?.body) setHeight(doc.body.scrollHeight + 8);
  };
  // The frame can finish loading before React attaches onLoad, and its height changes with the width.
  useEffect(() => {
    const doc = ref.current?.contentDocument;
    if (doc?.readyState === "complete") fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);
  const save = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([html], { type: "text/html" }));
    a.download = "omantel-assets-roadmap.html";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={save} className={btnSecondary}><Download className="size-4" aria-hidden="true" />{download}</button>
        <button type="button" onClick={() => ref.current?.contentWindow?.print()} className={btnSecondary}><Printer className="size-4" aria-hidden="true" />{print}</button>
      </div>
      <iframe ref={ref} title={title} srcDoc={html} onLoad={fit} style={{ height }} className="w-full rounded-card border border-line bg-white" />
    </div>
  );
}
